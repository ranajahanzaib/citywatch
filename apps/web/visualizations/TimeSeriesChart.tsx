"use client";

import ReactECharts from "echarts-for-react";
import { ShieldAlert } from "lucide-react";
import { useState } from "react";

export interface TimeSeriesPoint {
  date: string;
  observed: number;
  expected?: number;
  upper?: number;
  lower?: number;
  is_anomaly?: boolean;
  citywide_adjusted_expected?: number;
}

interface TimeSeriesChartProps {
  data: TimeSeriesPoint[];
  title?: string;
  height?: number | string;
  showControls?: boolean;
}

export function TimeSeriesChart({
  data,
  title,
  height = 320,
  showControls = true,
}: TimeSeriesChartProps) {
  const [useCitywideAdjustment, setUseCitywideAdjustment] = useState(false);

  const dates = data.map((d) => d.date);
  const observed = data.map((d) => d.observed);

  // Choose expected baseline based on adjustment toggle
  const expected = data.map((d) => {
    if (useCitywideAdjustment && d.citywide_adjusted_expected !== undefined) {
      return d.citywide_adjusted_expected;
    }
    return d.expected !== undefined ? d.expected : null;
  });

  const upper = data.map((d) => {
    if (
      useCitywideAdjustment &&
      d.citywide_adjusted_expected !== undefined &&
      d.expected
    ) {
      const delta = (d.upper ?? d.expected) - d.expected;
      return d.citywide_adjusted_expected + delta;
    }
    return d.upper !== undefined ? d.upper : null;
  });

  const lower = data.map((d) => {
    if (
      useCitywideAdjustment &&
      d.citywide_adjusted_expected !== undefined &&
      d.expected
    ) {
      const delta = d.expected - (d.lower ?? d.expected);
      return Math.max(0, d.citywide_adjusted_expected - delta);
    }
    return d.lower !== undefined ? d.lower : null;
  });

  // Identify contiguous anomaly windows for markArea (matching Reference 03 "Anomaly" zone)
  const anomalyRanges: Array<
    [{ coord: [string, number] }, { coord: [string, number] }]
  > = [];
  let inAnomaly = false;
  let startIdx = 0;

  data.forEach((d, i) => {
    const isAnom =
      d.is_anomaly ||
      (d.expected !== undefined && d.observed > (d.upper ?? d.expected * 1.5));
    if (isAnom && !inAnomaly) {
      inAnomaly = true;
      startIdx = i;
    } else if (!isAnom && inAnomaly) {
      inAnomaly = false;
      anomalyRanges.push([
        { coord: [dates[startIdx], 0] },
        { coord: [dates[i - 1], Math.max(...observed) * 1.1] },
      ]);
    }
  });
  if (inAnomaly) {
    anomalyRanges.push([
      { coord: [dates[startIdx], 0] },
      { coord: [dates[dates.length - 1], Math.max(...observed) * 1.1] },
    ]);
  }

  const series: any[] = [];

  // 1. Confidence Band: Lower Bound (transparent baseline)
  series.push({
    name: "yhat_lower",
    type: "line",
    data: lower,
    lineStyle: { color: "rgba(71, 143, 232, 0.4)", width: 1, type: "dashed" },
    stack: "confidence-band",
    symbol: "none",
  });

  // 2. Confidence Band: Upper Bound (shaded predictive ribbon between lower & upper)
  series.push({
    name: "yhat_upper",
    type: "line",
    data: upper.map((u, i) =>
      u !== null && lower[i] !== null
        ? Math.max(0, (u as number) - (lower[i] as number))
        : 0,
    ),
    lineStyle: { color: "rgba(246, 168, 75, 0.5)", width: 1, type: "dashed" },
    areaStyle: { color: "rgba(88, 213, 201, 0.12)" },
    stack: "confidence-band",
    symbol: "none",
  });

  // 3. Predicted metric value (Historical Expected Baseline)
  if (expected.some((e) => e !== null)) {
    series.push({
      name: useCitywideAdjustment
        ? "Citywide-Adjusted Expected"
        : "Predicted metric value",
      type: "line",
      data: expected,
      smooth: true,
      lineStyle: {
        color: useCitywideAdjustment ? "#A855F7" : "#58D5C9",
        width: 2.2,
        type: useCitywideAdjustment ? "solid" : "dashed",
      },
      itemStyle: { color: useCitywideAdjustment ? "#A855F7" : "#58D5C9" },
      symbol: "none",
    });
  }

  // 4. Original metric value (Observed Complaints) with Anomaly MarkArea
  series.push({
    name: "Original metric value",
    type: "line",
    data: observed,
    smooth: true,
    lineStyle: { color: "#F6A84B", width: 2.5 },
    itemStyle: { color: "#F6A84B" },
    symbolSize: 4,
    markArea:
      anomalyRanges.length > 0
        ? {
            itemStyle: {
              color: "rgba(240, 92, 98, 0.15)",
              borderWidth: 1,
              borderColor: "rgba(240, 92, 98, 0.4)",
              borderType: "dashed",
            },
            label: {
              show: true,
              formatter: "Anomaly\nSpike Window",
              position: "insideTop",
              color: "#F05C62",
              fontSize: 10,
              fontWeight: "bold",
            },
            data: anomalyRanges,
          }
        : undefined,
  });

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      backgroundColor: "#0E1522",
      borderColor: "#1E293B",
      textStyle: { color: "#E6EDF5", fontSize: 11 },
      formatter: (params: any[]) => {
        let content = `<div class="font-mono text-xs font-bold mb-1">${params[0].axisValue}</div>`;
        params.forEach((p) => {
          if (p.seriesName !== "yhat_upper") {
            content += `<div class="flex items-center justify-between text-xs gap-3">
              <span style="color:${p.color}">${p.seriesName}:</span>
              <span class="font-mono font-bold">${typeof p.value === "number" ? p.value.toFixed(1) : p.value}</span>
            </div>`;
          }
        });
        return content;
      },
    },
    legend: {
      data: [
        "Original metric value",
        useCitywideAdjustment
          ? "Citywide-Adjusted Expected"
          : "Predicted metric value",
        "yhat_upper",
        "yhat_lower",
      ],
      textStyle: { color: "#91A0B3", fontSize: 10, fontFamily: "monospace" },
      right: 10,
      top: 0,
    },
    grid: {
      left: "3%",
      right: "3%",
      bottom: "10%",
      top: "14%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: dates,
      axisLine: { lineStyle: { color: "#1E293B" } },
      axisLabel: { color: "#657487", fontSize: 10, fontFamily: "monospace" },
    },
    yAxis: {
      type: "value",
      name: "Complaints",
      nameTextStyle: {
        color: "#657487",
        fontSize: 10,
        fontFamily: "monospace",
      },
      splitLine: { lineStyle: { color: "#1E293B", type: "dashed" } },
      axisLine: { lineStyle: { color: "#1E293B" } },
      axisLabel: { color: "#657487", fontSize: 10, fontFamily: "monospace" },
    },
    series,
  };

  return (
    <div className="w-full flex flex-col space-y-2">
      {/* Optional Top Controller Bar: Title & Citywide Adjustment Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        {title && (
          <span className="text-xs font-mono font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" /> {title}
          </span>
        )}

        {showControls && (
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-[10px] text-text-muted uppercase">
              Method:
            </span>
            <button
              onClick={() => setUseCitywideAdjustment(false)}
              className={`px-2 py-0.5 rounded text-[11px] transition ${
                !useCitywideAdjustment
                  ? "bg-accent/20 text-accent font-bold border border-accent/40"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Raw Baseline
            </button>
            <button
              onClick={() => setUseCitywideAdjustment(true)}
              className={`px-2 py-0.5 rounded text-[11px] transition ${
                useCitywideAdjustment
                  ? "bg-purple-500/20 text-purple-400 font-bold border border-purple-500/40"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Citywide Adjusted
            </button>
          </div>
        )}
      </div>

      <div style={{ height }}>
        <ReactECharts
          option={option}
          style={{ height: "100%", width: "100%" }}
        />
      </div>

      {/* Visual Annotation Callout Bar (Matching 03.jpeg) */}
      <div className="flex flex-wrap items-center justify-between text-[10px] font-mono text-text-muted border-t border-border/60 pt-2 px-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#F6A84B] inline-block" /> Original
            metric (Observed)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#58D5C9] inline-block border-t border-dashed" />{" "}
            Predicted metric (Expected)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2 bg-[#58D5C9]/15 inline-block border border-[#58D5C9]/30" />{" "}
            [yhat_lower – yhat_upper]
          </span>
        </div>
        <div className="text-rose-400 font-bold flex items-center gap-1">
          <ShieldAlert className="w-3 h-3" /> Anomaly detected when observed
          &gt; yhat_upper + min_excess
        </div>
      </div>
    </div>
  );
}
