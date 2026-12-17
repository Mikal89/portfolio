import gsap from "gsap";
import { deviceNow } from "../hooks/useDevice.js";
import { t } from "../i18n/index.js";

// Folder ⇄ case study transitions. A case study is a document window framed by the wallpaper
// (see CaseDesk). Opening grows that real window out of the folder (CaseDesk does it, see
// pendingOpening). Closing draws the window as an overlay on <body>, outside React, so it
// survives the route change, and scales it back down into the folder.
const LAST_OPENED = "desk-last-opened";
const RETURN_FROM = "desk-return-from";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mirrors CaseDesk: below the 30px menu bar, scaled to 94% while framed.
const MENU_BAR = 30;
const FRAME_SCALE = 0.94;

// crumb: the folder the window closes into (Work, or Architecture).
function overlay({ title, rect, scale = 1, crumb = t("Work") }) {
  const el = document.createElement("div");
  // iPhone and iPad: an app screen with a Home back button instead of a macOS window.
  el.className = `desk-zoom desk-zoom--window${deviceNow() === "desktop" ? "" : " desk-zoom--touch"}`;
  el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--zoom-scale", scale);
  const bar = document.createElement("div");
  bar.className = "desk-zoom-bar";
  const lights = document.createElement("span");
  lights.className = "desk-zoom-lights";
  lights.append(...["close", "min", "zoom"].map((kind) => Object.assign(document.createElement("i"), { className: `is-${kind}` })));
  const crumbs = document.createElement("span");
  crumbs.className = "desk-zoom-crumbs";
  crumbs.append(deviceNow() === "desktop" ? `${t("Desktop")}  ›  ${crumb}  ›  ` : `‹ ${t("Home")}     `, Object.assign(document.createElement("b"), { textContent: title || "" }));
  bar.append(lights, crumbs);
  el.append(bar);
  Object.assign(el.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: `${rect.radius ?? 8}px` });
  document.body.appendChild(el);
  return el;
}

const VISITED = "desk-visited";
export function visitedProjects() {
  try { return JSON.parse(sessionStorage.getItem(VISITED)) || []; } catch { return []; }
}

// Opening: the route switches at once and CaseDesk grows its real window out of the folder,
// the same motion as the Photos and About windows, while App keeps the desktop mounted
// behind it until the window lands.
let opening = null;
export function openFromDesk({ slug, href, fromEl }) {
  try {
    sessionStorage.setItem(LAST_OPENED, slug);
    sessionStorage.setItem(VISITED, JSON.stringify([...new Set([...visitedProjects(), slug])]));
  } catch { /* storage unavailable */ }
  opening = reducedMotion() || !fromEl ? null : { slug, rect: fromEl.getBoundingClientRect(), at: performance.now() };
  window.location.hash = href;
}
export function pendingOpening(slug) {
  return opening && opening.slug === slug && performance.now() - opening.at < 2000 ? opening : null;
}
export function finishOpening() { opening = null; }

// From a case study back to the desktop: the cover shrinks into its folder, like closing a window.
// With finder: true the desktop opens its Finder window on arrival.
const OPEN_FINDER = "desk-open-finder";
// fromRect is the visible part of the case window, so the window shrinks from where it is.
// hash: where to land (#/home, or #/architecture for an architecture project).
export function leaveToDesk(slug, { finder = false, fromRect = null, title = "", hash = "#/home", crumb } = {}) {
  try {
    if (slug) sessionStorage.setItem(LAST_OPENED, slug);
    sessionStorage.setItem(RETURN_FROM, JSON.stringify(fromRect ? { ...fromRect, title, crumb } : { title, crumb }));
    if (finder) sessionStorage.setItem(OPEN_FINDER, "1");
  } catch { /* storage unavailable */ }
  window.location.hash = hash;
}
export function takeFinderRequest() {
  try {
    const wanted = sessionStorage.getItem(OPEN_FINDER) === "1";
    sessionStorage.removeItem(OPEN_FINDER);
    return wanted;
  } catch { return false; }
}

// When the desktop mounts right after a case study, shrink the cover back into its folder.
// Returns true when that animation runs, so the caller can skip its own entrance.
let lastReturnAt = -Infinity;
export function returnToDesk(findTarget) {
  // StrictMode runs mount effects twice in development; the second run must not replay.
  if (performance.now() - lastReturnAt < 600) return true;
  let slug = null;
  try {
    slug = sessionStorage.getItem(LAST_OPENED);
    sessionStorage.removeItem(LAST_OPENED);
  } catch { /* storage unavailable */ }
  if (!slug || reducedMotion()) return false;

  let from = null;
  try {
    from = JSON.parse(sessionStorage.getItem(RETURN_FROM));
    sessionStorage.removeItem(RETURN_FROM);
  } catch { /* storage unavailable */ }
  const target = findTarget(slug);
  if (!target) return false;
  lastReturnAt = performance.now();
  const { el: icon, title } = target;
  const rect = icon.getBoundingClientRect();
  // Browser Back has no recorded rect: the window was full width under the menu bar.
  const top = deviceNow() === "desktop" ? MENU_BAR : 0;
  const start = from?.width ? from : { left: 0, top, width: window.innerWidth, height: window.innerHeight - top, radius: 0 };
  const el = overlay({ title: from?.title || title, rect: start, scale: start.width < window.innerWidth ? FRAME_SCALE : 1, crumb: from?.crumb || undefined });
  // The opening motion played backwards: the window scales down into the folder as it fades.
  gsap.to(el, {
    x: rect.left + rect.width / 2 - (start.left + start.width / 2),
    y: rect.top + rect.height / 2 - (start.top + start.height / 2),
    scale: Math.max(0.08, rect.width / start.width),
    opacity: 0,
    duration: 0.45,
    ease: "power3.in",
    onComplete: () => el.remove(),
  });
  return true;
}
