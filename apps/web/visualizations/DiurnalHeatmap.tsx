"use client";

import ReactECharts from "echarts-for-react";

interface DiurnalPoint {
  day: number; // 0-6 (0=Mon)
  hour: number; // 0-23
  count: number;
}

interface DiurnalHeatmapProps {
  data: DiurnalPoint[];
  height?: number | string;
}

export function DiurnalHeatmap({ data, height = 240 }: DiurnalHeatmapProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = Array.from({ length: 24 }).map((_, i) => `${i}:00`);

  const matrixData = data.map((d) => [d.hour, d.day, d.count]);
  const maxCount = Math.max(...data.map((d) => d.count), 10);

  const option = {
    tooltip: {
      position: "top",
      backgroundColor: "#101720",
      borderColor: "#263241",
      textStyle: { color: "#E6EDF5", fontSize: 11 },
      formatter: (params: any) => {
        const [hour, day, count] = params.data;
        return `${days[day]} at ${hours[hour]}<br/><strong>${count}</strong> complaints`;
      },
    },
    grid: {
      left: "6%",
      right: "4%",
      bottom: "15%",
      top: "5%",
    },
    xAxis: {
      type: "category",
      data: hours,
      splitArea: { show: true },
      axisLabel: { color: "#657487", fontSize: 9, interval: 2 },
      axisLine: { lineStyle: { color: "#263241" } },
    },
    yAxis: {
      type: "category",
      data: days,
      splitArea: { show: true },
      axisLabel: { color: "#91A0B3", fontSize: 10 },
      axisLine: { lineStyle: { color: "#263241" } },
    },
    visualMap: {
      min: 0,
      max: maxCount,
      calculable: false,
      orient: "horizontal",
      left: "center",
      bottom: "0%",
      textStyle: { color: "#657487", fontSize: 9 },
      inRange: {
        color: ["#101720", "#151F2B", "#478FE8", "#58D5C9", "#F6A84B"],
      },
    },
    series: [
      {
        name: "Complaints",
        type: "heatmap",
        data: matrixData,
        label: { show: false },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      },
    ],
  };

  return (
    <div style={{ height }}>
      <ReactECharts
        option={option}
        style={{ height: "100%", width: "100%" }}
        notMerge
        lazyUpdate
      />
    </div>
  );
}
