import { Activity, AlertTriangle, ArrowRight, Compass } from "lucide-react";
import Link from "next/link";
import { DeckMap } from "../maps/DeckMap";
import { fetchCityOverview, fetchEvents, fetchHexagons } from "../services/api";

export default async function HomePage() {
  const [overview, events, hexagons] = await Promise.all([
    fetchCityOverview("nyc"),
    fetchEvents(undefined, undefined, 40),
    fetchHexagons(undefined, undefined, 8),
  ]);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero Section */}
      <section className="relative min-h-[640px] flex flex-col justify-center border-b border-border bg-[#090E14] overflow-hidden px-6 lg:px-12 py-16">
        {/* Background Ambient Map */}
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <DeckMap
            hexagons={hexagons.slice(0, 300)}
            className="w-full h-full"
            initialZoom={11.0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090E14] via-[#090E14]/70 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs font-mono">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Independent Urban Intelligence Observatory</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-text-primary leading-[1.1]">
            Cities change. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-[#F6A84B] to-[#F05C62]">
              Detect the signals.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-text-secondary max-w-2xl leading-relaxed">
            Explore statistically unusual deviations in municipal service
            requests and discover emerging urban problems hidden within everyday
            city activity.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link
              href="/explore"
              className="px-6 py-3 rounded-md bg-accent text-[#090E14] font-semibold text-sm hover:bg-accent-hover transition flex items-center space-x-2 shadow-lg shadow-accent/20"
            >
              <Compass className="w-4 h-4" />
              <span>Explore the city</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/signals"
              className="px-6 py-3 rounded-md bg-surface-elevated border border-border text-text-primary font-semibold text-sm hover:bg-surface-elevated/80 transition flex items-center space-x-2"
            >
              <AlertTriangle className="w-4 h-4 text-[#F6A84B]" />
              <span>Discover emerging signals</span>
            </Link>
          </div>

          {/* Quick Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-border/60 max-w-2xl font-mono text-xs">
            <div>
              <span className="text-text-muted block text-[10px] uppercase">
                Analyzed Volume (30d)
              </span>
              <span className="text-lg font-bold text-text-primary">
                {overview.total_complaints_30d.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] uppercase">
                Active Deviations
              </span>
              <span className="text-lg font-bold text-accent">
                +{overview.active_anomalies_count}
              </span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] uppercase">
                Emerging Events
              </span>
              <span className="text-lg font-bold text-deviation-positive">
                {overview.active_events_count}
              </span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] uppercase">
                Spatial Scale
              </span>
              <span className="text-lg font-bold text-text-primary">
                H3 Res 8
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* The Core Distinction: Traditional Dashboard vs CityWatch */}
      <section className="py-16 px-6 lg:px-12 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-accent">
            The Foundation
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary">
            Moving beyond complaint counts
          </h2>
          <p className="text-text-secondary text-sm">
            Traditional municipal dashboards show where the most complaints are.
            CityWatch answers where complaints are increasing unusually relative
            to expectations.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-lg bg-surface border border-border/80 space-y-4">
            <span className="text-xs font-mono uppercase text-text-muted">
              Traditional Dashboard
            </span>
            <h3 className="text-lg font-bold text-text-primary">
              &ldquo;Where are the most complaints?&rdquo;
            </h3>
            <p className="text-sm text-text-secondary">
              A high-density commercial neighborhood receiving 500 noise
              complaints every Saturday is behaving normally. High counts do not
              inherently indicate a new or emerging crisis.
            </p>
            <div className="p-3 rounded bg-surface-elevated border border-border text-xs font-mono text-text-muted">
              Count: 500 / Historical Normal: 510{" "}
              <span className="text-teal-400">(Deviation: -2%)</span>
            </div>
          </div>

          <div className="p-6 rounded-lg bg-surface border border-accent/40 relative space-y-4 shadow-xl shadow-accent/5">
            <span className="text-xs font-mono uppercase text-accent font-semibold">
              CityWatch Intelligence
            </span>
            <h3 className="text-lg font-bold text-text-primary">
              &ldquo;Where are complaints increasing unusually?&rdquo;
            </h3>
            <p className="text-sm text-text-secondary">
              A quiet residential enclave that usually receives 5 complaints but
              suddenly spikes to 45 represents an exceptional 800% deviation and
              an emerging local event.
            </p>
            <div className="p-3 rounded bg-accent/10 border border-accent/30 text-xs font-mono text-accent">
              Count: 45 / Historical Expected: 5{" "}
              <span className="font-bold text-deviation-positive">
                (Excess: +40, Z=8.2)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Emerging Signals Section */}
      <section className="py-16 px-6 lg:px-12 bg-surface border-y border-border">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-accent">
                Observatory Feed
              </span>
              <h2 className="text-2xl font-bold text-text-primary">
                Active Emerging Signals
              </h2>
            </div>
            <Link
              href="/signals"
              className="text-xs font-semibold text-accent hover:underline flex items-center space-x-1"
            >
              <span>View all emerging events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {events.slice(0, 3).map((evt) => (
              <Link
                key={evt.event_id}
                href={`/signals/${evt.event_id}`}
                className="p-5 rounded-lg bg-surface-elevated border border-border hover:border-accent/50 transition group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-surface border border-border text-accent">
                      {evt.category_name}
                    </span>
                    <span className="font-mono text-xs font-bold text-text-primary">
                      {evt.severity.total_score.toFixed(1)}{" "}
                      <span className="text-text-muted text-[10px]">SEV</span>
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-text-primary group-hover:text-accent transition">
                    {evt.title}
                  </h3>
                  <p className="text-xs text-text-secondary line-clamp-2">
                    {evt.summary}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-text-muted">
                  <span>{evt.primary_borough}</span>
                  <span className="text-deviation-positive font-semibold">
                    +{evt.peak_excess} Peak Excess
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Complaint Categories Section */}
      <section className="py-16 px-6 lg:px-12 max-w-6xl mx-auto space-y-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent">
            Taxonomy
          </span>
          <h2 className="text-2xl font-bold text-text-primary">
            Complaint Categories
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { id: "noise", name: "Noise", color: "#F6A84B" },
            { id: "water", name: "Water System", color: "#478FE8" },
            { id: "housing", name: "Housing / Heat", color: "#F05C62" },
            { id: "sanitation", name: "Sanitation", color: "#58D5C9" },
            { id: "streets", name: "Streets", color: "#E5A93C" },
            { id: "infrastructure", name: "Infrastructure", color: "#A074C4" },
            { id: "sewer", name: "Sewer / Drainage", color: "#657487" },
            { id: "environment", name: "Environment", color: "#63C382" },
            { id: "transportation", name: "Transportation", color: "#3B82F6" },
            { id: "parks", name: "Parks & Trees", color: "#10B981" },
          ].map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.id}`}
              className="p-3.5 rounded-lg bg-surface border border-border hover:border-accent/40 transition group"
            >
              <div
                className="w-2.5 h-2.5 rounded-full mb-2"
                style={{ backgroundColor: cat.color }}
              />
              <div className="font-semibold text-xs text-text-primary group-hover:text-accent transition">
                {cat.name}
              </div>
              <span className="text-[10px] text-text-muted font-mono">
                View series &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6 lg:px-12 bg-surface text-xs text-text-muted">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold uppercase tracking-wider text-text-primary">
              CityWatch
            </span>
            <span>&bull;</span>
            <span>Scientific Urban Anomaly Observatory</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link
              href="/methodology"
              className="hover:text-text-primary transition"
            >
              Methodology
            </Link>
            <Link href="/data" className="hover:text-text-primary transition">
              Data Quality
            </Link>
            <Link
              href="/research"
              className="hover:text-text-primary transition"
            >
              Research
            </Link>
            <Link href="/about" className="hover:text-text-primary transition">
              About & Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
