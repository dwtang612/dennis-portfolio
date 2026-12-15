import Link from "next/link";
import { projects } from "@/data/projects";
import { isMongoConfigured } from "@/lib/mongodb";
import { SOCIAL_LINKS } from "@/components/Socials";
import ContactForm from "@/components/ContactForm";
import { TechIndex } from "@/components/tech_index";
import { ProjectAccordion } from "@/components/project_accordion";
import { LaClock } from "@/components/la_clock";

// 05 Studio homepage, ported from the PortfolioStudio.tsx mockup. A server
// component, so the page still prerenders; only the technology index, the
// project rows, the clock and the form ship as client code.

const linkGhost =
  "studio-btn-ghost studio-mono px-4 py-2.5 text-xs uppercase tracking-wider";

function SectionLabel({ children }: { children: string }) {
  return (
    <span className="studio-mono studio-faint mb-3 block text-[11px] uppercase tracking-[0.14em]">
      {children}
    </span>
  );
}

export default function HomePage() {
  const formEnabled = isMongoConfigured();

  return (
    <>
      {/* ============ Hero ============ */}
      <section className="pb-20 pt-12 sm:pb-28 sm:pt-20">
        <div className="studio-hairline-b studio-mono studio-muted mb-10 flex flex-wrap items-center justify-between gap-4 pb-8 text-[11px] uppercase tracking-[0.12em]">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="inline-block h-1.5 w-1.5 bg-[var(--color-accent)]" />
            <span>Software Engineer · Los Angeles, CA</span>
          </div>
          <div className="flex items-center gap-5">
            <span>OPTRO</span>
            <span aria-hidden className="studio-faint">/</span>
            <span>Georgia Tech MS</span>
            <span aria-hidden className="studio-faint hidden sm:inline">/</span>
            <span className="hidden sm:inline">
              <LaClock />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <h1 className="studio-hero-headline">
              Building verification systems &amp; software that stays <em>honest.</em>
            </h1>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <p className="studio-muted text-[15px] leading-[1.7]">
              I write Python and TypeScript at{" "}
              <strong className="font-medium text-[var(--color-text-primary)]">OPTRO</strong>,
              building the automated verification that keeps our backend and frontend services
              honest, containerized with Docker and Kubernetes and wired into GitHub Actions so
              problems surface before they ship.
            </p>
            <p className="studio-muted text-[14px] leading-[1.7]">
              Outside of that I build fullstack apps end to end, and I&apos;m working toward AI and
              robotics through an MS in Computational Perception &amp; Robotics at Georgia Tech.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`mailto:${SOCIAL_LINKS.email}`}
                className="studio-btn-solid studio-mono px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Email me →
              </a>
              <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer" className={linkGhost}>
                GitHub ↗
              </a>
              <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer" className={linkGhost}>
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 01 / Technologies ============ */}
      <section
        id="technologies"
        aria-labelledby="technologies-heading"
        className="studio-section-rule py-16 sm:py-24"
      >
        <TechIndex />
      </section>

      {/* ============ 02 / Selected projects ============ */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="studio-section-rule py-16 sm:py-24"
      >
        <div className="flex flex-col justify-between gap-4 pb-10 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>02 / Selected Work</SectionLabel>
            <h2 id="projects-heading" className="studio-section-heading">
              Selected Projects
            </h2>
          </div>
          <Link
            href="/projects"
            className="studio-mono text-[11px] uppercase tracking-wider text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
          >
            All projects →
          </Link>
        </div>
        <ProjectAccordion projects={projects} />
      </section>

      {/* ============ 03 / Contact ============ */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        // Light bottom padding: the layout footer brings its own top margin.
        className="studio-section-rule pb-6 pt-16 sm:pt-24"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-5 lg:col-span-5">
            <SectionLabel>03 / Contact</SectionLabel>
            <h2 id="contact-heading" className="studio-section-heading">
              Say <em>hello.</em>
            </h2>
            <p className="studio-muted max-w-md text-[15px] leading-[1.7]">
              Recruiting for a software engineering role? I&apos;d love to hear about it. Drop a
              note and I&apos;ll get back to you fast.
            </p>

            <div className="studio-hairline-t studio-mono flex flex-wrap gap-6 pt-6 text-xs uppercase tracking-wider">
              <a href={`mailto:${SOCIAL_LINKS.email}`} className="transition-opacity hover:opacity-70">
                Email ↗
              </a>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noreferrer"
                className="transition-opacity hover:opacity-70"
              >
                GitHub ↗
              </a>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noreferrer"
                className="transition-opacity hover:opacity-70"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>

          <ContactForm enabled={formEnabled} />
        </div>
      </section>
    </>
  );
}
