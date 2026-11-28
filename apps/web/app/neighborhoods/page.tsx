import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { fetchNeighborhoods } from "../../services/api";

export default async function NeighborhoodsPage() {
  const neighborhoods = await fetchNeighborhoods();

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent">
            Geographic Intelligence
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Neighborhood Tabulation Areas
          </h1>
        </div>
        <div className="text-xs font-mono text-text-muted">
          {neighborhoods.length} Official Statistical Units
        </div>
      </div>

      <p className="text-xs text-text-secondary max-w-3xl leading-relaxed">
        Neighborhood Tabulation Areas (NTAs) represent standardized geographic
        boundaries for statistical reporting across New York City. Select any
        area to inspect historical complaint baselines, excess deviations, and
        category composition.
      </p>

      {/* Directory Grid */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {neighborhoods.map((nta: any) => (
          <Link
            key={nta.id}
            href={`/neighborhoods/${nta.id}`}
            className="p-4 rounded-lg bg-surface border border-border hover:border-accent transition group flex flex-col justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-elevated text-text-muted">
                  {nta.id}
                </span>
                <span className="text-[10px] font-mono text-accent">
                  {nta.borough}
                </span>
              </div>
              <h3 className="font-bold text-sm text-text-primary group-hover:text-accent transition flex items-center justify-between">
                <span>{nta.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
              </h3>
            </div>

            <div className="pt-3 mt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-text-muted">
              <span>View statistical profile &rarr;</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
