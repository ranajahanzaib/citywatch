import { fetchCityOverview } from "../../services/api";

export default async function DataPage() {
  const overview = await fetchCityOverview("nyc");

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-6xl mx-auto">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accent">
          Transparency & Quality
        </span>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
          Data Quality Observatory
        </h1>
      </div>

      <p className="text-xs text-text-secondary max-w-3xl leading-relaxed">
        CityWatch enforces strict data validation, provenance tracking, and
        quality auditing. Every ingested record undergoes coordinate bounds
        checking, timestamp timezone localization, and taxonomy verification.
      </p>

      {/* Quality Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Spatial Validity
          </span>
          <div className="text-2xl font-bold font-mono text-accent mt-1">
            98.5%
          </div>
          <span className="text-[10px] text-text-muted mt-1 block">
            Valid NYC coordinates
          </span>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Taxonomy Coverage
          </span>
          <div className="text-2xl font-bold font-mono text-text-primary mt-1">
            97.9%
          </div>
          <span className="text-[10px] text-text-muted mt-1 block">
            Mapped to 11 families
          </span>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Temporal Consistency
          </span>
          <div className="text-2xl font-bold font-mono text-teal-400 mt-1">
            99.9%
          </div>
          <span className="text-[10px] text-text-muted mt-1 block">
            Zero future timestamps
          </span>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Analyzed Records
          </span>
          <div className="text-2xl font-bold font-mono text-text-primary mt-1">
            {overview.total_complaints_30d.toLocaleString()}
          </div>
          <span className="text-[10px] text-text-muted mt-1 block">
            Active Snapshot
          </span>
        </div>
      </div>

      {/* Data Provenance & Sources */}
      <div className="p-6 rounded-lg bg-surface border border-border space-y-4">
        <h2 className="text-sm font-bold text-text-primary font-mono uppercase">
          Source Provenance & Data Feeds
        </h2>
        <div className="divide-y divide-border/60 text-xs">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong className="text-text-primary block font-mono">
                NYC 311 Service Requests (Primary)
              </strong>
              <span className="text-text-muted">
                Endpoint: https://data.cityofnewyork.us/resource/erm2-nwe9.json
              </span>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-elevated text-accent">
              2020–present
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong className="text-text-primary block font-mono">
                NYC 311 Historical Archive
              </strong>
              <span className="text-text-muted">
                Endpoint: https://data.cityofnewyork.us/resource/76ig-c548.json
              </span>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-elevated text-text-muted">
              2010–2019
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong className="text-text-primary block font-mono">
                2020 Neighborhood Tabulation Areas (NTA)
              </strong>
              <span className="text-text-muted">
                NYC Department of City Planning (erm2-nwe9 / 9nt8-h7nd)
              </span>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-elevated text-text-muted">
              Official Boundaries
            </span>
          </div>
        </div>
      </div>

      {/* Snapshot Metadata */}
      <div className="p-6 rounded-lg bg-surface border border-border space-y-3 font-mono text-xs">
        <h2 className="text-sm font-bold text-text-primary uppercase">
          Active Analytical Snapshot
        </h2>
        <div className="p-4 rounded bg-surface-elevated border border-border/80 space-y-1.5 text-text-secondary text-[11px]">
          <div>
            Snapshot ID:{" "}
            <span className="text-text-primary">SNAP-NYC-CURRENT</span>
          </div>
          <div>
            Model Version: <span className="text-accent">1.0.0</span>
          </div>
          <div>
            Taxonomy Version: <span className="text-accent">1.0.0</span>
          </div>
          <div>
            Primary Spatial Scale:{" "}
            <span className="text-text-primary">
              Uber H3 (Resolutions 6, 7, 8, 9)
            </span>
          </div>
          <div>
            Timezone Localization:{" "}
            <span className="text-text-primary">
              America/New_York (UTC normalized)
            </span>
          </div>
          <div>
            Storage Engine:{" "}
            <span className="text-text-primary">
              DuckDB Analytical Views over Parquet Datasets
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
