import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeckMap } from "../../../maps/DeckMap";
import { fetchHexagons, fetchNeighborhoodProfile } from "../../../services/api";
import { TimeSeriesChart } from "../../../visualizations/TimeSeriesChart";

interface NeighborhoodDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function NeighborhoodDetailPage({
  params,
}: NeighborhoodDetailPageProps) {
  const { id } = await params;
  const profile = await fetchNeighborhoodProfile(id);

  if (!profile) {
    notFound();
  }

  const hexagons = await fetchHexagons(undefined, undefined, 8);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-6xl mx-auto">
      <div>
        <Link
          href="/neighborhoods"
          className="inline-flex items-center space-x-1.5 text-xs text-text-muted hover:text-text-primary transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Neighborhoods</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="p-6 rounded-lg bg-surface border border-border space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase font-mono px-2.5 py-1 rounded bg-accent/15 border border-accent/40 text-accent font-semibold">
              {profile.id}
            </span>
            <span className="text-xs uppercase font-mono px-2.5 py-1 rounded bg-surface-elevated border border-border text-text-secondary">
              {profile.borough}
            </span>
          </div>

          <div className="font-mono text-xs">
            <span className="text-text-muted">Anomaly Frequency: </span>
            <span className="text-text-primary font-bold">
              {profile.anomaly_frequency}% of days
            </span>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
          {profile.name}
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border font-mono text-xs">
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Observed Complaints
            </span>
            <span className="font-bold text-text-primary text-base">
              {profile.observed_count}
            </span>
          </div>
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Expected Baseline
            </span>
            <span className="font-bold text-accent text-base">
              {profile.expected_count.toFixed(1)}
            </span>
          </div>
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Excess Complaints
            </span>
            <span className="font-bold text-deviation-positive text-base">
              +{profile.excess_count}
            </span>
          </div>
          <div>
            <span className="text-text-muted block text-[10px] uppercase">
              Severity Band
            </span>
            <span className="font-bold uppercase text-accent text-base">
              {profile.severity_band}
            </span>
          </div>
        </div>
      </div>

      {/* Trend & Category Composition */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
            30-Day Activity & Expected Baseline
          </h2>
          <TimeSeriesChart data={profile.recent_trend} height={260} />
        </div>

        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
            Top Complaint Categories
          </h2>
          <div className="space-y-3 pt-2">
            {profile.top_categories.map((c) => (
              <div key={c.category} className="space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary uppercase font-mono">
                    {c.category}
                  </span>
                  <span className="font-mono text-text-primary font-semibold">
                    {c.count} complaints
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden border border-border/50">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{
                      width: `${Math.min((c.count / (profile.observed_count || 1)) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map View */}
      <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
        <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
          Neighborhood Geographic Cells
        </h2>
        <div className="h-[320px] rounded overflow-hidden border border-border relative">
          <DeckMap
            hexagons={hexagons.slice(0, 80)}
            className="w-full h-full"
            initialZoom={12.0}
          />
        </div>
      </div>
    </div>
  );
}
