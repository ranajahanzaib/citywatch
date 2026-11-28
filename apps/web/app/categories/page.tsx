import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { fetchCategories } from "../../services/api";

export default async function CategoriesPage() {
  const categories = await fetchCategories();

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent">
            Taxonomy Engine
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Complaint Categories
          </h1>
        </div>
        <div className="text-xs font-mono text-text-muted">
          11 Standardized Families
        </div>
      </div>

      <p className="text-xs text-text-secondary max-w-3xl leading-relaxed">
        Municipal 311 service requests are classified into 11 canonical category
        families using versioned, rule-based taxonomy mapping. Explore any
        family to inspect seasonal patterns, hourly diurnal cycles, and emerging
        spatial signals.
      </p>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {categories.map((cat: any) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.id}`}
            className="p-5 rounded-lg bg-surface border border-border hover:border-accent transition group flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: cat.color || "#58D5C9" }}
                />
                <span className="text-[10px] uppercase font-mono text-text-muted">
                  Family
                </span>
              </div>
              <h3 className="font-bold text-base text-text-primary group-hover:text-accent transition flex items-center justify-between">
                <span>{cat.name}</span>
                <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
              </h3>
              <p className="text-xs text-text-secondary line-clamp-2">
                {cat.description}
              </p>
            </div>

            <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-text-muted">
              <span>Inspect time series &rarr;</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
