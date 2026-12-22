import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { DM_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { SOCIAL_LINKS } from "@/components/Socials";
import { SiteNav } from "@/components/site_nav";

// Self-hosted by next/font: fetched once at build time and served from this
// site, so there is no render-blocking request to Google on every visit and
// a metric-matched fallback keeps layout from jumping while they load.
// Each exposes a CSS variable that globals.css builds its font stacks from.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-newsreader",
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-sans",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-mono",
});

const footerLink =
  "transition-colors duration-200 hover:text-[var(--color-text-primary)]";

export const metadata: Metadata = {
  title: "Dennis Tang – Software Engineer",
  description:
    "Software engineer working across backend services, test automation, CI/CD, and fullstack web apps. Currently pursuing an MS in Computational Perception & Robotics at Georgia Tech.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${dmSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--color-base)] text-[var(--color-text-primary)]">
        {/* Outside <main> so it is not capped by any stacking context there. */}
        <SiteNav />

        {/* Page width knob. Keep in sync with .site-nav-inner in globals.css. */}
        <main className="mx-auto max-w-5xl px-6">
          {children}

          <footer className="mt-16 studio-hairline-t studio-mono studio-faint flex flex-col items-center justify-between gap-4 py-8 text-[11px] sm:flex-row">
            <span>
              © {new Date().getFullYear()} Dennis Tang · Los Angeles, CA
            </span>
            <div className="flex items-center gap-6">
              <a href={`mailto:${SOCIAL_LINKS.email}`} className={footerLink}>
                Email
              </a>
              <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer" className={footerLink}>
                GitHub
              </a>
              <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer" className={footerLink}>
                LinkedIn
              </a>
            </div>
          </footer>
        </main>

        {/* Cookieless page-view counts. Only reports from Vercel deployments. */}
        <Analytics />
      </body>
    </html>
  );
}
