"use client";

import { useEffect, useRef, useState } from "react";
import { homeTechGroups, type HomeTech } from "@/data/skills";

// The readout's copy is swapped while it is invisible: it fades and sinks
// for 360ms (.studio-tech-readout in globals.css), the text changes at
// 340ms, then it fades back in. Swapping any earlier would show the new
// text flashing in the middle of the fade-out.
const SWAP_AT_MS = 340;

type Selection = { group: string; tech: HomeTech };

const first: Selection = {
  group: homeTechGroups[0].label,
  tech: homeTechGroups[0].items[0],
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Section 01: a sticky left column holding the heading and a readout, and a
// ledger of technologies on the right. Selecting one crossfades the readout.
export function TechIndex() {
  // `selected` moves at once so the underline answers the click; `shown` is
  // what the readout displays, and trails it by SWAP_AT_MS.
  const [selected, setSelected] = useState(first.tech.name);
  const [shown, setShown] = useState<Selection>(first);
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function select(next: Selection) {
    if (next.tech.name === selected) return;
    setSelected(next.tech.name);
    if (timer.current) clearTimeout(timer.current);

    // With reduced motion there is no fade to hide the swap behind, so
    // waiting would only be lag.
    if (prefersReducedMotion()) {
      setShown(next);
      setFading(false);
      return;
    }

    setFading(true);
    timer.current = setTimeout(() => {
      setShown(next);
      setFading(false);
    }, SWAP_AT_MS);
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      {/* self-start, or the column stretches to the ledger's height and
          has nowhere to stick. */}
      <div className="space-y-5 self-start lg:sticky lg:top-24 lg:col-span-4">
        <span className="studio-mono studio-faint block text-[11px] uppercase tracking-[0.14em]">
          01 / Index
        </span>
        <h2 id="technologies-heading" className="studio-section-heading">
          Technologies
        </h2>
        <p className="studio-muted text-sm leading-relaxed">
          Tap any technology to read a one-line note on what it is.
        </p>

        <div
          className={`studio-tech-readout studio-hairline-t mt-5 space-y-2 pt-5 ${fading ? "is-fading" : ""}`}
          aria-live="polite"
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="studio-mono text-xs font-medium uppercase tracking-wider">
              {shown.tech.name}
            </span>
            <span className="studio-mono studio-faint text-right text-[10px] uppercase tracking-wider">
              {shown.group}
            </span>
          </div>
          <p className="studio-muted text-[13.5px] leading-[1.65]">{shown.tech.blurb}</p>
        </div>
      </div>

      <div className="lg:col-span-8">
        {homeTechGroups.map((group, i) => {
          const learning = group.variant === "learning";
          return (
            <div
              key={group.label}
              className={`grid grid-cols-1 items-baseline gap-4 py-6 sm:grid-cols-12 ${i === 0 ? "pt-0" : "studio-hairline-t"}`}
            >
              <div className="space-y-1 sm:col-span-4">
                <h3 className="studio-mono text-[11px] font-medium uppercase tracking-[0.12em]">
                  {group.label}
                </h3>
                {learning ? (
                  <p className="studio-faint text-[11px] leading-snug">
                    Actively learning, not yet production experience.
                  </p>
                ) : null}
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2.5 sm:col-span-8">
                {group.items.map((tech) => {
                  const active = selected === tech.name;
                  return (
                    <li key={tech.name}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => select({ group: group.label, tech })}
                        className={`studio-tech-item pb-0.5 text-left text-[14.5px] ${active ? "is-active" : ""} ${learning ? "is-learning" : ""}`}
                      >
                        {tech.name}
                        {tech.note ? (
                          <span className="studio-mono studio-faint ml-1.5 text-[10px] font-normal uppercase tracking-wider">
                            {tech.note}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
