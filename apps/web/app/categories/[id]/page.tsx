import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeckMap } from "../../../maps/DeckMap";
import { fetchCategoryStatistics, fetchHexagons } from "../../../services/api";
import { DiurnalHeatmap } from "../../../visualizations/DiurnalHeatmap";
import { TimeSeriesChart } from "../../../visualizations/TimeSeriesChart";

interface CategoryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { id } = await params;
  const stats = await fetchCategoryStatistics(id);

  if (!stats) {
    notFound();
  }

  const hexagons = await fetchHexagons(undefined, id, 8);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-6xl mx-auto">
      <div>
        <Link
          href="/categories"
          className="inline-flex items-center space-x-1.5 text-xs text-text-muted hover:text-text-primary transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Categories</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="p-6 rounded-lg bg-surface border border-border space-y-3">
        <div className="flex items-center space-x-2">
          <div
            className="w-3.5 h-3.5 rounded-full"
            style={{ backgroundColor: stats.category.color || "#58D5C9" }}
          />
          <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-surface-elevated text-accent font-semibold">
            {stats.category.id}
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
          {stats.category.name}
        </h1>

        <p className="text-sm text-text-secondary">
          {stats.category.description}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-border font-mono text-xs">
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Total Analyzed Volume
            </span>
            <span className="font-bold text-text-primary text-base">
              {stats.total_volume}
            </span>
          </div>
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Active Emerging Events
            </span>
            <span className="font-bold text-deviation-positive text-base">
              {stats.active_events.length}
            </span>
          </div>
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Active Hexagon Cells
            </span>
            <span className="font-bold text-accent text-base">
              {hexagons.length}
            </span>
          </div>
        </div>
      </div>

      {/* Time Series & Diurnal Heatmap */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
            Citywide Daily Activity
          </h2>
          <TimeSeriesChart data={stats.trend} height={250} />
        </div>

        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
            Diurnal Signature (Hour × Weekday)
          </h2>
          <DiurnalHeatmap data={stats.diurnal_matrix} height={250} />
        </div>
      </div>

      {/* Map View */}
      <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
        <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
          Geographic Distribution of {stats.category.name} Deviations
        </h2>
        <div className="h-[340px] rounded overflow-hidden border border-border relative">
          <DeckMap
            hexagons={hexagons}
            className="w-full h-full"
            initialZoom={11.0}
          />
        </div>
      </div>
    </div>
  );
}
