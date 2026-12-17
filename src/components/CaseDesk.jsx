import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseStudy, { caseChapters } from "./CaseStudy.jsx";
import ArchCaseStudy, { archChapters } from "./ArchCase.jsx";
import { architectureProjects, archImage } from "../data/architecture.js";
import MenuBar from "./desktop/MenuBar.jsx";
import { deviceNow } from "../hooks/useDevice.js";
import Dock from "./desktop/Dock.jsx";
import { caseStudies } from "../data/siteContent.js";
import { desktopProjects, wallpapers } from "../data/desktop.js";
import { contactEmail, emailHref, linkedinHref } from "../data/navigation.js";
import { casePath } from "../utils/router.js";
import { finishOpening, leaveToDesk, pendingOpening, visitedProjects } from "../utils/deskTransition.js";
import { t, tf } from "../i18n/index.js";
import { embedded, tellParent } from "../utils/embed.js";
import { caseUrl, JUMP_KEY } from "./touch/TouchPeek.jsx";
import { splitPath } from "./touch/SplitView.jsx";

// A case study is a full scrolling page, framed as a document window on the desktop:
// the desktop menu bar on top, a window toolbar that stays put while reading, the wallpaper
// around the window at the top and bottom, and the dock tucked away at the bottom edge.

const FRAME_SCROLL = 420; // px of scroll over which the framed window widens to full screen
const readWallpaper = () => {
  let id = null;
  try { id = JSON.parse(localStorage.getItem("desk-wallpaper")); } catch { /* storage unavailable */ }
  return wallpapers.find((w) => w.id === id) || wallpapers[0];
};
const finePointer = () => deviceNow() === "desktop" && window.matchMedia("(pointer: fine)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const icons = {
  prev: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.5 4-6 6 6 6" /></svg>,
  next: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg>,
  list: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5.5h10M7 10h10M7 14.5h10" /><circle cx="3.5" cy="5.5" r=".9" /><circle cx="3.5" cy="10" r=".9" /><circle cx="3.5" cy="14.5" r=".9" /></svg>,
  folder: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h4l1.6 1.8H16a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 15Z" /></svg>,
  share: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v10M6.5 6 10 2.5 13.5 6" /><path d="M6 9H5a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 5 17h10a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 15 9h-1" /></svg>,
  check: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>,
  split: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2" /><path d="M10 4v12" /></svg>,
};
const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });

// What the shelf, pager and menus show for a project: product case studies come from the
// desktop's folders, architecture projects from their own data.
function shelfInfo(item) {
  if (item.kind === "architecture") {
    const cover = archImage(`${item.folder}/${item.cover}`).sm;
    return { cover, sheet: cover, label: item.short, meta: item.tab, headline: item.lede };
  }
  const desk = desktopProjects[item.slug];
  return { cover: desk?.preview || item.cover, sheet: desk?.sheets?.[0] || item.cover, label: desk?.label || item.title, meta: desk?.typeShort, headline: item.headline };
}

// On iPhone and iPad the same page is dressed as an iOS app: a navigation bar with
// a Home back button, chapters in a sheet (iPhone) or popover (iPad), and on iPhone a bottom toolbar.
export default function CaseDesk({ project, onOpened, device = "desktop" }) {
  const touch = device !== "desktop";
  const phone = device === "phone";
  // Architecture projects use the same window; they page among themselves and close to their folder.
  const arch = project.kind === "architecture";
  const list = arch ? architectureProjects : caseStudies;
  const [sheet, setSheet] = useState(false);
  const windowRef = useRef(null);
  const stageRef = useRef(null);
  // Opened from a folder: the window grows out of it while the desktop shows behind.
  const [opening, setOpening] = useState(() => Boolean(pendingOpening(project.slug)));
  const progressRef = useRef(null);
  const [wallpaper] = useState(readWallpaper);
  const [active, setActive] = useState("tldr");
  const [focus, setFocus] = useState(false);
  const [dockShown, setDockShown] = useState(false);
  const [copied, setCopied] = useState(false);

  // Chapters in reading order: sorted by where each one sits on the page once it renders.
  const [chapters, setChapters] = useState(() => (arch ? archChapters(project) : caseChapters(project)));
  useEffect(() => {
    const at = (chapter) => document.getElementById(chapter.id);
    setChapters((list) => [...list].filter(at).sort((a, b) => (at(a).compareDocumentPosition(at(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)));
  }, []);
  const chaptersRef = useRef(chapters);
  chaptersRef.current = chapters;
  const index = list.findIndex((item) => item.slug === project.slug);
  const prev = list[(index - 1 + list.length) % list.length];
  const next = (!arch && list.find((item) => item.slug === project.next)) || list[(index + 1) % list.length];
  const title = (!arch && desktopProjects[project.slug]?.label) || project.title;
  const activeIndex = Math.max(0, chapters.findIndex((chapter) => chapter.id === active));

  // The window shrinks back into its folder from wherever it is on screen right now.
  const visibleRect = () => {
    const rect = windowRef.current.getBoundingClientRect();
    const top = Math.max(rect.top, touch ? 0 : 30);
    const framed = windowRef.current.classList.contains("is-framed");
    return { left: rect.left, top, width: rect.width, height: Math.max(80, Math.min(rect.bottom, window.innerHeight) - top), radius: touch ? (phone ? 44 : 18) : framed ? 13 : 0 };
  };
  // In a Split View pane, Home leaves the split for the home screen.
  const close = () => (embedded ? tellParent({ type: "navigate", hash: "#/home" }) : leaveToDesk(project.slug, { fromRect: visibleRect(), title, hash: arch ? "#/architecture" : "#/home", crumb: arch ? t("Architecture") : t("Work") }));
  const toFinder = () => (arch ? close() : leaveToDesk(project.slug, { finder: true, fromRect: visibleRect(), title }));

  // Scroll: widen the framed window, track reading progress and the current chapter.
  // Before paint, so the window is already framed where the opening zoom lands.
  useLayoutEffect(() => {
    const win = windowRef.current;
    let frame = 0;
    let measuring = false;
    const update = () => {
      frame = 0;
      const framed = !measuring && finePointer() && !reducedMotion();
      const amount = framed ? Math.max(0, 1 - window.scrollY / FRAME_SCROLL) : 0;
      win.style.setProperty("--frame", amount.toFixed(3));
      win.classList.toggle("is-framed", amount > 0);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("--progress", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : "0");

      let current = chaptersRef.current[0]?.id;
      let best = -Infinity;
      for (const chapter of chaptersRef.current) {
        const top = document.getElementById(chapter.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= window.innerHeight * 0.3 && top > best) { best = top; current = chapter.id; }
      }
      if (current) setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    // ScrollTrigger measures the page; the frame's scale must not skew those measurements.
    const onRefreshInit = () => { measuring = true; win.style.setProperty("--frame", "0"); win.classList.remove("is-framed"); };
    const onRefresh = () => { measuring = false; update(); };
    ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
    ScrollTrigger.addEventListener("refresh", onRefresh);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Grow the real window out of the folder, exactly like the Photos and About windows open
  // (AppWindow): from the folder's centre and size, fading in from 20%. Only the part of the
  // window on screen is shown while it grows, so the long page below stays out of sight.
  useLayoutEffect(() => {
    const pending = pendingOpening(project.slug);
    if (!pending) return undefined;
    const stage = stageRef.current;
    const box = stage.getBoundingClientRect();
    const win = windowRef.current.getBoundingClientRect();
    const bottom = Math.min(win.bottom, window.innerHeight);
    const cx = win.left + win.width / 2;
    const cy = win.top + (bottom - win.top) / 2;
    const from = pending.rect;
    const landed = () => {
      finishOpening();
      // Fade the desktop behind away, then hand the wallpaper back to this page.
      gsap.to(".mac.is-behind .desk, .mac.is-behind .dock, .ios.is-behind .ios-home, .ios.is-behind .ios-dock", {
        opacity: 0,
        duration: 0.18,
        onComplete: () => { setOpening(false); onOpened?.(); ScrollTrigger.refresh(); },
      });
    };
    const ctx = gsap.context(() => {
      gsap.set(stage, { clipPath: `inset(-80px -80px ${Math.max(0, box.bottom - bottom)}px -80px)` });
      gsap.from(stage, {
        x: from.left + from.width / 2 - cx,
        y: from.top + from.height / 2 - cy,
        scale: Math.max(0.08, from.width / win.width),
        opacity: 0.2,
        transformOrigin: `${cx - box.left}px ${cy - box.top}px`,
        duration: 0.55,
        ease: "power3.out",
        onComplete: () => {
          gsap.set(stage, { clearProps: "clipPath,transform,transformOrigin,opacity" });
          landed();
        },
      });
    });
    return () => ctx.revert();
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dock: tucked below the screen, it slides up when the pointer reaches the bottom edge.
  useEffect(() => {
    if (!finePointer()) return undefined;
    const hint = setTimeout(() => setDockShown(false), 1600);
    setDockShown(true);
    const onMove = (event) => {
      if (event.clientY >= window.innerHeight - 6) setDockShown(true);
      else if (event.clientY < window.innerHeight - 120) setDockShown(false);
    };
    const onLeave = () => setDockShown(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(hint);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Tell the Split View around this pane which study it shows now.
  useEffect(() => { tellParent({ type: "slug", slug: project.slug }); }, [project.slug]);

  // Opened with "Jump to final design" from a press-and-hold peek: go straight there, and once
  // more after images above have loaded and pushed it down.
  useEffect(() => {
    let target = null;
    try { target = sessionStorage.getItem(JUMP_KEY); sessionStorage.removeItem(JUMP_KEY); } catch { /* storage unavailable */ }
    if (!target) return undefined;
    let touched = false;
    const stop = () => { touched = true; };
    const go = () => { if (!touched) document.getElementById(target)?.scrollIntoView({ block: "start" }); };
    const frame = requestAnimationFrame(() => requestAnimationFrame(go));
    const later = [setTimeout(go, 450), setTimeout(go, 1200)];
    window.addEventListener("touchstart", stop, { passive: true, once: true });
    window.addEventListener("wheel", stop, { passive: true, once: true });
    return () => {
      cancelAnimationFrame(frame);
      later.forEach(clearTimeout);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("wheel", stop);
    };
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(caseUrl(project.slug));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  };

  const menus = [
    { id: "mark", mark: true, items: [
      { label: t("About Michael Li"), href: "#/about" },
      { label: t("Email me"), href: emailHref },
      { label: "LinkedIn", href: linkedinHref, external: true },
    ] },
    { id: "app", label: title, bold: true, items: [
      { label: `About ${title}`, onSelect: () => scrollToId("tldr") },
      { label: t("Jump to final design"), onSelect: () => scrollToId("final-design") },
      "separator",
      { label: t("Close window"), onSelect: close },
    ] },
    { id: "file", label: t("File"), items: [
      { label: `Next: ${next.title}`, href: casePath(next.slug) },
      { label: `Previous: ${prev.title}`, href: casePath(prev.slug) },
      "separator",
      { label: copied ? t("Link copied") : t("Copy link"), onSelect: copyLink },
      { label: t("Email me"), href: emailHref },
      "separator",
      { label: t("Close window"), onSelect: close },
    ] },
    { id: "view", label: t("View"), items: [
      ...chapters.map((chapter) => ({ label: chapter.label, checked: chapter.id === active, onSelect: () => scrollToId(chapter.id) })),
      "separator",
      { label: focus ? t("Show sidebar") : t("Hide sidebar"), onSelect: () => setFocus((value) => !value) },
    ] },
    { id: "go", label: t("Go"), items: [
      { label: t("Desktop"), onSelect: close },
      { label: arch ? t("All architecture projects") : t("All work in Finder"), onSelect: toFinder },
      "separator",
      ...list.map((item) => ({ label: item.title, checked: item.slug === project.slug, href: casePath(item.slug) })),
      "separator",
      { label: t("Playground"), href: "#/playground" },
      { label: t("About"), href: "#/about" },
    ] },
  ];

  const visited = visitedProjects();
  const dockItems = [
    { id: "work", label: t("Desktop"), glyph: "work", onSelect: close },
    ...caseStudies.map((item) => ({
      id: item.slug, kind: "project", label: item.title, image: item.brand?.logo || desktopProjects[item.slug]?.preview, href: casePath(item.slug),
      running: item.slug === project.slug || visited.includes(item.slug),
    })),
    // A line closes off the work (Selected work and the case studies) from the apps after it.
    "divider",
    { id: "playground", label: t("Playground"), app: "playground", href: "#/playground" },
    { id: "architecture", label: t("Architecture Projects"), app: "architecture", href: "#/architecture" },
    { id: "about", label: t("About"), app: "about", href: "#/about" },
    { id: "linkedin", label: "LinkedIn", glyph: "linkedin", image: "assets/michaelmli/images/logos/linkedin.svg", href: linkedinHref, external: true },
    { id: "contact", label: `${t("Email")} · ${contactEmail}`, glyph: "contact", href: emailHref },
  ];

  return (
    <div className={`mac mac--${wallpaper.id} case-desk case-desk--${device}${focus ? " is-focus" : ""}${opening ? " is-opening" : ""}`} data-tone={wallpaper.tone}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const target = document.getElementById("overview");
          target?.setAttribute("tabindex", "-1");
          target?.focus({ preventScroll: true });
          scrollToId("overview");
        }}
      >
        {t("Skip to case study")}
      </a>
      {!touch && <MenuBar menus={menus} />}

      <div className="case-window-stage" ref={stageRef}>
      <div className="case-window" ref={windowRef}>
        {touch ? (
          <header className="case-toolbar ios-case-nav">
            <button type="button" className="ios-back" onClick={close}>
              <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>
              {arch ? t("Projects") : t("Home")}
            </button>
            <span className="ios-case-title">
              <b>{title}</b>
              <small>{chapters[activeIndex].label}</small>
            </span>
            <div className="ios-case-actions">
              {!phone && (
                <>
                  <a href={casePath(prev.slug)} aria-label={tf("Previous project: {name}", { name: prev.title })}>{icons.prev}</a>
                  <a href={casePath(next.slug)} aria-label={tf("Next project: {name}", { name: next.title })}>{icons.next}</a>
                  <button type="button" onClick={() => setSheet((value) => !value)} aria-label={t("Chapters")} aria-expanded={sheet}>{icons.list}</button>
                </>
              )}
              {/* iPad: open another case study beside this one. */}
              {!phone && !embedded && !arch && (
                <a href={splitPath(project.slug, null)} aria-label={t("Open in Split View")} title={t("Open in Split View")}>{icons.split}</a>
              )}
              {!embedded && <button type="button" onClick={toFinder} aria-label={arch ? t("All architecture projects") : t("All work")}>{icons.folder}</button>}
            </div>
            <span className="ios-case-progress" ref={progressRef} aria-hidden="true"><i /></span>
          </header>
        ) : (
        <header className="case-toolbar">
          <div className="finder-lights case-lights">
            <button type="button" className="light light--close" onClick={close} aria-label={t("Close and return to the desktop")} title={t("Back to desktop")} />
            <button type="button" className="light light--min" onClick={close} aria-label={t("Minimize to the desktop")} title={t("Back to desktop")} />
            <button type="button" className="light light--zoom" onClick={() => setFocus((value) => !value)} aria-label={focus ? t("Show sidebar") : t("Hide sidebar")} aria-pressed={focus} title={focus ? t("Show sidebar") : t("Hide sidebar")} />
          </div>
          <nav className="case-crumbs" aria-label={t("Breadcrumb")}>
            <button type="button" onClick={close}>{t("Desktop")}</button>
            <span aria-hidden="true">›</span>
            <button type="button" onClick={toFinder}>{arch ? t("Architecture") : t("Work")}</button>
            <span aria-hidden="true">›</span>
            <b aria-current="page">{title}</b>
          </nav>
          <div className="case-progress" ref={progressRef}>
            <span className="case-progress-track" aria-hidden="true"><i /></span>
            <span className="case-progress-label">
              <b>{chapters[activeIndex].label}</b> · {activeIndex + 1} of {chapters.length}
            </span>
          </div>
          <div className="case-pager">
            <a href={casePath(prev.slug)} aria-label={tf("Previous project: {name}", { name: prev.title })} title={prev.title}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </a>
            <span>{String(index + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
            <a href={casePath(next.slug)} aria-label={tf("Next project: {name}", { name: next.title })} title={next.title}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </a>
          </div>
        </header>
        )}

        {arch
          ? <ArchCaseStudy project={project} chapters={chapters} active={active} onChapter={scrollToId} />
          : <CaseStudy project={project} chapters={chapters} active={active} onChapter={scrollToId} />}
      </div>
      </div>

      <CaseShelf project={project} list={list} next={next} visited={visited} onDesktop={close} homeLabel={arch ? t("Back to Architecture") : touch ? t("Back to Home") : t("Back to desktop")} />

      {!touch && (
        <div className={`case-dock${dockShown ? " is-shown" : ""}`} onPointerEnter={() => setDockShown(true)}>
          <Dock items={dockItems} />
        </div>
      )}

      {phone && (
        <nav className="ios-case-bar" aria-label={t("Case study")}>
          <a href={casePath(prev.slug)} aria-label={tf("Previous project: {name}", { name: prev.title })}>{icons.prev}</a>
          <button type="button" onClick={() => setSheet(true)} aria-expanded={sheet}>{icons.list}<span>{t("Chapters")}</span></button>
          <button type="button" onClick={copyLink} aria-label={copied ? t("Link copied") : t("Copy link")}>{copied ? icons.check : icons.share}</button>
          <a href={casePath(next.slug)} aria-label={tf("Next project: {name}", { name: next.title })}>{icons.next}</a>
        </nav>
      )}

      {touch && sheet && (
        <div className={`ios-sheet ios-sheet--${device}`}>
          <div className="ios-sheet-scrim" onClick={() => setSheet(false)} aria-hidden="true" />
          <div className="ios-sheet-panel" role="dialog" aria-label={t("Chapters")}>
            {phone && <span className="ios-sheet-grabber" aria-hidden="true" />}
            <header>
              <b>{t("Chapters")}</b>
              <button type="button" onClick={() => setSheet(false)}>{t("Done")}</button>
            </header>
            <ol>
              {chapters.map((chapter, n) => (
                <li key={chapter.id}>
                  <button type="button" className={chapter.id === active ? "is-active" : ""} aria-current={chapter.id === active ? "true" : undefined} onClick={() => { setSheet(false); scrollToId(chapter.id); }}>
                    <span>{String(n + 1).padStart(2, "0")}</span>{chapter.label}
                    {chapter.id === active && icons.check}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

// End of the page: the window ends and the desktop shows through with what to open next.
function CaseShelf({ project, list, next, visited, onDesktop, homeLabel }) {
  const nextInfo = shelfInfo(next);
  const arch = project.kind === "architecture";
  return (
    <section className="case-shelf" aria-label={t("More work")}>
      <a className="shelf-next" href={casePath(next.slug)}>
        <span className="shelf-next-cover"><img src={nextInfo.cover} alt="" loading="lazy" /></span>
        <span className="shelf-next-copy">
          <small>{t("Up next")}</small>
          <strong>{next.title}</strong>
          <span>{nextInfo.headline}</span>
          <em>{arch ? t("Open project") : t("Open case study")} <span aria-hidden="true">→</span></em>
        </span>
      </a>

      <div className="shelf-side">
        <div className={`shelf-folders${arch ? " shelf-folders--3" : ""}`} role="list" aria-label={arch ? t("All architecture projects") : t("All case studies")}>
          {list.map((item) => {
            const info = shelfInfo(item);
            const current = item.slug === project.slug;
            return (
              <a role="listitem" key={item.slug} href={casePath(item.slug)} className={`shelf-folder${current ? " is-current" : ""}`} aria-current={current ? "page" : undefined}>
                <span className="shelf-folder-art"><img src={info.sheet} alt="" loading="lazy" /></span>
                <span className="shelf-folder-name">{info.label}</span>
                <small>{current ? t("Reading now") : visited.includes(item.slug) ? t("Opened") : info.meta}</small>
              </a>
            );
          })}
        </div>

        <aside className="shelf-note">
          <p>{t("Have a product problem worth untangling?")}</p>
          <div>
            <a href={emailHref}>{t("Email me")}</a>
            <a href={linkedinHref} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </aside>
      </div>

      <footer className="shelf-foot">
        <span>© {new Date().getFullYear()} Michael Li</span>
        <button type="button" onClick={onDesktop}>{homeLabel}</button>
      </footer>
    </section>
  );
}
