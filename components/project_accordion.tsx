"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { Project } from "@/data/projects";

// Section 02: hairline project rows that open one at a time.
//
// Structure, for assistive tech: each row's title is an <h3> wrapping a
// real <button> (aria-expanded / aria-controls), and the panel is a
// labelled region that is `inert` while collapsed, so its link and text
// leave the tab order and the accessibility tree rather than merely being
// squeezed to zero height. The mockup put headings and paragraphs inside
// the button, which is invalid HTML and loses the heading.
//
// The whole row is still a click target, as designed: the row handles the
// click, and the button needs no handler of its own because its click
// (mouse, Enter or Space) bubbles up to the row.
export function ProjectAccordion({ projects }: { projects: Project[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(projects[0]?.slug ?? null);
  const baseId = useId();

  return (
    <div className="studio-hairline-t">
      {projects.map((project, i) => {
        const isOpen = openSlug === project.slug;
        const buttonId = `${baseId}-button-${i}`;
        const panelId = `${baseId}-panel-${i}`;
        const toggle = () => setOpenSlug(isOpen ? null : project.slug);

        return (
          <article
            key={project.slug}
            className={`studio-project-row ${isOpen ? "is-open" : ""}`}
          >
            <div
              onClick={toggle}
              className="grid cursor-pointer grid-cols-1 items-baseline gap-3 px-2 py-7 sm:px-4 sm:py-8 md:grid-cols-12 md:gap-6"
            >
              <div className="studio-mono studio-faint flex items-center gap-3 text-xs md:col-span-2">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden>·</span>
                <span>{project.year}</span>
              </div>

              <div className="space-y-1.5 md:col-span-6">
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-left"
                  >
                    <span className="studio-display text-2xl tracking-tight sm:text-3xl">
                      {project.title}
                    </span>{" "}
                    {project.status === "in-progress" ? (
                      <span className="studio-mono border border-[var(--color-rule)] px-2 py-0.5 text-[10px] uppercase tracking-wider">
                        In progress
                      </span>
                    ) : null}
                  </button>
                </h3>
                {project.tagline ? (
                  <p className="studio-muted max-w-2xl text-sm leading-relaxed">
                    {project.tagline}
                  </p>
                ) : null}
              </div>

              <div className="studio-mono flex items-center justify-between gap-4 text-xs md:col-span-4 md:justify-end">
                <span className="studio-faint">{project.stack.slice(0, 3).join(" / ")}</span>
                <span className="studio-toggle-icon shrink-0 text-lg leading-none" aria-hidden>
                  +
                </span>
              </div>
            </div>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="studio-accordion-panel"
              inert={!isOpen}
            >
              <div className="studio-accordion-inner">
                <div className="studio-accordion-content px-2 pb-8 pt-1 sm:px-4 md:grid md:grid-cols-12 md:gap-6">
                  <div className="studio-hairline-t grid grid-cols-1 gap-6 pt-5 md:col-span-10 md:col-start-3 lg:grid-cols-12">
                    <div className="space-y-2.5 lg:col-span-8">
                      <span className="studio-mono studio-faint block text-[10px] uppercase tracking-[0.14em]">
                        Engineering notes
                      </span>
                      <ul className="studio-muted space-y-2 text-sm leading-relaxed">
                        {project.highlights.slice(0, 3).map((line) => (
                          <li key={line} className="flex items-start gap-3">
                            <span
                              aria-hidden
                              className="mt-[0.7em] h-px w-3 shrink-0 bg-[var(--color-text-faint)]"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5 lg:col-span-4">
                      <span className="studio-mono studio-faint block text-[10px] uppercase tracking-[0.14em]">
                        Stack
                      </span>
                      <p className="studio-mono studio-muted text-xs leading-relaxed">
                        {project.stack.join(" / ")}
                      </p>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="studio-mono inline-block pt-3 text-xs uppercase tracking-wider text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
                      >
                        Read the case study →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
