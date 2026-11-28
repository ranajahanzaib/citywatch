import { Compass, Cpu, Radio, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-4xl mx-auto">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accent">
          Observatory Mission
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mt-1">
          About CityWatch
        </h1>
      </div>

      <p className="text-sm text-text-secondary leading-relaxed">
        CityWatch is an independent urban research observatory that detects
        statistically unusual deviations in municipal service requests. Built
        with high-performance geospatial data engineering, robust statistical
        estimation, and GPU-accelerated visualization, CityWatch helps
        researchers and citizens discover emerging urban signals before they
        become crises.
      </p>

      {/* Architecture Highlights */}
      <div className="grid sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-lg bg-surface border border-border space-y-2">
          <div className="flex items-center space-x-2 text-accent font-bold">
            <Cpu className="w-4 h-4" />
            <span>Analytical Architecture</span>
          </div>
          <p className="text-text-secondary">
            Powered by DuckDB and Polars lazy query execution over partitioned
            Parquet files. Zero external database overhead; sub-second query
            latency across multi-million row historical callsets.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-surface border border-border space-y-2">
          <div className="flex items-center space-x-2 text-accent font-bold">
            <Compass className="w-4 h-4" />
            <span>Multi-Scale Geospatial Indexing</span>
          </div>
          <p className="text-text-secondary">
            Uses Uber H3 discrete global hexagonal grid at resolutions 6, 7, 8,
            and 9. Each scale represents a distinct analytical resolution rather
            than simple spatial averaging.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-surface border border-border space-y-2">
          <div className="flex items-center space-x-2 text-accent font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Privacy by Design</span>
          </div>
          <p className="text-text-secondary">
            No personal identifiers or individual street addresses are stored or
            published. All analytics are aggregated to H3 cells and neighborhood
            boundaries.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-surface border border-border space-y-2">
          <div className="flex items-center space-x-2 text-accent font-bold">
            <Radio className="w-4 h-4" />
            <span>Deterministic Explainability</span>
          </div>
          <p className="text-text-secondary">
            Every detected anomaly is accompanied by deterministic,
            evidence-based explanations generated directly from observed
            metrics, eliminating LLM hallucination risks.
          </p>
        </div>
      </div>

      {/* City-Agnostic Design */}
      <div className="p-6 rounded-lg bg-surface border border-border space-y-3 text-xs">
        <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
          City-Agnostic Extensibility
        </h2>
        <p className="text-text-secondary leading-relaxed">
          While initially configured for New York City (Manhattan, Brooklyn,
          Queens, The Bronx, and Staten Island), CityWatch features a modular,
          city-agnostic architecture. Additional cities (such as Chicago,
          Boston, San Francisco, and Toronto) can be configured via independent
          JSON adapters and boundary definitions without altering the underlying
          statistical detection engines.
        </p>
      </div>
    </div>
  );
}
