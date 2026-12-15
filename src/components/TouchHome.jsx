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

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const storedWallpaper = () => {
  try {
    const id = JSON.parse(localStorage.getItem("desk-wallpaper"));
    return wallpapers.some((w) => w.id === id) ? id : wallpapers[0].id;
  } catch { return wallpapers[0].id; }
};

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

  // Entrance, or the case study shrinking back into its icon.
  useLayoutEffect(() => {
    if (behind) return undefined;
    if (takeFinderRequest()) setWork(true);
    const returning = returnToDesk((slug) => {
      const el = root.current?.querySelector(`[data-desk-id="${slug}"] [data-zoom-source]`);
      return el ? { el, title: deskProjects.find((p) => p.id === slug)?.title } : null;
    });
    if (returning || app || reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".ios-home > *", { opacity: 0, scale: 0.86, duration: 0.55, stagger: 0.05, clearProps: "transform,opacity" })
        .from(".ios-dock", { y: 40, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0.15);
    }, root);
    return () => ctx.revert();
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (app) setWork(false); }, [app]);

  // Widgets keep their desktop proportions and scale as a whole to the column they sit in
  // (a small widget is 164px, a medium one 344px, the width of two smalls and the gap).
  useLayoutEffect(() => {
    const column = root.current?.querySelector(".ios-widgets");
    if (!column) return undefined;
    const fit = () => root.current?.style.setProperty("--widget-zoom", (column.clientWidth / 344).toFixed(4));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(column);
    return () => observer.disconnect();
  }, []);

  const folders = deskIcons.map((item) => <TouchFolder key={item.id} item={item} onOpen={open} />);
  const dock = [
    <HomeIcon key="work" id="work" label="Work" kind="glyph glyph--work" onOpen={(el) => launchApp("work", el)}>{glyphs.work}</HomeIcon>,
    <HomeIcon key="linkedin" id="linkedin" label="LinkedIn" kind="glyph glyph--linkedin" href={linkedinHref} external>{glyphs.linkedin}</HomeIcon>,
    <HomeIcon key="mail" id="mail" label="Mail" kind="glyph glyph--mail" href={emailHref}>{glyphs.mail}</HomeIcon>,
    <HomeIcon key="search" id="search" label="Search" kind="glyph glyph--search" onOpen={() => { setQuery(""); setSearching(true); }}>{glyphs.search}</HomeIcon>,
  ];
  const widget = (id) => {
    const Widget = widgetComponents[id];
    return <Widget key={id} id={id} position={[0, 0]} />;
  };
  const note = (
    <p className="desk-note ios-note">
      Tap a folder to open it. Press and hold to peek inside.
    </p>
  );

  return (
    <div
      ref={root}
      className={`ios ios--${device} mac--${wallpaper}${appOpen ? " has-app" : ""}${behind ? " is-behind" : ""}`}
      data-tone={tone}
      aria-hidden={behind || undefined}
    >
      <main className="ios-home" aria-labelledby="ios-home-title" inert={appOpen ? "" : undefined}>
        <h1 className="sr-only" id="ios-home-title">Michael Li, product designer and AI product manager. Selected work.</h1>
        {phone && <IntroCard />}
        <div className="ios-widgets">
          {!phone && <IntroCard />}
          {(phone ? ["profile", "resume", "calendar"] : ["profile", "resume", "clock", "calendar", "now", "photos"]).map(widget)}
        </div>
        <div className="ios-folders">{folders}</div>
        {phone && <div className="ios-widgets">{["clock", "now"].map(widget)}</div>}
        {note}
      </main>

      <nav className="ios-dock" aria-label="Dock" inert={appOpen ? "" : undefined}>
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
      onPointerDown={() => {
        hold.current.held = false;
        clearTimeout(hold.current.timer);
        hold.current.timer = setTimeout(() => { hold.current.held = true; setPeeking(true); }, 380);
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
