# DESIGN.md

> A monochrome product-design portfolio that behaves like a living studio wall: precise, tactile, layered, and unmistakably human.

## 1. Visual Theme & Atmosphere

**Style**: Monochrome Glass Editorial / Interactive Designer's Studio  
**Keywords**: black-and-white, crystalline, editorial, tactile, experimental, precise, spatial, product-led  
**Tone**: confident, modern, observant, and playfully exact — NOT beige, retro-paper, neon-cyberpunk, dashboard-like, or generically futuristic  
**Feel**: a pristine glass worktable at night, covered with prototypes, annotations, image fragments, and small clues about how the designer thinks.

**Interaction Tier**: L3 cinematic immersive experience (maximum tier)  
**Dependencies**: GSAP + ScrollTrigger; CSS transforms and IntersectionObserver for lightweight fallbacks; no Lenis unless a future pin-scrub sequence proves native scrolling insufficient

The homepage is the expressive peak. Case studies use the same motion language at lower intensity so evidence stays easy to read. The visual system borrows the reference site's personality, collage composition, serif/mono contrast, and immediate transition into work, while replacing its warm paper aesthetic with a sharper monochrome glass system.

### Signature moments

1. **macOS-style desktop homepage** — no hero headline: a menu bar (ML mark, Michael Li, Work, View, Go, Help, live date/time), a wallpaper (Studio, Ember, Graphite, from View or a right-click), widgets on the left (profile card, Résumé, Chicago clock, a Playground photo slideshow, calendar with a coffee-chat invite), an intro collage in the middle (a taped notebook page saying hello, Noark, CHINT and CMU stickers, and the how-to sticky note, all draggable, placed in the largest clear spot and hidden when no spot fits), and project folders down the right edge. There is no separate site header or footer anywhere: every page is part of the desktop.
2. **Loose folders, gridded widgets** — folders start loosely scattered down the right edge (hand-tuned nudges, not random) and drag anywhere, as do the sticky note and Finder window. Widgets snap to a 164px grid with 16px gutters: a ghost slot shows where they will land, and they never overlap (a drop on an occupied slot takes the nearest free one). The most recently grabbed item comes to the front. Positions persist per visitor. Dragging on the empty desk makes a marquee selection. “Clean up icons” lines folders up in strict columns and “Tidy widgets” restores the default widget arrangement; dropping a folder on the Trash returns it home with a “Nice try” notification.
3. **Peek, then Quick Look** — on hover or keyboard focus the folder front tips forward and its sheets fan out; after ~380ms a Quick Look card shows the cover, headline, metrics, and role. Space toggles the peek for keyboard users.
4. **Window zoom** — clicking a folder (or its dock tile, Finder row, or Work menu item) opens the case study's real document window with the same motion as the Photos and About windows: it scales up out of the folder's centre while fading in, with the desktop still visible behind it until it lands, and no full-screen image step. Closing the window (red light, Desktop breadcrumb, or Back) shrinks it from wherever it is on screen back into the same folder. Visited projects get a running dot in the dock.
5. **Dock, Finder, and ⌘K** — a magnifying dock holds Selected work, the four projects, Playground, About, Contact, Search, and Trash. Selected work opens a Finder window listing every case study with a filter. ⌘K Spotlight highlights matching folders and dims the rest. Below 760px the desktop becomes a scrolling stack: folders first, then widgets, with the dock pinned to the bottom.
6. **Playground and About are apps, not pages** — `#/playground` and `#/about` keep the desktop mounted and open a window that grows out of the icon or dock tile that launched it (Esc or the red light closes it). Finder, Photos, and About can be open at the same time: clicking a window brings it forward, the menu bar takes the name of the window in front, closing one hands focus to the next window down, and the address follows the front window without adding history. Open windows are still there after a trip into a case study and back. Playground is a Photos-style app: albums in a sidebar, Grid (with a thumbnail-size slider), Light table (loose prints you can drag), and Contact sheet (film strip with album picks circled in grease pencil), plus a Quick Look viewer and slideshow. About is an “About This Mac”-style panel: portrait and spec list, then Experience, How I work, and a Contact card with a downloadable vCard. On phones both become full-screen sheets.
7. **Case studies as document windows** — each case study is its own full scrolling page, framed as a window on the desktop. The desktop menu bar stays on top (app menu named after the project; File, View with the chapter list, Go). A window toolbar stays put while reading: traffic lights (close returns to the desktop and shrinks back into the folder; zoom hides the sidebar), a Desktop › Work › Project breadcrumb, chapter progress, and previous/next project. At the top the wallpaper frames the window, which widens to full screen over the first scroll. Project facts and the TLDR live together in one Get Info panel; the sidebar is a Finder-style chapter list; key numbers are widgets; figures are small windows with a filename. At the end the window closes off and the desktop shows Up next, all four projects, and a sticky note to get in touch. The dock hides under the bottom edge until the pointer reaches it. Chapters still transition as a coordinated sequence rather than independent fades.
8. **Quiet easter egg** — peeling or dragging one small note reveals “Yes, this is intentionally misaligned.”

## 2. Color Palette & Roles

```css
:root {
  /* Backgrounds */
  --bg: #f7f7f5;
  --surface: #ffffff;
  --surface-alt: #efefed;
  --surface-hover: #e8e8e5;
  --surface-inverse: #0a0a0a;
  --glass: rgba(255, 255, 255, 0.58);
  --glass-strong: rgba(255, 255, 255, 0.78);
  --glass-dark: rgba(10, 10, 10, 0.72);

  /* Borders */
  --border: rgba(10, 10, 10, 0.12);
  --border-hover: rgba(10, 10, 10, 0.30);
  --glass-edge: rgba(255, 255, 255, 0.72);
  --glass-edge-dark: rgba(255, 255, 255, 0.16);

  /* Text */
  --text: #0a0a0a;
  --text-secondary: #505050;
  --text-tertiary: #777777;
  --text-inverse: #f7f7f5;

  /* Accent: one dominant accent per view */
  --accent: #ff4d00;
  --accent-hover: #d94100;
  --accent-soft: rgba(255, 77, 0, 0.12);
  --accent-blue: #2764ff;
  --accent-lime: #c8ff32;
  --accent-pink: #ff4f9a;

  /* RGB variants */
  --bg-rgb: 247, 247, 245;
  --surface-rgb: 255, 255, 255;
  --text-rgb: 10, 10, 10;
  --accent-rgb: 255, 77, 0;
  --accent-blue-rgb: 39, 100, 255;
  --accent-lime-rgb: 200, 255, 50;
  --accent-pink-rgb: 255, 79, 154;

  /* Semantic */
  --success: #167342;
  --error: #c52b20;
  --warning: #a76500;
}
```

**Color Rules:**

- All implementation colors must reference variables; no hard-coded hex values in component CSS.
- Black, white, and cool neutral gray occupy at least 85% of every view.
- Use only one chromatic accent as the dominant cue in a section; project colors may change between sections.
- Accent orange is the global interaction color. Blue, lime, and pink appear only as project or artifact cues.
- Glass is a material treatment, not a substitute for hierarchy. Text-heavy sections use opaque surfaces.
- Avoid beige, cream, sepia, brown, gold, warm paper textures, and low-contrast gray-on-gray typography.
- Dark sections must be intentional scene changes rather than alternating zebra stripes.

## 3. Typography Rules

**Font Stack:**

```css
@import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Manrope:wght@400;500;600;700;800&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap");
```

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|------|------|------|--------|-------------|----------------|
| Hero H1 | Manrope, system-ui, sans-serif | clamp(3.4rem, 9.2vw, 8.8rem) | 700 | 0.88 | -0.065em |
| Hero Editorial | Newsreader, Georgia, serif | clamp(2.25rem, 5vw, 5.2rem) | 400 | 0.96 | -0.035em |
| Section H2 | Manrope, system-ui, sans-serif | clamp(2.5rem, 6vw, 6.5rem) | 700 | 0.92 | -0.055em |
| H3 | Manrope, system-ui, sans-serif | clamp(1.25rem, 2vw, 2rem) | 650 | 1.08 | -0.025em |
| Body | Manrope, system-ui, sans-serif | clamp(1rem, 1.2vw, 1.125rem) | 400 | 1.65 | -0.01em |
| Label | DM Mono, ui-monospace, monospace | 0.72rem | 500 | 1.35 | 0.08em |
| Mono/Code | DM Mono, ui-monospace, monospace | 0.82rem | 400 | 1.5 | 0.01em |

**Typography Rules:**

- Manrope supplies modern structure; Newsreader appears only in short human statements and quirks; DM Mono labels systems, roles, dates, and annotations.
- Hero line breaks are art-directed at desktop and released naturally below 760px.
- Body copy remains within 68 characters where possible.
- Do not use all caps for paragraphs or major headings.
- **NEVER use**: Inter, Poppins, Montserrat, Arial as the primary font, decorative scripts, condensed display fonts, or faux handwritten fonts.

**Text Decoration:**

- Hero H1: solid monochrome fill; no gradient and no text shadow. Depth comes from overlapping glass objects.
- Hero editorial line: may invert from black to white as objects pass behind it; no gradient.
- Section H2: solid fill with GSAP mask/clip reveal; no shadow.
- Labels: optional 1px underline or accent rule, never glowing text.
- Links: animated underline or arrow translation only.

## 4. Component Stylings

### Buttons

```css
.button {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.7rem 1.05rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--glass-strong);
  color: var(--text);
  box-shadow: inset 0 1px 0 var(--glass-edge);
  backdrop-filter: blur(12px) saturate(125%);
  -webkit-backdrop-filter: blur(12px) saturate(125%);
  font: 600 0.9rem/1 Manrope, system-ui, sans-serif;
  cursor: pointer;
  transition: transform 180ms ease, background 180ms ease, border-color 180ms ease, color 180ms ease;
}

.button:hover {
  transform: translateY(-2px);
  border-color: var(--border-hover);
  background: var(--surface);
}

.button:active {
  transform: translateY(0) scale(0.97);
}

.button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.button:disabled,
.button[aria-disabled="true"] {
  opacity: 0.42;
  cursor: not-allowed;
  transform: none;
}

.button--primary {
  border-color: var(--surface-inverse);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  box-shadow: none;
}

.button--primary:hover {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--surface);
}
```

### Project Cards

```css
.project-card {
  --card-accent: var(--accent);
  position: relative;
  display: grid;
  gap: 1rem;
  color: var(--text);
  text-decoration: none;
  transform-style: preserve-3d;
  outline: none;
}

.project-card__media {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  border: 1px solid var(--border);
  border-radius: 2px;
  background: var(--surface-alt);
  box-shadow: 0 20px 60px rgba(var(--text-rgb), 0.08);
  transition: border-color 220ms ease, box-shadow 260ms ease, transform 420ms cubic-bezier(.16,1,.3,1);
}

.project-card__media::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle at var(--mx, 50%) var(--my, 50%), var(--accent-soft), transparent 38%);
  transition: opacity 200ms ease;
}

.project-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 700ms cubic-bezier(.16,1,.3,1);
}

.project-card:hover .project-card__media {
  border-color: var(--border-hover);
  box-shadow: 0 28px 80px rgba(var(--text-rgb), 0.14);
  transform: translateY(-4px);
}

.project-card:hover .project-card__media::after { opacity: 1; }
.project-card:hover img { transform: scale(1.025); }
.project-card:active .project-card__media { transform: translateY(-1px) scale(0.995); }

.project-card:focus-visible .project-card__media {
  outline: 2px solid var(--card-accent);
  outline-offset: 4px;
}

.project-card[aria-disabled="true"] {
  opacity: 0.45;
  pointer-events: none;
}
```

### Navigation

```css
.topbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 58px;
  padding-inline: clamp(1rem, 2.4vw, 2.25rem);
  border-bottom: 1px solid transparent;
  background: transparent;
  transition: background 240ms ease, border-color 240ms ease, color 240ms ease;
}

.topbar.is-scrolled {
  border-color: var(--border);
  background: rgba(var(--bg-rgb), 0.72);
  backdrop-filter: blur(12px) saturate(125%);
  -webkit-backdrop-filter: blur(12px) saturate(125%);
}

.nav-link {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font: 500 0.72rem/1 DM Mono, ui-monospace, monospace;
  letter-spacing: 0.06em;
  text-decoration: none;
  transition: color 180ms ease, transform 180ms ease;
}

.nav-link:hover,
.nav-link[aria-current="page"] { color: var(--text); transform: translateY(-1px); }
.nav-link:active { transform: translateY(0); }
.nav-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.nav-link[aria-disabled="true"] { opacity: 0.4; pointer-events: none; }
```

### Links

```css
.text-link {
  color: currentColor;
  text-decoration-line: underline;
  text-decoration-color: rgba(var(--text-rgb), 0.26);
  text-decoration-thickness: 1px;
  text-underline-offset: 0.25em;
  transition: color 180ms ease, text-decoration-color 180ms ease;
}

.text-link:hover { color: var(--accent); text-decoration-color: var(--accent); }
.text-link:active { opacity: 0.72; }
.text-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.text-link[aria-disabled="true"] { opacity: 0.4; pointer-events: none; }
```

### Tags / Badges

```css
.tag {
  min-height: 32px;
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--text-secondary);
  font: 500 0.68rem/1 DM Mono, ui-monospace, monospace;
  transition: background 180ms ease, border-color 180ms ease, color 180ms ease;
}

.tag:hover { border-color: var(--border-hover); color: var(--text); }
.tag:active { background: var(--surface-hover); }
.tag:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.tag.is-active, .tag[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-hover); }
.tag:disabled, .tag[aria-disabled="true"] { opacity: 0.42; pointer-events: none; }
```

### Hero Glass Fragments

```css
.hero-fragment {
  position: absolute;
  border: 1px solid var(--glass-edge);
  border-radius: 10px;
  background: var(--glass);
  box-shadow: inset 0 1px 0 var(--glass-edge), 0 20px 55px rgba(var(--text-rgb), 0.12);
  backdrop-filter: blur(12px) saturate(125%);
  -webkit-backdrop-filter: blur(12px) saturate(125%);
  touch-action: none;
  user-select: none;
  cursor: grab;
}

.hero-fragment:hover { border-color: var(--border-hover); }
.hero-fragment:active, .hero-fragment.is-dragging { cursor: grabbing; }
.hero-fragment:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
.hero-fragment[aria-disabled="true"] { opacity: 0.45; pointer-events: none; }
```

## 5. Layout Principles

**Container:**

- Homepage canvas: full bleed with `clamp(1rem, 2.4vw, 2.25rem)` viewport padding.
- Standard case-study content: 1180px maximum.
- Wide visual evidence: 1440px maximum.
- Narrow reading measure: 720px maximum.

**Spacing Scale:**

- Homepage section separation: `clamp(6rem, 13vw, 11rem)`.
- Case-study section separation: `clamp(4.5rem, 9vw, 8rem)`.
- Component gap: 16px, 24px, 40px, 64px.
- Card internal padding: `clamp(1rem, 2vw, 1.75rem)`.

**Grid:**

```css
.page-shell {
  width: min(100% - clamp(2rem, 5vw, 4.5rem), 1440px);
  margin-inline: auto;
}

.hero-stage {
  position: relative;
  min-height: 100svh;
  overflow: clip;
  isolation: isolate;
}

.work-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(2.5rem, 6vw, 7rem) clamp(1rem, 2.2vw, 2rem);
}

.project-card:nth-child(4n + 1) { grid-column: 1 / span 8; }
.project-card:nth-child(4n + 2) { grid-column: 8 / -1; margin-top: 18vw; }
.project-card:nth-child(4n + 3) { grid-column: 2 / span 5; }
.project-card:nth-child(4n + 4) { grid-column: 7 / -1; margin-top: 7vw; }

.case-layout {
  display: grid;
  grid-template-columns: minmax(160px, 0.28fr) minmax(0, 1fr);
  gap: clamp(2rem, 6vw, 6rem);
}

.evidence-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(1rem, 2vw, 1.5rem);
}
```

Projects must not become an equal-size card grid. Scale, alignment, and negative space communicate hierarchy. Every project remains visible and accessible in DOM order regardless of visual placement.

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat | no shadow; `1px` neutral rule | typography, metadata, long-form case-study sections |
| Glass | inset white edge + `0 20px 55px rgba(text, .12)` | draggable hero fragments, compact controls |
| Project | `0 20px 60px rgba(text, .08)` | featured project imagery |
| Hover | `0 28px 80px rgba(text, .14)` | active project media only |
| Inverse | dark surface with subtle white border | one cinematic section or footer transition |

Rules:

- Glass blur never exceeds 12px.
- Large scrolling containers may not use backdrop blur.
- Avoid stacked shadows on every object; no more than three visibly elevated objects in one viewport.
- Moving elements use transforms and opacity; do not animate blur.

## 7. Animation & Interaction

**Motion Philosophy**: objects move as if arranged by a designer—intentional offsets, crisp easing, and meaningful convergence—while navigation and reading remain predictable.  
**Tier**: L3 cinematic immersive experience

### Dependencies

```bash
npm install gsap
```

### Base Setup

```js
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const motion = {
  reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  coarse: window.matchMedia("(pointer: coarse)").matches,
  hover: window.matchMedia("(hover: hover)").matches,
};

gsap.defaults({ ease: "power3.out", duration: 0.8 });
```

### Required Motion System

| Category | Implementation | Location |
|----------|----------------|----------|
| Hero H1 text | SplitText-style line masks with GSAP stagger; no paid plugin dependency | Homepage hero |
| Section H2 text | ScrollFloat-style y/rotation settle | Work heading and case-study chapters |
| Body / label | Scramble-like mono eyebrow followed by opacity reveal | Hero status and project metadata |
| Element interaction | GSAP Draggable-like pointer implementation, magnetic links, ClickSpark on note reveal | Hero and primary CTAs |
| Interactive component | Glass constellation + TiltedCard/SpotlightCard behavior | Hero and project cards |
| Background | lightweight CSS dot/noise texture with pointer-lit radial gradient | Hero only |

### Homepage Timeline

```js
const heroIntro = gsap.timeline({ defaults: { ease: "power4.out" } });

heroIntro
  .from(".hero-title-line > span", {
    yPercent: 115,
    rotate: 2,
    duration: 1.1,
    stagger: 0.08,
  })
  .from(".hero-fragment", {
    opacity: 0,
    scale: 0.72,
    x: () => gsap.utils.random(-80, 80),
    y: () => gsap.utils.random(40, 120),
    rotate: () => gsap.utils.random(-10, 10),
    duration: 1.15,
    stagger: { amount: 0.65, from: "random" },
  }, "-=0.7")
  .from(".hero-meta > *", { opacity: 0, y: 14, stagger: 0.08 }, "-=0.45");

const heroExit = gsap.timeline({
  scrollTrigger: {
    trigger: ".hero-stage",
    start: "top top",
    end: "+=115%",
    pin: true,
    scrub: 0.7,
    invalidateOnRefresh: true,
  },
});

heroExit
  .to(".hero-title", { scale: 0.82, opacity: 0.08, yPercent: -18 }, 0)
  .to(".hero-fragment", {
    x: 0,
    y: () => window.innerHeight * 0.52,
    rotate: 0,
    scale: 0.35,
    opacity: 0,
    stagger: { amount: 0.35, from: "random" },
  }, 0.05)
  .fromTo(".work-intro", { clipPath: "inset(48% 0 48% 0)" }, { clipPath: "inset(0% 0 0% 0)" }, 0.42);
```

Only the hero transition is pinned. The project list and case studies retain normal document scrolling.

### Scroll Reveals

```js
gsap.utils.toArray("[data-reveal]").forEach((element) => {
  gsap.fromTo(element,
    { opacity: 0, y: 36 },
    {
      opacity: 1,
      y: 0,
      duration: 0.85,
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    }
  );
});

gsap.utils.toArray("[data-media-reveal]").forEach((element) => {
  gsap.fromTo(element,
    { clipPath: "inset(14% 0 14% 0)", scale: 0.97 },
    {
      clipPath: "inset(0% 0 0% 0)",
      scale: 1,
      duration: 1.05,
      scrollTrigger: { trigger: element, start: "top 84%", once: true },
    }
  );
});
```

### Pointer Interaction

```js
const frame = { id: 0 };

document.addEventListener("pointermove", (event) => {
  if (!motion.hover || frame.id) return;
  frame.id = requestAnimationFrame(() => {
    document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
    frame.id = 0;
  });
}, { passive: true });
```

- Draggable hero fragments use Pointer Events with bounds, keyboard reposition controls, and GSAP inertia-like easing on release.
- Project-card tilt is capped at 3 degrees and disabled on touch, reduced-motion, and low-power layouts.
- Magnetic navigation moves no more than 6px from its original position.
- Native cursor remains visible; interactive augmentation must never replace it.

### Case-study Motion

- Header metadata enters as a 120ms stagger after the case title.
- Chapter labels scramble for no more than 350ms, then remain stable.
- Evidence media uses clip reveals once; videos never autoplay with sound.
- Sticky chapter navigation highlights the current section without changing scroll speed.
- Route transitions use a 320ms monochrome curtain, with focus moved to the new page heading after navigation.

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }

  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  .hero-stage { min-height: auto; overflow: visible; }
  .hero-fragment { position: relative; transform: none !important; }
  [data-reveal], [data-media-reveal] { opacity: 1 !important; clip-path: none !important; transform: none !important; }
}
```

```js
if (motion.reduce) {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  gsap.set("[data-reveal], [data-media-reveal], .hero-fragment", {
    clearProps: "all",
    opacity: 1,
  });
}
```

### Performance Guardrails

- Maximum two GSAP timelines active on the homepage and one lightweight reveal timeline per case-study viewport.
- Pointer work must be requestAnimationFrame-throttled.
- No WebGL: depth comes from real project media, glass layers, and transforms.
- No moving `filter: blur()` effects.
- Pause offscreen videos with IntersectionObserver.
- Remove `will-change` after entrance animations complete.
- Mobile disables hero dragging, card tilt, and pinning; the same objects become a controlled static collage.

### About + Playground Motion Extension

- Playground is the expressive subpage: real archive images form a CSS 3D artifact shelf around a typographic core. Pointer movement changes stage perspective through requestAnimationFrame-throttled GSAP quick setters; scrolling rotates and converges the shelf before revealing the archive.
- The Playground shuffle control re-composes the three hero artifacts with bounded GSAP transforms. It keeps a native button, visible focus state, and no content is available only through the interaction.
- Playground gallery images use a restrained 3D settle on scroll and straighten on hover/focus. Moving blur is prohibited; depth uses translateZ, rotation, scale, borders, and opacity.
- The archive is one continuous editorial gallery rather than category sections. Architecture, photography, and visual studies interleave in a calm two-column rhythm with occasional full-width works; captions remain secondary to the images.
- Gallery media always preserves its source aspect ratio. Images may scale responsively to their column width, but must use automatic height with no crop, forced frame ratio, or object-position art direction.
- About stays calmer: masked title lines, a layered portrait stack, scroll-responsive principle words, and a timeline progress rail add personality without competing with the biography.
- Below 900px, the hero pin and pointer parallax are disabled. Below 600px, all 3D transforms flatten into a deliberately overlapped static composition.
- Reduced-motion mode removes pinning, infinite marquee motion, idle loops, pointer parallax, and scroll scrubbing while preserving every image and line of copy.

## 8. Do's and Don'ts

### Do

- Use Michael's real project imagery, diagrams, sketches, and artifacts in the hero constellation.
- Keep outcomes, ownership, role, and project type legible before decorative interaction.
- Use black and white as the structure and one accent color as punctuation.
- Let glass overlap imagery or whitespace, not dense paragraphs.
- Use GSAP for choreographed sequences and CSS for simple hover/focus transitions.
- Make every draggable or hover-revealed fact available through keyboard and static text.
- Vary project-card scale and placement while preserving semantic DOM order.
- Preserve native scrolling except for the single hero pin transition.
- Keep case studies calmer than the homepage.
- Verify every effect on desktop, mobile, reduced-motion, and keyboard navigation.

### Don't

- ❌ Do not use beige, cream, tan, sepia, brown, or paper-grain styling.
- ❌ Do not turn the site into a collection of rounded glass SaaS cards.
- ❌ Do not hard-code colors outside the token system.
- ❌ Do not apply backdrop blur above 12px or across full scrolling sections.
- ❌ Do not use WebGL, Three.js, Lenis, or a custom cursor for this direction.
- ❌ Do not animate blur, box-shadow, width, height, top, or left during continuous scroll.
- ❌ Do not pin more than one section on the homepage.
- ❌ Do not make projects equal-size in a generic two-column grid.
- ❌ Do not hide essential project information behind hover.
- ❌ Do not use gradients in headline text.
- ❌ Do not add glowing neon borders, aurora backgrounds, or cyberpunk effects.
- ❌ Do not let decorative motion delay navigation or case-study loading.
- ❌ Do not autoplay audio or hijack the browser's scroll behavior.
- ❌ Do not use emoji as interface icons.

## 9. Responsive Behavior

**Breakpoints:**

| Name | Width | Key Changes |
|------|-------|-------------|
| Large Desktop | > 1280px | full hero constellation; 12-column asymmetric work layout; subtle tilt and drag |
| Desktop | 901–1280px | fewer hero fragments; reduced constellation radius; asymmetric project layout retained |
| Tablet | 601–900px | no hero pin; collage becomes bounded two-column composition; projects alternate 7/5 and full-width spans |
| Mobile | ≤ 600px | static layered hero; single-column projects; no tilt, drag, magnetic movement, or backdrop blur on moving objects |

**Touch Targets:** minimum 44 × 44px.  
**Collapsing Strategy:** preserve project order, convert absolute hero fragments into a controlled grid/collage, place metadata below imagery, and reveal all hover-only labels by default.

```css
@media (max-width: 900px) {
  .hero-stage {
    min-height: 100svh;
    display: grid;
    align-content: center;
    overflow: hidden;
  }

  .work-grid { gap-block: 5rem; }
  .project-card:nth-child(n) { margin-top: 0; }
  .project-card:nth-child(odd) { grid-column: 1 / span 7; }
  .project-card:nth-child(even) { grid-column: 7 / -1; }

  .case-layout { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .page-shell { width: min(100% - 2rem, 100%); }

  .hero-stage {
    min-height: auto;
    padding: 7rem 1rem 4rem;
  }

  .hero-fragments {
    position: relative;
    display: grid;
    grid-template-columns: 0.85fr 1.15fr;
    gap: 0.75rem;
    margin-top: 2.5rem;
  }

  .hero-fragment {
    position: relative;
    inset: auto !important;
    transform: none !important;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    background: var(--surface);
  }

  .hero-fragment:nth-child(3n) { grid-column: 1 / -1; }

  .work-grid { display: grid; grid-template-columns: 1fr; gap: 4rem; }
  .project-card:nth-child(n) { grid-column: 1; }
  .project-card__media { aspect-ratio: 4 / 3; }

  .topbar { min-height: 54px; padding-inline: 0.75rem; }
  .nav-link { padding-inline: 0.45rem; }
}
```

Motion effects may be derived from [reactbits](https://github.com/DavidHDev/react-bits) by DavidHDev (MIT); if source is copied during implementation, preserve attribution in the project README or footer.

## iPhone and iPad

On a phone the site is an iPhone home screen, and on a tablet an iPad one (`useDevice`: phones under 744px wide; tablets up to 959px, or any large touch screen). It is not a straight copy of iOS. The desktop's own objects stay: the case-study folders with their fanned sheets, the Playground folder, the about-me polaroid and the sticky note. Tapping a folder opens it, and pressing and holding fans its sheets out, the touch version of hovering to peek on the Mac. Widgets and a dock (Work, LinkedIn, Mail, Search) give it the iOS frame. Apps open full screen out of their icon and shrink back into it, with an iOS navigation bar and a Home back button. Work is a grouped list on iPhone and a sidebar with cards on iPad. Case studies keep the same page but swap the macOS chrome for a navigation bar with a reading-progress line. On iPhone, a bottom toolbar holds previous, chapters, share and next; chapters open in a bottom sheet. On iPad, chapters open in a popover. There is no fake status bar or home indicator, because the real device already shows them. The macOS desktop's Selected work window is drawn like a case-study window: paper body, the same toolbar and breadcrumb.


## Recruiter flows

Visitors are mostly recruiters, HR and hiring managers. Their goals, and the clicks each takes from the home screen on every device:

| Goal | Path | Clicks |
|---|---|---|
| Who is this, what role? | Profile widget (top-left on desktop, first on iPhone and iPad) | 0 |
| Read experience (the web résumé) | Résumé widget (desktop, iPhone, iPad) | 1 |
| Get the email address | Profile widget → Copy email | 1 |
| LinkedIn | Profile widget → LinkedIn, or the dock | 1 |
| See a case study | Its folder | 1 |
| Contact from anywhere on desktop | Profile widget › Copy email, or Dock › Mail | 1 |

- About tabs have their own addresses (`#/about/experience`, `#/about/contact`, `#/about/principles`), so links and the profile widget open a tab directly. Switching tabs updates the address without adding history.
- Email is offered as **Copy email** wherever it appears, because mailto does nothing for people on webmail.
- Desktop dragging follows the pointer on the window and never captures on press, so links and buttons inside a draggable widget still work.
- The résumé PDF is not published: it carries a phone number. The Experience tab is the résumé.
