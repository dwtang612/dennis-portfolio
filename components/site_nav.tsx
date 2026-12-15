"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatedArrowLink } from "@/components/AnimatedArrowLink";

const linkClass =
  "transition-colors duration-200 hover:text-[var(--color-text-primary)]";

// Rendered from layout.tsx outside <main>, so it is never capped by a
// stacking context inside the page (template.tsx's .route-fade-in creates
// one). Stickiness, the 50% backdrop and the hairline live in .site-nav in
// globals.css.
export function SiteNav() {
  const pathname = usePathname();

  // Admin keeps its own chrome.
  if (pathname.startsWith("/admin")) return null;

  // Every other route gets a back link in the same sticky slot.
  if (pathname !== "/") {
    const toProjects = pathname.startsWith("/projects/");
    return (
      <nav className="site-nav" aria-label="Site">
        <div className="site-nav-inner mx-auto">
          <AnimatedArrowLink
            href={toProjects ? "/projects" : "/"}
            direction="backward"
            className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            {toProjects ? "Back to projects" : "Back home"}
          </AnimatedArrowLink>
        </div>
      </nav>
    );
  }

  return (
    <nav className="site-nav" aria-label="Site">
      <div className="site-nav-inner mx-auto">
        <Link href="/" className="flex items-center gap-3">
          <span aria-hidden className="inline-block h-2 w-2 shrink-0 bg-[var(--color-accent)]" />
          <span className="text-sm font-medium tracking-tight">Dennis Tang</span>
          <span className="studio-mono studio-faint hidden text-[11px] sm:inline">
            / dennistang.dev
          </span>
        </Link>

        {/* Section anchors, plus Journey, which has no section on this page
            and would otherwise be unreachable from it. */}
        <div className="studio-muted flex items-center gap-4 text-[13px] sm:gap-7">
          <a href="#technologies" className={`${linkClass} hidden sm:inline`}>
            Technologies
          </a>
          <a href="#projects" className={linkClass}>
            Projects
          </a>
          <Link href="/journey" className={linkClass}>
            Journey
          </Link>
          <a href="#contact" className={linkClass}>
            Contact
          </a>
        </div>
      </div>
    </nav>
  );
}
