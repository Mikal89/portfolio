import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { emailHref, linkedinHref } from "../data/navigation.js";
import { wallpapers } from "../data/desktop.js";
import { openFromDesk, returnToDesk, takeFinderRequest } from "../utils/deskTransition.js";
import { deskIcons, deskProjects } from "./Home.jsx";
import Spotlight from "./desktop/Spotlight.jsx";
import { widgetComponents } from "./desktop/Widgets.jsx";
import PhotosApp from "./desktop/PhotosApp.jsx";
import AboutApp, { useAboutTab } from "./desktop/AboutApp.jsx";
import ArchitectureApp, { useArchitectureProject } from "./desktop/ArchitectureApp.jsx";
import { WorkApp } from "./desktop/FinderWindow.jsx";
import { AppArt, FolderArt, PhotoArt } from "./desktop/DesktopIcon.jsx";
import { IntroCard } from "./desktop/IntroCollage.jsx";
import { lang, setLanguage, t, tf } from "../i18n/index.js";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const storedWallpaper = () => {
  try {
    const id = JSON.parse(localStorage.getItem("desk-wallpaper"));
    return wallpapers.some((w) => w.id === id) ? id : wallpapers[0].id;
  } catch { return wallpapers[0].id; }
};

// Home screen pages, as on iOS and iPadOS: the home screen never scrolls up and down. Its
// blocks (intro card, rows of widgets, rows of icons, the sticky note) fill a page from the
// top in columns (one on iPhone, two or three on iPad); whatever doesn't fit starts the next
// page, and pages are swiped sideways, one at a time, with dots above the dock.
const WIDGET_SIZE = { profile: "medium", photos: "medium", now: "medium", resume: "small", clock: "small", calendar: "small" };
const PAGE_KEY = "ios-home-page";
// Space kept free between the last row and the dock: the swipe label and page dots live here.
const DOCK_CLEARANCE = 84;
// Set once someone has swiped to another page; until then the home screen shows how.
const SWIPED_KEY = "ios-home-swiped";
const hasSwiped = () => { try { return localStorage.getItem(SWIPED_KEY) === "1"; } catch { return false; } };
const clamp = (min, value, max) => Math.min(max, Math.max(min, value));

// Mediums take a row to themselves; smalls go two to a row.
function widgetRows(ids) {
  const rows = [];
  let pair = [];
  ids.forEach((id) => {
    if (WIDGET_SIZE[id] === "medium") {
      if (pair.length) rows.push(pair);
      pair = [];
      rows.push([id]);
    } else {
      pair.push(id);
      if (pair.length === 2) { rows.push(pair); pair = []; }
    }
  });
  if (pair.length) rows.push(pair);
  return rows;
}

// Columns per page and their width, from the screen size.
function pageGeometry(device) {
  const width = document.documentElement.clientWidth || window.innerWidth;
  const phone = device === "phone";
  const side = phone ? 22 : clamp(36, width * 0.05, 64);
  const gap = phone ? 28 : clamp(32, width * 0.05, 64);
  const cols = phone ? (width >= 640 ? 2 : 1) : clamp(2, Math.floor((width - 2 * side + gap) / (280 + gap)), 3);
  const colW = Math.floor((width - 2 * side - (cols - 1) * gap) / cols);
  const perRow = phone ? 2 : Math.max(2, Math.floor((colW + 12) / (150 + 12)));
  return { width, side, gap, cols, colW, perRow };
}
const sameGeometry = (a, b) => a.width === b.width && a.cols === b.cols && a.colW === b.colW && a.perRow === b.perRow;

const glyphs = {
  work: <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 12.5a2.5 2.5 0 0 1 2.5-2.5h7l3 3h11a2.5 2.5 0 0 1 2.5 2.5V28a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 7 28Z" /><path className="glyph-fold" d="M7 17h26" /></svg>,
  mail: <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="11" width="26" height="18" rx="3" /><path className="glyph-fold" d="m8 13 12 9 12-9" /></svg>,
  // LinkedIn's own icon (public/assets/michaelmli/images/logos), not a drawn "in".
  linkedin: <img src="assets/michaelmli/images/logos/linkedin.svg" alt="" draggable="false" />,
  search: <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="18" cy="18" r="8" /><path className="glyph-fold" d="m24 24 7 7" /></svg>,
};

// iPhone and iPad home screen. iOS where it helps (widgets, dock, full-screen apps that grow
// out of what you tapped), but the desktop's own objects stay: the case-study folders with
// their fanned sheets, the Playground folder, the about-me polaroid and the sticky note.
export default function TouchHome({ device, app = null, behind = false }) {
  const root = useRef(null);
  const launch = useRef(null);
  const [wallpaper] = useState(storedWallpaper);
  const [work, setWork] = useState(false);
  const [photosView, setPhotosView] = useState("grid");
  const [aboutTab, setAboutTab] = useAboutTab();
  const [archProject, setArchProject] = useArchitectureProject();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const tone = wallpapers.find((w) => w.id === wallpaper)?.tone || "light";
  const phone = device === "phone";
  const appOpen = Boolean(app || work);
  const pager = useRef(null);
  const track = useRef(null);
  const snaps = useRef(null);
  const [geom, setGeom] = useState(() => pageGeometry(device));
  const [pageCount, setPageCount] = useState(1);
  const [page, setPage] = useState(0);
  const [swiped, setSwiped] = useState(hasSwiped);

  const iconRect = useCallback((id) => root.current?.querySelector(`[data-desk-id="${id}"] [data-zoom-source]`)?.getBoundingClientRect() || null, []);

  const launchApp = useCallback((id, fromEl) => {
    launch.current = { id, rect: (fromEl || root.current.querySelector(`[data-desk-id="${id}"] [data-zoom-source]`))?.getBoundingClientRect() || null };
    setSearching(false);
    if (id === "work") { setWork(true); return; }
    setWork(false);
    window.location.hash = `#/${id}`;
  }, []);
  const closeApp = useCallback(() => window.location.replace("#/home"), []);

  const open = useCallback((item, fromEl) => {
    setSearching(false);
    if (item.kind !== "project") { launchApp(item.id, fromEl); return; }
    openFromDesk({ slug: item.id, href: item.href, fromEl: fromEl || root.current.querySelector(`[data-desk-id="${item.id}"] [data-zoom-source]`) });
  }, [launchApp]);

  // Place every block: down a column until the next one doesn't fit, then the next column,
  // then the next page. Done straight on the DOM so the icons are in place before anything
  // (the entrance, or a case study shrinking back into its icon) measures them.
  const layout = useCallback(() => {
    const scroller = pager.current;
    const box = track.current;
    if (!scroller || !box) return;
    const style = getComputedStyle(box);
    const top = parseFloat(style.paddingTop);
    // Stop above the dock, leaving room for the page dots and the swipe label: measured from
    // where the dock really is, since phone browsers' toolbars make the screen shorter than
    // CSS viewport units can promise.
    const dock = root.current?.querySelector(".ios-dock");
    const limit = Math.min(box.clientHeight - parseFloat(style.paddingBottom), dock ? dock.offsetTop - DOCK_CLEARANCE : Infinity);
    const pageW = scroller.clientWidth;
    const gapY = phone ? 30 : 34;
    let at = 0; // page
    let col = 0;
    let y = top;
    let inColumn = []; // blocks placed in this column so far
    box.querySelectorAll(":scope > .ios-block").forEach((el) => {
      const h = el.offsetHeight;
      // A block that leads the next one (the language pill) never sits alone at a column's foot.
      const leadOnly = inColumn.length > 0 && inColumn.every((item) => item.dataset.lead);
      if (y > top && y + h > limit && !leadOnly) {
        inColumn = [];
        y = top;
        col += 1;
        if (col >= geom.cols) { col = 0; at += 1; }
      }
      el.style.left = `${at * pageW + geom.side + col * (geom.colW + geom.gap)}px`;
      el.style.top = `${y}px`;
      inColumn.push(el);
      y += h + (el.dataset.gap ? Number(el.dataset.gap) : gapY);
    });
    const count = at + 1;
    box.style.width = `${count * pageW}px`;
    // One snap point per page (kept out of React so they exist the moment the pages do).
    const marks = snaps.current;
    while (marks.children.length > count) marks.lastChild.remove();
    while (marks.children.length < count) marks.appendChild(Object.assign(document.createElement("span"), { className: "ios-snap" }));
    [...marks.children].forEach((mark, index) => { mark.style.left = `${index * pageW}px`; mark.style.width = `${pageW}px`; });
    setPageCount(count);
    return count;
  }, [geom, phone]);

  const goTo = useCallback((index, smooth = true) => {
    const scroller = pager.current;
    if (!scroller) return;
    scroller.scrollTo({ left: index * scroller.clientWidth, behavior: smooth && !reducedMotion() ? "smooth" : "auto" });
  }, []);

  // Lay out now and whenever a block changes size (fonts arriving, widgets updating); keep the
  // visitor on their page across re-layouts and visits.
  useLayoutEffect(() => {
    const scroller = pager.current;
    let saved = 0;
    try { saved = Number(sessionStorage.getItem(PAGE_KEY)) || 0; } catch { /* storage unavailable */ }
    const keep = scroller.scrollLeft > 0 ? Math.round(scroller.scrollLeft / scroller.clientWidth) : saved;
    const count = layout();
    const index = Math.min(keep, count - 1);
    scroller.scrollLeft = index * scroller.clientWidth;
    setPage(index);
    let frame = 0;
    const again = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const current = Math.round(scroller.scrollLeft / scroller.clientWidth);
        const total = layout();
        scroller.scrollLeft = Math.min(current, total - 1) * scroller.clientWidth;
      });
    };
    // Blocks change size as fonts and images arrive; the screen changes height as a phone
    // browser shows or hides its toolbars. Either way, lay the pages out again.
    const blocks = new ResizeObserver(again);
    track.current.querySelectorAll(":scope > .ios-block").forEach((el) => blocks.observe(el));
    blocks.observe(scroller);
    window.addEventListener("resize", again);
    window.visualViewport?.addEventListener("resize", again);
    document.fonts?.ready.then(again);
    return () => {
      cancelAnimationFrame(frame);
      blocks.disconnect();
      window.removeEventListener("resize", again);
      window.visualViewport?.removeEventListener("resize", again);
    };
  }, [layout]);

  // Columns change with the screen (rotating an iPad, resizing a window).
  useEffect(() => {
    const onResize = () => setGeom((current) => {
      const next = pageGeometry(device);
      return sameGeometry(current, next) ? current : next;
    });
    const observer = new ResizeObserver(onResize);
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [device]);

  // Which page is showing, for the dots; remembered for this visit.
  useEffect(() => {
    const scroller = pager.current;
    let timer = 0;
    const onScroll = () => {
      const index = Math.round(scroller.scrollLeft / scroller.clientWidth);
      setPage(index);
      if (index > 0) {
        setSwiped(true);
        try { localStorage.setItem(SWIPED_KEY, "1"); } catch { /* storage unavailable */ }
      }
      clearTimeout(timer);
      timer = setTimeout(() => { try { sessionStorage.setItem(PAGE_KEY, String(index)); } catch { /* storage unavailable */ } }, 120);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(timer); scroller.removeEventListener("scroll", onScroll); };
  }, []);

  // Touch swipes are native scrolling. A mouse or trackpad gets the same: drag a page across,
  // or turn the wheel, and it moves one page.
  useEffect(() => {
    const scroller = pager.current;
    let drag = null;
    let wheelLock = 0;
    const current = () => Math.round(scroller.scrollLeft / scroller.clientWidth);
    const onDown = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { x: event.clientX, left: scroller.scrollLeft, time: performance.now(), moved: false, id: event.pointerId };
    };
    const onMove = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; scroller.classList.add("is-dragging"); scroller.setPointerCapture(drag.id); }
      scroller.scrollLeft = drag.left - dx;
    };
    const onUp = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { moved, x, left, time } = drag;
      drag = null;
      if (!moved) return;
      const dx = event.clientX - x;
      const fast = Math.abs(dx) / Math.max(1, performance.now() - time) > 0.4;
      const from = Math.round(left / scroller.clientWidth);
      const to = Math.abs(dx) > scroller.clientWidth / 4 || fast ? from - Math.sign(dx) : from;
      scroller.classList.remove("is-dragging");
      goTo(clamp(0, to, track.current.children.length ? Math.round(track.current.offsetWidth / scroller.clientWidth) - 1 : 0));
      // The drag ends with a click on whatever is under the pointer: swallow it.
      const swallow = (click) => { click.preventDefault(); click.stopPropagation(); };
      scroller.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => scroller.removeEventListener("click", swallow, { capture: true }), 0);
    };
    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 8) return;
      event.preventDefault();
      const now = performance.now();
      if (now < wheelLock) return;
      wheelLock = now + 550;
      const last = Math.round(track.current.offsetWidth / scroller.clientWidth) - 1;
      goTo(clamp(0, current() + Math.sign(event.deltaY), last));
    };
    scroller.addEventListener("pointerdown", onDown);
    scroller.addEventListener("pointermove", onMove);
    scroller.addEventListener("pointerup", onUp);
    scroller.addEventListener("pointercancel", onUp);
    scroller.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      scroller.removeEventListener("pointerdown", onDown);
      scroller.removeEventListener("pointermove", onMove);
      scroller.removeEventListener("pointerup", onUp);
      scroller.removeEventListener("pointercancel", onUp);
      scroller.removeEventListener("wheel", onWheel);
    };
  }, [goTo]);

  // The first page always says there is more to the right, with a label above the dots.
  // Until someone has swiped, it also slides aside a little to give a glimpse of the next page.
  const hinting = pageCount > 1 && page === 0 && !appOpen && !behind;
  const nudging = hinting && !swiped;
  useEffect(() => {
    if (!nudging || reducedMotion()) return undefined;
    const box = track.current;
    const nudge = () => box.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-64px)", offset: 0.45 }, { transform: "translateX(0)" }],
      { duration: 1100, easing: "cubic-bezier(.3, .7, .2, 1)" },
    );
    const timers = [setTimeout(nudge, 1400), setTimeout(nudge, 5200)];
    return () => timers.forEach(clearTimeout);
  }, [nudging]);

  // Bring the page holding an icon into view at once (a case study returning to its folder).
  const reveal = useCallback((el) => {
    const block = el?.closest(".ios-block");
    const scroller = pager.current;
    if (!block || !scroller) return;
    const index = Math.floor(parseFloat(block.style.left) / scroller.clientWidth);
    scroller.scrollLeft = index * scroller.clientWidth;
    setPage(index);
  }, []);

  // Entrance, or the case study shrinking back into its icon.
  useLayoutEffect(() => {
    if (behind) return undefined;
    if (takeFinderRequest()) setWork(true);
    const returning = returnToDesk((slug) => {
      const el = root.current?.querySelector(`[data-desk-id="${slug}"] [data-zoom-source]`);
      reveal(el);
      return el ? { el, title: deskProjects.find((p) => p.id === slug)?.title } : null;
    });
    if (returning || app || reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".ios-track > .ios-block", { opacity: 0, scale: 0.86, duration: 0.55, stagger: 0.05, clearProps: "transform,opacity" })
        .from(".ios-dock", { y: 40, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0.15);
    }, root);
    return () => ctx.revert();
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (app) setWork(false); }, [app]);


  // The home screen's blocks, in reading order; layout() decides which page each lands on.
  const folderRows = [];
  for (let i = 0; i < deskIcons.length; i += geom.perRow) folderRows.push(deskIcons.slice(i, i + geom.perRow));
  const widgetRow = (ids) => (
    <div key={`w-${ids.join("-")}`} className="ios-block ios-widgets">{ids.map((id) => widget(id))}</div>
  );
  const widgetIds = phone ? [["profile", "resume", "calendar"], ["clock", "now"]] : [["profile", "resume", "clock", "calendar", "now", "photos"], []];
  const dock = [
    <HomeIcon key="work" id="work" label={t("Work")} kind="glyph glyph--work" onOpen={(el) => launchApp("work", el)}>{glyphs.work}</HomeIcon>,
    <HomeIcon key="linkedin" id="linkedin" label="LinkedIn" kind="glyph glyph--linkedin" href={linkedinHref} external>{glyphs.linkedin}</HomeIcon>,
    <HomeIcon key="mail" id="mail" label={t("Mail")} kind="glyph glyph--mail" href={emailHref}>{glyphs.mail}</HomeIcon>,
    <HomeIcon key="search" id="search" label={t("Search")} kind="glyph glyph--search" onOpen={() => { setQuery(""); setSearching(true); }}>{glyphs.search}</HomeIcon>,
  ];
  const widget = (id) => {
    const Widget = widgetComponents[id];
    return <Widget key={id} id={id} position={[0, 0]} />;
  };
  const note = (
    <div key="note" className="ios-block ios-block--note">
      <p className="desk-note ios-note">
        {t("Tap a folder to open it. Press and hold to peek inside.")}
      </p>
    </div>
  );
  // Two languages, so one tap switches: the button names the language it switches to.
  const languageButton = (
    <button type="button" className="ios-lang" onClick={() => setLanguage(lang === "zh" ? "en" : "zh")}
      lang={lang === "zh" ? "en" : "zh-CN"} aria-label={lang === "zh" ? "Switch to English" : "切换到简体中文"}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M1.8 8h12.4M8 1.8c-1.9 1.8-2.8 3.9-2.8 6.2s.9 4.4 2.8 6.2M8 1.8c1.9 1.8 2.8 3.9 2.8 6.2s-.9 4.4-2.8 6.2" /></svg>
      {lang === "zh" ? "English" : "中文"}
    </button>
  );

  return (
    <div
      ref={root}
      className={`ios ios--${device} mac--${wallpaper}${appOpen ? " has-app" : ""}${behind ? " is-behind" : ""}`}
      data-tone={tone}
      aria-hidden={behind || undefined}
    >
      <main
        ref={pager}
        className="ios-home"
        aria-labelledby="ios-home-title"
        inert={appOpen ? "" : undefined}
        style={{ "--col-w": `${geom.colW}px`, "--widget-zoom": Math.min(1.05, geom.colW / 344).toFixed(4) }}
      >
        <h1 className="sr-only" id="ios-home-title">{t("Michael Li, product designer and AI product manager. Selected work.")}</h1>
        <div ref={track} className="ios-track">
          <div ref={snaps} className="ios-snaps" aria-hidden="true" />
          {/* On iPad the language pill floats at the top right of the first page; on iPhone it
              heads the column, above the intro card. */}
          {phone
            ? <div className="ios-block ios-topbar" data-gap="10" data-lead="1">{languageButton}</div>
            : <div className="ios-topbar ios-topbar--float" style={{ left: geom.width - geom.side }}>{languageButton}</div>}
          <div className="ios-block ios-block--intro" data-gap={phone ? "12" : undefined}><IntroCard /></div>
          {/* On iPhone the work comes straight after the intro, so it is on the first page
              without a swipe; contact widgets follow. iPad has room for widgets first. */}
          {phone && <WorkWidget items={deskProjects} onOpen={open} onAll={(el) => launchApp("work", el)} />}
          {!phone && widgetRows(widgetIds[0]).map(widgetRow)}
          {folderRows.map((row) => (
            <div key={`f-${row[0].id}`} className="ios-block ios-folders" style={{ gridTemplateColumns: `repeat(${geom.perRow}, minmax(0, 1fr))` }}>
              {row.map((item) => <TouchFolder key={item.id} item={item} onOpen={open} />)}
            </div>
          ))}
          {phone && widgetRows(widgetIds[0]).map(widgetRow)}
          {widgetRows(widgetIds[1]).map(widgetRow)}
          {note}
        </div>
      </main>

      {hinting && (
        <button type="button" className="ios-swipe-hint" onClick={() => goTo(1)}>
          {t("Swipe for more")}
          <span aria-hidden="true" className="ios-swipe-arrows"><i>›</i><i>›</i></span>
        </button>
      )}
      {pageCount > 1 && (
        <nav className="ios-dots" aria-label={t("Home screen pages")} inert={appOpen ? "" : undefined}>
          {Array.from({ length: pageCount }, (_, index) => (
            <button key={index} type="button" className={index === page ? "is-on" : ""} aria-current={index === page ? "page" : undefined}
              aria-label={tf("Page {number} of {total}", { number: index + 1, total: pageCount })} onClick={() => goTo(index)} />
          ))}
        </nav>
      )}

      <nav className="ios-dock" aria-label={t("Dock")} inert={appOpen ? "" : undefined}>
        {dock}
      </nav>

      {work && (
        <WorkApp
          device={device}
          projects={deskProjects}
          onOpen={open}
          z={60}
          onClose={() => setWork(false)}
          launchFrom={launch.current?.id === "work" ? launch.current.rect : null}
          returnTo={() => iconRect("work")}
        />
      )}
      {app === "playground" && (
        <PhotosApp
          key="playground"
          device={device}
          view={photosView}
          onView={setPhotosView}
          slideshowToken={0}
          z={61}
          onClose={closeApp}
          launchFrom={launch.current?.id === "playground" ? launch.current.rect : null}
          returnTo={() => iconRect("playground")}
        />
      )}
      {app === "architecture" && (
        <ArchitectureApp
          key="architecture"
          device={device}
          project={archProject}
          onProject={setArchProject}
          z={61}
          onClose={closeApp}
          launchFrom={launch.current?.id === "architecture" ? launch.current.rect : null}
          returnTo={() => iconRect("architecture")}
        />
      )}
      {app === "about" && (
        <AboutApp
          key="about"
          device={device}
          tab={aboutTab}
          onTab={setAboutTab}
          z={61}
          onClose={closeApp}
          launchFrom={launch.current?.id === "about" ? launch.current.rect : null}
          returnTo={() => iconRect("about")}
        />
      )}

      {searching && (
        <div className="ios-spotlight">
          <div className="spotlight-scrim" onClick={() => setSearching(false)} aria-hidden="true" />
          <Spotlight items={deskIcons} query={query} onQuery={setQuery} onClose={() => setSearching(false)} onOpen={open} />
        </div>
      )}
    </div>
  );
}

// An app icon: a rounded square with its name underneath. Links stay links (Mail, LinkedIn);
// apps and case studies open from the icon so they can grow out of it.
function HomeIcon({ id, label, kind = "", image, accent, href, external, onOpen, children }) {
  const ref = useRef(null);
  const Tag = href ? "a" : "button";
  return (
    <Tag
      ref={ref}
      className="ios-icon"
      data-desk-id={id}
      href={href}
      type={href ? undefined : "button"}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={label}
      onClick={(event) => {
        if (!onOpen || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        onOpen(ref.current.querySelector("[data-zoom-source]"));
      }}
    >
      <span className={`ios-icon-art ${kind}`} data-zoom-source style={accent ? { "--icon-accent": accent } : undefined}>
        {image && <img src={image} alt="" draggable="false" />}
        {children}
      </span>
      <span className="ios-icon-label">{label}</span>
    </Tag>
  );
}

// iPhone only: the four case studies as a large 2 × 2 widget right under the intro, so the work
// is on the first page without a swipe (recruiters often open the site from the LinkedIn app).
// Each tile is the project's cover with its logo, name, and what kind of project it was.
function WorkWidget({ items, onOpen, onAll }) {
  return (
    <div className="ios-block ios-picks-block">
      <section className="widget ios-picks" aria-labelledby="ios-picks-title">
        <header className="ios-picks-head">
          <h2 id="ios-picks-title">{t("Selected work")}</h2>
          <button type="button" onClick={(event) => onAll(event.currentTarget)}>{t("All work")}<span aria-hidden="true"> ›</span></button>
        </header>
        <ul>
          {items.map((item) => (
            <li key={item.id} data-desk-id={item.id}>
              <a
                className="ios-picks-tile"
                href={item.href}
                aria-label={`${item.title}: ${item.headline}`}
                draggable="false"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey) return;
                  event.preventDefault();
                  onOpen(item, event.currentTarget.querySelector(".ios-picks-cover"));
                }}
              >
                <img className="ios-picks-cover" src={item.tile || item.preview} alt="" draggable="false" />
                {item.brand?.logo && <img className={`ios-picks-logo ios-picks-logo--${item.id}`} src={item.brand.logo} alt="" draggable="false" />}
                <span className="ios-picks-label">
                  <b>{item.title}</b>
                  <small>{item.meta}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// A desktop folder (or the about-me polaroid) on the touch home screen. Tap opens it;
// press and hold fans its sheets out, the touch version of hovering to peek on the Mac.
function TouchFolder({ item, onOpen }) {
  const ref = useRef(null);
  const hold = useRef({ timer: 0, held: false });
  const [peeking, setPeeking] = useState(false);
  const release = () => {
    clearTimeout(hold.current.timer);
    if (hold.current.held) setPeeking(false);
  };
  useEffect(() => () => clearTimeout(hold.current.timer), []);
  return (
    <a
      ref={ref}
      className={`ios-folder ios-folder--${item.kind}${peeking ? " is-peeking" : ""}`}
      href={item.href}
      data-desk-id={item.id}
      aria-label={item.headline ? `${item.title}: ${item.headline}` : item.title}
      draggable="false"
      onPointerDown={(event) => {
        hold.current.start = [event.clientX, event.clientY];
        hold.current.held = false;
        clearTimeout(hold.current.timer);
        hold.current.timer = setTimeout(() => { hold.current.held = true; setPeeking(true); }, 380);
      }}
      onPointerMove={(event) => {
        // Moving is a swipe between pages, not a press and hold.
        const start = hold.current.start;
        if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 8) clearTimeout(hold.current.timer);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        // A long press was a peek, not an open.
        if (hold.current.held) { hold.current.held = false; return; }
        onOpen(item, ref.current.querySelector("[data-zoom-source]"));
      }}
    >
      {item.kind === "photo" ? <PhotoArt item={item} /> : item.kind === "app" ? <AppArt item={item} /> : <FolderArt item={item} />}
      <span className="ios-folder-label">{item.title}</span>
      {item.kind === "project" && <span className="ios-folder-meta">{item.meta}</span>}
    </a>
  );
}
