import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { caseStudies } from "../data/siteContent.js";
import { contactEmail, emailHref, linkedinHref } from "../data/navigation.js";
import { defaultLayout, desktopExtras, desktopProjects, fitLayout, fromAnchored, isWidget, snapWidget, toAnchored, wallpapers, widgets, WINDOW_IDS } from "../data/desktop.js";
import { casePath, parseRoute } from "../utils/router.js";
import { openFromDesk, returnToDesk, takeFinderRequest, visitedProjects } from "../utils/deskTransition.js";
import { canDragOnDesk, useFreeDrag } from "../hooks/useFreeDrag.js";
import DesktopIcon from "./desktop/DesktopIcon.jsx";
import QuickLook from "./desktop/QuickLook.jsx";
import Spotlight, { searchDesk } from "./desktop/Spotlight.jsx";
import MenuBar from "./desktop/MenuBar.jsx";
import Dock from "./desktop/Dock.jsx";
import FinderWindow from "./desktop/FinderWindow.jsx";
import ContextMenu from "./desktop/ContextMenu.jsx";
import { widgetComponents } from "./desktop/Widgets.jsx";
import PhotosApp, { photoViews } from "./desktop/PhotosApp.jsx";
import AboutApp, { aboutTabs, useAboutTab } from "./desktop/AboutApp.jsx";
import ArchitectureApp from "./desktop/ArchitectureApp.jsx";
import { architectureProjects } from "../data/architecture.js";
import IntroCollage from "./desktop/IntroCollage.jsx";
import { t } from "../i18n/index.js";

// v4: the Playground widget became the large light-table widget, so older layouts start fresh.
const LAYOUT_KEY = "desk-layout-v4";
const WALLPAPER_KEY = "desk-wallpaper";
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } },
};

const icons = [
  ...caseStudies.map((project) => {
    const desk = desktopProjects[project.slug];
    return {
      id: project.slug,
      kind: "project",
      title: desk.label,
      meta: desk.typeShort,
      href: casePath(project.slug),
      symbol: project.brand?.symbol,
      brand: project.brand,
      headline: project.headline,
      metrics: project.metrics,
      role: project.role,
      tags: project.tags,
      cover: project.cover,
      preview: desk.preview,
      tile: desk.tile,
      sheets: desk.sheets,
    };
  }),
  ...desktopExtras,
];
const iconIds = icons.map((icon) => icon.id);
const projects = icons.filter((icon) => icon.kind === "project");
// Shared with the iPhone and iPad home screen (TouchHome).
export { icons as deskIcons, projects as deskProjects };
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// The layout for a desk of this size. Untouched desks use the default arrangement for this
// size; arrangements someone made start from where they left things (stored per edge), and
// either way the result is fitted so a resize never leaves widgets or folders stacked.
function fittedLayout(width, height) {
  const defaults = defaultLayout(width, height, iconIds);
  const saved = store.get(LAYOUT_KEY);
  return fitLayout(saved ? { ...defaults, ...fromAnchored(saved, width, height) } : defaults, width, height, iconIds);
}
const APP_IDS = ["playground", "architecture", "about"];
const windowKey = (id) => (id === "finder" ? "finder" : `${id}-window`);
const OPEN_WINDOWS_KEY = "desk-open-windows";
function readOpenWindows() {
  try {
    const order = JSON.parse(sessionStorage.getItem(OPEN_WINDOWS_KEY));
    return { order: Array.isArray(order) ? order.filter((id) => id === "finder" || APP_IDS.includes(id)) : [] };
  } catch { return { order: [] }; }
}

export default function Home({ app = null, behind = false }) {
  const root = useRef(null);
  const desk = useRef(null);
  const trash = useRef(null);
  const peekTimer = useRef(null);
  const zCounter = useRef(40);
  const [restored] = useState(readOpenWindows);
  const marqueeStart = useRef(null);
  const notifyTimer = useRef(null);

  const [layout, setLayout] = useState(null);
  const [collageReset, setCollageReset] = useState(0);
  const [ghost, setGhost] = useState(null);
  const [photosView, setPhotosView] = useState("grid");
  const [aboutTab, setAboutTab] = useAboutTab();
  const [slideshowToken, setSlideshowToken] = useState(0);
  const launch = useRef(null);
  const [z, setZ] = useState(() => Object.fromEntries(restored.order.map((id, index) => [windowKey(id), 11 + index])));
  const [wallpaper, setWallpaper] = useState(() => (wallpapers.some((w) => w.id === store.get(WALLPAPER_KEY)) ? store.get(WALLPAPER_KEY) : wallpapers[0].id));
  // Open windows, restored when coming back from a case study. Finder, Photos and About
  // can all be open at once; `focus` is the frontmost one and names the app menu.
  const [finder, setFinder] = useState(() => restored.order.includes("finder") || null);
  const [openApps, setOpenApps] = useState(() => {
    const apps = restored.order.filter((id) => APP_IDS.includes(id));
    return app && !apps.includes(app) ? [...apps, app] : apps;
  });
  const [focus, setFocus] = useState(app);
  const [peek, setPeek] = useState(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [marquee, setMarquee] = useState(null);
  const [notice, setNotice] = useState(null);
  const [visited] = useState(visitedProjects);

  const tone = wallpapers.find((w) => w.id === wallpaper)?.tone || "light";
  const hits = useMemo(() => (query.trim() ? new Set(searchDesk(icons, query).map((item) => item.id)) : null), [query]);

  const deskSize = () => {
    const rect = desk.current.getBoundingClientRect();
    return [rect.width, rect.height];
  };

  // Measure before paint so stored or default positions are in place on first frame.
  useLayoutEffect(() => {
    const defaults = defaultLayout(...deskSize(), iconIds);
    setLayout({ ...fittedLayout(...deskSize()), finder: defaults.finder, "playground-window": defaults["playground-window"], "about-window": defaults["about-window"], "architecture-window": defaults["architecture-window"] });
  }, []);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  // On resize, keep folders the same distance from the right edge and widgets from the left.
  const sizeRef = useRef(null);
  useEffect(() => {
    if (!layout) return undefined;
    sizeRef.current = sizeRef.current || deskSize();
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const [prevW, prevH] = sizeRef.current;
        const [w, h] = deskSize();
        if (!w || (w === prevW && h === prevH)) return;
        sizeRef.current = [w, h];
        setLayout((current) => {
          const windows = Object.fromEntries([...WINDOW_IDS].filter((id) => current[id]).map((id) => [id, current[id]]));
          return { ...current, ...fittedLayout(w, h), ...windows };
        });
      });
    };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(frame); };
  }, [layout === null]);

  const saveLayout = useCallback((next) => {
    store.set(LAYOUT_KEY, toAnchored(next, ...deskSize()));
  }, []);

  const notify = useCallback((title, body) => {
    clearTimeout(notifyTimer.current);
    setNotice({ title, body, key: Date.now() });
    notifyTimer.current = setTimeout(() => setNotice(null), 4200);
  }, []);
  useEffect(() => () => { clearTimeout(notifyTimer.current); clearTimeout(peekTimer.current); }, []);

  const lift = useCallback((id) => {
    setZ((current) => ({ ...current, [id]: ++zCounter.current }));
    // Windows take focus; anything else on the desk hands it back to the desktop.
    setFocus(id === "finder" ? "finder" : APP_IDS.find((appId) => windowKey(appId) === id) || null);
  }, []);
  const move = useCallback((id, position) => {
    // Widgets show the grid slot they will land in while they are dragged.
    if (isWidget(id)) setGhost(snapWidget({ ...layoutRef.current, [id]: position }, id, ...deskSize()).box);
    setLayout((current) => ({ ...current, [id]: position }));
  }, []);
  const settle = useCallback((id, pointer) => {
    const bin = trash.current?.getBoundingClientRect();
    const overTrash = bin && pointer.x >= bin.left && pointer.x <= bin.right && pointer.y >= bin.top - 12 && pointer.y <= bin.bottom;
    let next = { ...layoutRef.current };
    if (overTrash) next[id] = defaultLayout(...deskSize(), iconIds)[id];
    if (isWidget(id)) next[id] = snapWidget(next, id, ...deskSize()).position;
    setGhost(null);
    setLayout(next);
    saveLayout(next);
    if (overTrash) notify(t("Nice try"), t("That one stays on the desk. Everything here made the cut."));
  }, [notify, saveLayout]);

  const arrange = (only) => {
    const next = { ...layout, ...defaultLayout(...deskSize(), iconIds, { only, tidy: only === "icons" }) };
    setLayout(next);
    saveLayout(next);
  };
  const resetDesktop = () => {
    const next = defaultLayout(...deskSize(), iconIds);
    setLayout(next);
    // Untouched again: the default arrangement is recomputed for every desk size.
    try { localStorage.removeItem(LAYOUT_KEY); } catch { /* storage unavailable */ }
    setCollageReset((value) => value + 1);
    setZ({});
    chooseWallpaper(wallpapers[0].id);
  };
  const chooseWallpaper = (id) => {
    setWallpaper(id);
    store.set(WALLPAPER_KEY, id);
  };

  const showPeek = useCallback((item, el) => {
    clearTimeout(peekTimer.current);
    peekTimer.current = setTimeout(() => setPeek({ item, el }), 380);
  }, []);
  const hidePeek = useCallback(() => {
    clearTimeout(peekTimer.current);
    setPeek(null);
  }, []);

  // Playground and About are app windows: remember what launched them so they can grow out of it.
  const openAppsRef = useRef(openApps);
  openAppsRef.current = openApps;
  const zRef = useRef(z);
  zRef.current = z;
  const launchApp = useCallback((id, fromEl) => {
    if (!openAppsRef.current.includes(id)) launch.current = { id, rect: fromEl?.getBoundingClientRect() || null };
    if (window.location.hash === `#/${id}`) lift(windowKey(id));
    else window.location.hash = `#/${id}`;
  }, [lift]);
  // Closing a window hands focus (and the address) to the next window down, or the desktop.
  const closeApp = useCallback((id) => {
    const rest = openAppsRef.current.filter((appId) => appId !== id);
    setOpenApps(rest);
    const front = [...rest].sort((a, b) => (zRef.current[windowKey(b)] || 0) - (zRef.current[windowKey(a)] || 0))[0];
    setFocus(front || null);
    window.location.replace(front ? `#/${front}` : "#/home");
  }, []);
  // The address names the window in front: opening one adds it to the desk and brings it forward.
  const previousApp = useRef(app);
  useEffect(() => {
    const before = previousApp.current;
    previousApp.current = app;
    if (!app) {
      // Back to #/home through history (not by closing a window): put the apps away.
      if (before && openAppsRef.current.length) setOpenApps([]);
      return undefined;
    }
    setOpenApps((current) => (current.includes(app) ? current : [...current, app]));
    lift(windowKey(app));
    hidePeek();
    const timer = setTimeout(() => { launch.current = null; }, 0);
    return () => clearTimeout(timer);
  }, [app, lift, hidePeek]);
  // Focusing a window updates the address without adding a history entry.
  useEffect(() => {
    // Same app already in the address (#/about/experience names About too): leave it.
    if (APP_IDS.includes(focus) && parseRoute().page !== focus) window.location.replace(`#/${focus}`);
  }, [focus]);
  // Remember what is open, back to front, for the trip to a case study and back.
  useEffect(() => {
    const order = [...(finder ? ["finder"] : []), ...openApps].sort((a, b) => (z[windowKey(a)] || 0) - (z[windowKey(b)] || 0));
    try { sessionStorage.setItem(OPEN_WINDOWS_KEY, JSON.stringify(order)); } catch { /* storage unavailable */ }
  }, [finder, openApps, z]);

  const open = useCallback((item, fromEl) => {
    hidePeek();
    setSearching(false);
    if (item.kind !== "project") {
      launchApp(item.id, fromEl || root.current.querySelector(`[data-desk-id="${item.id}"]`));
      return;
    }
    const source = fromEl || root.current.querySelector(`[data-desk-id="${item.id}"] [data-zoom-source]`);
    openFromDesk({ slug: item.id, href: item.href, fromEl: source });
  }, [hidePeek, launchApp]);

  const openFinder = useCallback(() => {
    setFinder(true);
    lift("finder");
  }, []);

  const toggleSearch = useCallback(() => {
    hidePeek();
    setQuery("");
    setSearching((value) => !value);
  }, [hidePeek]);
  const closeSearch = useCallback(() => { setSearching(false); setQuery(""); }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && APP_IDS.includes(focus) && !event.defaultPrevented && document.activeElement === document.body) closeApp(focus);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSearch, focus, closeApp]);

  // Entrance, or the shrink-back when arriving from a case study.
  useLayoutEffect(() => {
    if (!layout) return undefined;
    if (takeFinderRequest()) openFinder();
    const returning = returnToDesk((slug) => {
      const el = root.current?.querySelector(`[data-desk-id="${slug}"] [data-zoom-source]`);
      const item = icons.find((entry) => entry.id === slug);
      const project = item || architectureProjects.find((entry) => entry.slug === slug);
      return el && el.getClientRects().length && project ? { el, title: project.title } : null;
    });
    if (returning || reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".menubar", { yPercent: -100, duration: 0.5 })
        .from(".dock", { y: 90, duration: 0.7, ease: "back.out(1.4)" }, 0.1)
        .from(".widget, .desk-icon, .collage-piece", { opacity: 0, scale: 0.92, duration: 0.6, stagger: { amount: 0.5, from: "start" }, clearProps: "transform,opacity" }, 0.2);
    }, root);
    return () => ctx.revert();
    // Runs once, when the layout first exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout === null]);

  // Marquee selection on the empty desktop, as in Finder.
  const isEmptyDesk = (target) => !target.closest("[data-desk-item]");
  const onDeskPointerDown = (event) => {
    if (event.button !== 0 || !isEmptyDesk(event.target)) return;
    setSelected(new Set());
    setFocus(null);
    if (!canDragOnDesk()) return;
    const rect = desk.current.getBoundingClientRect();
    marqueeStart.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, rect };
    desk.current.setPointerCapture(event.pointerId);
  };
  const onDeskPointerMove = (event) => {
    const start = marqueeStart.current;
    if (!start) return;
    const x = event.clientX - start.rect.left;
    const y = event.clientY - start.rect.top;
    const box = { left: Math.min(x, start.x), top: Math.min(y, start.y), width: Math.abs(x - start.x), height: Math.abs(y - start.y) };
    setMarquee(box);
    const picked = new Set();
    root.current.querySelectorAll(".desk-icon").forEach((el) => {
      const r = el.getBoundingClientRect();
      const left = r.left - start.rect.left;
      const top = r.top - start.rect.top;
      if (left < box.left + box.width && left + r.width > box.left && top < box.top + box.height && top + r.height > box.top) picked.add(el.dataset.deskId);
    });
    setSelected(picked);
  };
  const onDeskPointerUp = () => {
    marqueeStart.current = null;
    setMarquee(null);
  };
  const onContextMenu = (event) => {
    if (!isEmptyDesk(event.target) || !canDragOnDesk()) return;
    event.preventDefault();
    hidePeek();
    setMenu({ x: event.clientX, y: event.clientY });
  };

  const wallpaperItems = wallpapers.map((w) => ({ label: w.name, checked: w.id === wallpaper, onSelect: () => chooseWallpaper(w.id) }));
  const menus = [
    { id: "mark", mark: true, items: [
      { label: t("About Michael Li"), href: "#/about" },
      { label: t("Email me"), href: emailHref },
      { label: "LinkedIn", href: linkedinHref, external: true },
      "separator",
      { label: t("Reset desktop"), onSelect: resetDesktop },
    ] },
    focus === "playground" ? { id: "app", label: t("Photos"), bold: true, items: [
      { label: t("About Playground"), onSelect: () => notify(t("Playground"), t("Architecture, photography, and visual studies. Switch views in the toolbar, and drag prints around on the light table.")) },
      { label: t("Start slideshow"), onSelect: () => setSlideshowToken((value) => value + 1) },
      "separator",
      { label: t("Close window"), shortcut: "esc", onSelect: () => closeApp("playground") },
    ] } : focus === "architecture" ? { id: "app", label: t("Architecture Projects"), bold: true, items: [
      ...architectureProjects.map((entry) => ({ label: entry.title, onSelect: () => openFromDesk({ slug: entry.slug, href: casePath(entry.slug), fromEl: root.current?.querySelector(`[data-desk-id="${entry.slug}"] [data-zoom-source]`) }) })),
      "separator",
      { label: t("Close window"), shortcut: "esc", onSelect: () => closeApp("architecture") },
    ] } : focus === "about" ? { id: "app", label: t("About Michael"), bold: true, items: [
      ...aboutTabs.map((entry) => ({ label: entry.label, checked: aboutTab === entry.id, onSelect: () => setAboutTab(entry.id) })),
      "separator",
      { label: t("Close window"), shortcut: "esc", onSelect: () => closeApp("about") },
    ] } : focus === "finder" ? { id: "app", label: t("Finder"), bold: true, items: [
      { label: t("About this desktop"), onSelect: () => notify(t("My desktop"), t("Hover a folder to peek inside, click to open it. Drag anything anywhere, and right-click the desktop for more.")) },
      "separator",
      { label: t("Close window"), onSelect: () => { setFinder(false); setFocus(null); } },
    ] } : { id: "app", label: "Michael Li", bold: true, items: [
      { label: t("About this desktop"), onSelect: () => notify(t("My desktop"), t("Hover a folder to peek inside, click to open it. Drag anything anywhere, and right-click the desktop for more.")) },
      { label: t("Show work in Finder"), onSelect: openFinder },
      "separator",
      { label: t("Contact…"), href: emailHref },
    ] },
    { id: "work", label: t("Work"), items: [
      ...projects.map((p) => ({ label: p.title, href: p.href, onSelect: () => open(p) })),
      "separator",
      { label: t("Show all in Finder"), onSelect: openFinder },
    ] },
    { id: "view", label: t("View"), items: [
      ...(focus === "playground" ? [...photoViews.map((entry) => ({ label: entry.label, checked: photosView === entry.id, onSelect: () => setPhotosView(entry.id) })), "separator"] : []),
      { label: t("Clean up icons"), onSelect: () => arrange("icons") },
      { label: t("Tidy widgets"), onSelect: () => arrange("widgets") },
      { label: t("Show as list"), onSelect: openFinder },
      "separator",
      ...wallpaperItems,
    ] },
    { id: "go", label: t("Go"), items: [
      { label: t("Playground"), href: "#/playground" },
      { label: t("Architecture Projects"), href: "#/architecture" },
      { label: t("About"), href: "#/about" },
      "separator",
      { label: t("Email"), href: emailHref },
      { label: "LinkedIn", href: linkedinHref, external: true },
    ] },
    { id: "help", label: t("Help"), items: [
      { label: t("Search work"), shortcut: "⌘K", onSelect: toggleSearch },
      { label: t("How this desktop works"), onSelect: () => notify(t("Tips"), t("Hover to peek · click to open · drag anything · right-click the desktop · ⌘K to search.")) },
    ] },
  ];

  const dockItems = [
    { id: "work", label: t("Selected work"), glyph: "work", onSelect: openFinder, running: !!finder },
    ...projects.map((p) => ({ id: p.id, kind: "project", label: p.title, image: p.brand?.logo || p.preview, href: p.href, onSelect: (el) => open(p, el), running: visited.includes(p.id) })),
    // A line closes off the work (Selected work and the case studies) from the apps after it.
    "divider",
    { id: "playground", label: t("Playground"), app: "playground", href: "#/playground", onSelect: (el) => launchApp("playground", el), running: openApps.includes("playground") },
    { id: "architecture", label: t("Architecture Projects"), app: "architecture", href: "#/architecture", onSelect: (el) => launchApp("architecture", el), running: openApps.includes("architecture") },
    { id: "about", label: t("About"), app: "about", href: "#/about", onSelect: (el) => launchApp("about", el), running: openApps.includes("about") },
    { id: "linkedin", label: "LinkedIn", glyph: "linkedin", image: "assets/michaelmli/images/logos/linkedin.svg", href: linkedinHref, external: true },
    { id: "contact", label: `${t("Email")} · ${contactEmail}`, glyph: "contact", href: emailHref },
    { id: "search", label: t("Search (⌘K)"), glyph: "search", onSelect: toggleSearch },
    "divider",
    { id: "trash", label: t("Trash"), glyph: "trash", onSelect: () => notify(t("Trash is empty"), t("Every idea on this desk made it into a case study.")) },
  ];

  const highlightFor = (id) => (hits ? (hits.has(id) ? "hit" : "dim") : null);
  const shared = { deskRef: desk, onMove: move, onEnd: settle, onLift: lift };

  return (
    <div className={`mac mac--${wallpaper}${openApps.length ? " has-app" : ""}${behind ? " is-behind" : ""}`} aria-hidden={behind || undefined} data-tone={tone} ref={root}>
      <MenuBar menus={menus} onSearch={toggleSearch} />

      <section
        className="desk"
        ref={desk}
        aria-labelledby="home-title"
        onPointerDown={onDeskPointerDown}
        onPointerMove={onDeskPointerMove}
        onPointerUp={onDeskPointerUp}
        onPointerCancel={onDeskPointerUp}
        onContextMenu={onContextMenu}
      >
        <h1 className="sr-only" id="home-title">{t("Michael Li, product designer and AI product manager. Selected work.")}</h1>

        {layout && (
          <>
            <IntroCollage deskRef={desk} layout={layout} iconIds={iconIds} resetToken={collageReset} />

            <div className="desk-widgets">
              {ghost && <span className="widget-ghost" style={ghost} aria-hidden="true" />}
              {widgets.map(({ id }) => {
                const Widget = widgetComponents[id];
                return <Widget key={id} id={id} position={layout[id]} z={z[id]} {...shared} />;
              })}
            </div>

            <div className="desk-icons" role="list" aria-label={t("Selected work and pages")}>
              {icons.map((item) => (
                <DesktopIcon
                  key={item.id}
                  item={item}
                  position={layout[item.id]}
                  z={z[item.id]}
                  selected={selected.has(item.id)}
                  highlight={highlightFor(item.id)}
                  {...shared}
                  onOpen={open}
                  onPeek={showPeek}
                  onUnpeek={hidePeek}
                />
              ))}
            </div>

            {finder && (
              <FinderWindow
                projects={projects}
                position={layout.finder}
                z={z.finder}
                deskRef={desk}
                onMove={move}
                onLift={lift}
                onOpen={open}
                onClose={() => { setFinder(false); setFocus((current) => (current === "finder" ? null : current)); }}
              />
            )}

            {openApps.includes("playground") && (
              <PhotosApp
                view={photosView}
                onView={setPhotosView}
                slideshowToken={slideshowToken}
                position={layout["playground-window"]}
                z={z["playground-window"]}
                deskRef={desk}
                onMove={move}
                onLift={lift}
                onClose={() => closeApp("playground")}
                launchFrom={launch.current?.id === "playground" ? launch.current.rect : null}
              />
            )}
            {openApps.includes("architecture") && (
              <ArchitectureApp
                position={layout["architecture-window"]}
                z={z["architecture-window"]}
                deskRef={desk}
                onMove={move}
                onLift={lift}
                onClose={() => closeApp("architecture")}
                launchFrom={launch.current?.id === "architecture" ? launch.current.rect : null}
              />
            )}
            {openApps.includes("about") && (
              <AboutApp
                tab={aboutTab}
                onTab={setAboutTab}
                position={layout["about-window"]}
                z={z["about-window"]}
                deskRef={desk}
                onMove={move}
                onLift={lift}
                onClose={() => closeApp("about")}
                launchFrom={launch.current?.id === "about" ? launch.current.rect : null}
              />
            )}
          </>
        )}

        {marquee && <span className="desk-marquee" style={marquee} aria-hidden="true" />}
      </section>

      <Dock items={dockItems} ref={trash} />

      {searching && (
        <>
          <div className="spotlight-scrim" onClick={closeSearch} aria-hidden="true" />
          <Spotlight items={icons} query={query} onQuery={setQuery} onClose={closeSearch} onOpen={open} />
        </>
      )}
      <QuickLook peek={searching || menu ? null : peek} />
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            { label: t("Clean up icons"), onSelect: () => arrange("icons") },
            { label: t("Tidy widgets"), onSelect: () => arrange("widgets") },
            { label: t("Show work in Finder"), onSelect: openFinder },
            "separator",
            ...wallpaperItems,
            "separator",
            { label: t("Reset desktop"), onSelect: resetDesktop },
          ]}
        />
      )}
      {notice && (
        <div className="mac-notice" role="status" key={notice.key}>
          <span className="mac-notice-mark" aria-hidden="true">ML</span>
          <span><b>{notice.title}</b><small>{notice.body}</small></span>
        </div>
      )}
    </div>
  );
}

// A sticky note that covers the "intentionally misaligned" line until someone drags it away.
