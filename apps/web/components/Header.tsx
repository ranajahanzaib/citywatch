"use client";

import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  Database,
  FlaskConical,
  GitCompare,
  Layers,
  Moon,
  Radio,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useExplorerStore } from "../stores/useExplorerStore";

export function Header() {
  const pathname = usePathname();
  const { setIsUrbanPulseOpen } = useExplorerStore();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Check initial dark mode class
    if (document.documentElement.classList.contains("dark")) {
      setIsDark(true);
    } else {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  };

  const navLinks = [
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/signals", label: "Signals", icon: AlertTriangle },
    { href: "/neighborhoods", label: "Neighborhoods", icon: Layers },
    { href: "/categories", label: "Categories", icon: BarChart3 },
    { href: "/compare", label: "Compare", icon: GitCompare },
    { href: "/timeline", label: "Timeline", icon: Clock },
    { href: "/spatial-analysis", label: "Spatial", icon: Activity },
    { href: "/laboratory", label: "Lab", icon: FlaskConical },
    { href: "/research", label: "Research", icon: BookOpen },
    { href: "/data", label: "Data", icon: Database },
    { href: "/methodology", label: "Methodology", icon: BookOpen },
  ];

  return (
    <header className="h-14 border-b border-border bg-surface/90 backdrop-blur-md px-4 flex items-center justify-between z-40 sticky top-0">
      {/* Brand & City badge */}
      <div className="flex items-center space-x-3">
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="w-7 h-7 rounded bg-accent/15 border border-accent/40 flex items-center justify-center text-accent group-hover:bg-accent/25 transition">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <span className="font-bold text-sm tracking-widest uppercase text-text-primary">
            City<span className="text-accent">Watch</span>
          </span>
        </Link>
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-surface-elevated border border-border text-text-secondary">
          NYC Observatory
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="hidden lg:flex items-center space-x-1 text-xs">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-2.5 py-1.5 rounded transition flex items-center space-x-1.5 ${
                isActive
                  ? "bg-surface-elevated text-accent font-semibold border border-border/80"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Action items: Urban Pulse button, Theme toggle */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsUrbanPulseOpen(true)}
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded text-xs font-semibold bg-accent/10 border border-accent/40 text-accent hover:bg-accent/20 transition"
        >
          <Activity
            className="w-3.5 h-3.5 animate-spin"
            style={{ animationDuration: "4s" }}
          />
          <span>Urban Pulse</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-1.5 rounded hover:bg-surface-elevated border border-border text-text-secondary hover:text-text-primary transition"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
