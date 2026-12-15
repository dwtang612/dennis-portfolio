# Design notes

Working memory for the non-obvious decisions in this codebase. The code
itself is kept light on comments; explanations and rationale live here.

Parts of this codebase and this document were drafted and refactored with
Claude (Anthropic) as a collaborator. Direction, design choices, and final
shape are mine.

## Design tokens (`app/globals.css`)

Everything resolves from `:root`: colour, font stacks and the motion curve.
Changing the palette is a single-file edit.

That wasn't always true. An earlier homepage arrived from a design prototype
with its colours hardcoded as inline hexes, so the first palette change took
64 edits across six files. The homepage now styles itself with Tailwind
utilities plus a small set of `.studio-*` classes, and both read the tokens.

Tailwind arbitrary values cannot contain a space: `text-[var(--x)]` works,
but `text-[var(--x, #000)]` silently breaks into two dead tokens, so those
references carry no fallback.

Two gotchas worth remembering:

- **`@theme inline` does not emit a custom property.** Tailwind bakes those
  values straight into the utilities it generates, so `var(--font-mono)`
  resolves to nothing at runtime. Anything needed by inline styles or plain
  CSS has to be declared in `:root` as well; that is why
  `--font-mono-stack` exists alongside `--font-mono`.
- **Unlayered CSS beats every utility.** `globals.css` rules outside a layer
  win over Tailwind classes regardless of specificity. That is why the
  heading font rule sits in `@layer base`, and why component classes own
  every property they set rather than half-relying on a utility.

### Palette (05 Studio)
A calm literary studio: warm putty canvas `#ece8e0`, espresso ink `#1c1a17`,
secondary ink `#5a554c`, a subtle surface `#e2ddd3`, and a botanical sage
accent `#465443`. Those five are the brief; every other token is derived.

Against the canvas: espresso ~15:1, secondary ink 6.1:1, sage 6.6:1, and
the quietest text tier (`#6b655b`) 4.7:1, so all text clears 4.5:1.

Hairlines (`--color-rule`, 14% espresso) are decorative and allowed to be
faint. Form fields are not: an input's edge is what identifies it, so WCAG
1.4.11 wants 3:1. `--color-border-field` (`#8f897d`) gives 3.1:1, and the
underline inputs use it.

A note worth keeping: warm cream plus a serif display face is close to
claude.ai's own look. The sage accent is what separates the two, so if the
site ever reads as derivative, the canvas is the lever to pull.

### Typography
Newsreader for headlines (an optical-size serif, so it tightens and gains
contrast as it grows, which is why display sizes run at weight 400 rather
than bold), with italic for accents: *honest*, *hello*. DM Sans for body
copy. IBM Plex Mono for metadata: section labels, years, tags, buttons.

All three are loaded with `next/font/google` in `layout.tsx`, which
self-hosts them (no request to Google at runtime) and exposes a CSS
variable each. The stacks in `globals.css` are built from those variables
so they also pick up next/font's metric-matched fallback face, which keeps
layout from jumping while the fonts load.

`h1`, `h2` and `h3` get Newsreader from a rule in `@layer base`, so a
`.studio-mono` heading (the technology group labels) still comes out in
Plex Mono.

### Motion
Slow, deliberate, gallery-paced. Nothing pops, nothing springs. The curve
is `--ease-gallery`, `cubic-bezier(0.22, 1, 0.36, 1)`.

- **Project rows:** `grid-template-rows` 0fr to 1fr over 680ms, opacity over
  540ms, and the content settling up 8px over 640ms. Animating the grid
  track reaches the content's real height without measuring it in JS; the
  inner wrapper's `min-height: 0` is what lets the track collapse at all.
- **Technology readout:** fades out and sinks 5px (360ms opacity, 420ms
  transform); the copy is swapped at 340ms, while it is invisible, then it
  fades back in. The selected item's underline moves immediately; only the
  readout waits.
- **Things that appear** (a field's error, the sent or failed notice): a
  420ms fade with a 4px settle.
- **Drawers and overlays:** none exist yet. When one does, the brief is a
  480ms backdrop fade with the panel fading in and sliding 28px over 560ms
  on the gallery curve.

`prefers-reduced-motion: reduce` cuts every transition and animation to
near zero (not `none`, so anything relying on an end state, such as an
open accordion's height, still lands there) and turns off smooth anchor
scrolling. The technology index also checks it before a swap, because with
no fade to hide behind, waiting 340ms would only be lag.

## Homepage (`app/page.tsx`)

Ported from a `PortfolioStudio.tsx` mockup: a metadata strip and asymmetric
hero, then three numbered sections ruled off in espresso: 01 Technologies,
02 Selected Projects, 03 Contact. The page itself is a server component, so
it still prerenders; the client code is only the technology index, the
project rows, the Los Angeles clock and the form.

Where the port departs from the mockup, on purpose:

- **The contact form reports failure.** The mockup showed "Message
  received" for a 500, a rejected field or a dead network alike, so a
  message could vanish while the visitor believed it had gone. Only a
  confirmed write counts as sent; anything else says so and keeps the
  visitor's text.
- **Real links and real copy.** The mockup linked to bare github.com and
  linkedin.com and a placeholder address, and its technology notes claimed
  production use that has not happened. The links come from `Socials.tsx`
  and the notes from `data/skills.ts`.
- **Project rows are valid HTML.** The mockup put headings and paragraphs
  inside a `<button>`. Here the title is an `<h3>` wrapping the button, the
  panel is a labelled region, and collapsed panels are `inert` so their
  links leave the tab order. The whole row is still clickable: the row
  handles the click, and the button's own click bubbles up to it.
- **Contrast.** The mockup's faint grey (`#847e73`) is 3.3:1 on the canvas.
  The faint tier here is 4.7:1.
- **Error lines are empty until needed.** They stay mounted so they can
  fade in, but hold no text and are not referenced by `aria-describedby`
  until there is an error, so a screen reader never meets a stale one.
- **No `overflow-x: hidden` on the root.** It would make the root a scroll
  container and the technology column would stop sticking.

The clock renders `PT` on the server and the time only on the client: a
time baked in at build would be stale by the time anyone read it.

## Layering

Two levels: page content, and `SiteNav` (`z-index: 30`) above it.

### The transform trap
`template.tsx` wraps every route in `.route-fade-in`, whose animation retains
a computed `transform` at rest (an identity matrix, but present). A non-`none`
transform creates a stacking context and a containing block for `position:
fixed`, so nothing inside the page can be lifted above the nav or pinned to
the viewport.

That is why `SiteNav` is rendered from `layout.tsx` *outside* `{children}`:
it is the only slot the template cannot wrap. `position: sticky` is
unaffected, which is why the technology column still sticks.

## Responsive approach

Tailwind breakpoints: the hero and the three sections are one column until
`lg` (1024px), and the project rows lay out on a 12-column grid from `md`.
Nothing on the homepage uses a fixed width, so a 375px phone has no
sideways scroll. The nav drops its Technologies link and the domain below
`sm`, keeping Projects, Journey and Contact.

## Navigation (`components/site_nav.tsx`)

One component, rendered from `layout.tsx` outside `<main>`, covering every
route: on `/`, the name plus section anchors (and Journey, which has no
section of its own); elsewhere, a "Back home" (or "Back to projects" on a
case study) link. Admin keeps its own chrome.

It is sticky rather than fixed, so it occupies flow and `<main>` needs no top
padding reserved for it. The backdrop is the canvas colour at 50% with a 12px
blur and a hairline beneath. Section anchors carry `scroll-margin-top` so
they land below it rather than underneath.

The bar spans the full width with only its contents constrained to the same
`64rem` column as `<main>`.

## Animations

### AnimatedArrow + group-hover pattern
Shared SVG arrow component used everywhere a link reaches in a direction.
Animation classes use `group-hover:` and `group-active:`, so the parent of the
arrow (typically the `<li>` or wrapping `<Link>`) must carry
`className="group"`. Resting state is a short line + arrowhead. Hover extends
the line and translates the arrowhead. Active state extends both further so a
click produces a brief lunge before navigation.

For the common "whole row is the link" case, use `<AnimatedArrowLink>`. For
mid-row arrows where the link is one piece of a larger composition, drop
`<AnimatedArrow />` into the row directly and mark the parent `group`.

Direction `"backward"` flips the SVG via `-scale-x-100`, which also reverses
the inner transforms in screen space, so back arrows stretch and translate
LEFT.

### Route transitions (`app/template.tsx`)
Next.js templates re-mount on every navigation, unlike layouts which persist
across route changes. The template fires `window.scrollTo(0, 0)` on every mount
(more reliable than Next's default scroll behaviour, which can be defeated by
browser scroll restoration or hash links) and applies the `route-fade-in`
class, a 750ms opacity + soft scale-up animation defined in `globals.css`.

The template div is keyed by `pathname` so React forces a fresh mount on every
URL change, including dynamic-segment changes within the same route template
(e.g. `/projects/foo` to `/projects/bar`). Without the key, those transitions
would skip the animation.

The animation's `transform-origin: center top` anchors the scale so sticky
descendants don't lose their viewport positioning. See "The transform trap"
above for the stacking-context consequence, which is easy to trip over twice.

## Small touches

### Avatar (`components/Avatar.tsx`)
Pass `src` to display a specific image. If unset, the component probes
`public/avatar.{webp,jpg,jpeg,png}` at build time. If nothing matches, falls
back to a quiet initials circle. Absolute URLs (`https://`) skip the filesystem
probe and are trusted as-is, so swapping to S3 or another CDN doesn't require
code changes.

## Project images (`public/projects/<slug>/`)

Each project has its own subdirectory under `public/projects/` matching its
slug. Drop any number of images (`.webp`, `.jpg`, `.jpeg`, `.png`) into that
directory and they appear automatically. The probe is in
`lib/project_assets.ts:getProjectImages()`.

Cover selection priority:
1. File named `cover.<ext>` (explicit, recommended)
2. File with "main", "hero", or "primary" in its name
3. First image alphabetically (fallback so the directory is never
   empty-rendered)

The cover appears as a 240px thumbnail on the `/projects` index and as a
full-width hero on `/projects/[slug]`. All other images in the directory render
as a two-column gallery under a "Screenshots" section on the case study page,
sorted alphabetically.

To add or swap images: drop new files into `public/projects/<slug>/`. The site
picks them up on next build. No code or data edits required.

PNG screenshots from a Retina display are typically 1-2 MB each; convert to
WebP or compress to JPEG (target ~150-300 KB) before shipping to production for
faster page loads.

## Redirects (`app/about/page.tsx`, `app/contact/page.tsx`)

`/about` and `/contact` are permanent redirects to `/journey` and `/#contact`
respectively. Kept around so any external bookmarks, resume links, or old
commit references still resolve.
