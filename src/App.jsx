import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Home from "./components/Home.jsx";
import TouchHome from "./components/TouchHome.jsx";
import { useDevice } from "./hooks/useDevice.js";
import CaseDesk from "./components/CaseDesk.jsx";
import IntroAnimation from "./components/IntroAnimation.jsx";
import MotionController from "./components/MotionController.jsx";
import Lightbox from "./components/Lightbox.jsx";
import { caseStudies } from "./data/siteContent.js";
import { architectureProjects, isArchitectureSlug } from "./data/architecture.js";
import { casePath, parseRoute, routes } from "./utils/router.js";
import { pendingOpening } from "./utils/deskTransition.js";
import SplitView from "./components/touch/SplitView.jsx";
import { embedded, tellParent } from "./utils/embed.js";

// Older links opened a project inside the Architecture window (#/architecture/<slug>); those
// projects are case-study pages now. Rewritten before anything renders, without a history entry.
function readRoute() {
  const route = parseRoute();
  if (route.page !== routes.architecture || !isArchitectureSlug(route.slug)) return route;
  window.history.replaceState(window.history.state, "", casePath(route.slug));
  return parseRoute();
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  // macOS on desktops, iPadOS on tablets, iOS on phones.
  const device = useDevice();
  const Desk = device === "desktop" ? Home : TouchHome;
  // Touch layouts drop every hover effect (see touchSafeHover in vite.config.js).
  useLayoutEffect(() => { document.documentElement.classList.toggle("touch-ui", device !== "desktop"); }, [device]);
  // An iPad with a trackpad or mouse gets the hover effects back while the pointer is in use;
  // the next touch takes them away again, so nothing sticks in a hover state under a finger.
  useEffect(() => {
    const root = document.documentElement;
    const onMove = (event) => { if (event.pointerType === "mouse") root.classList.add("has-pointer"); };
    const onDown = (event) => { if (event.pointerType === "touch") root.classList.remove("has-pointer"); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown, { capture: true }); };
  }, []);
  // While a case study grows out of its folder, the desktop stays mounted behind it.
  const [deskBehind, setDeskBehind] = useState(false);

  useEffect(() => {
    const onHash = () => {
      const next = readRoute();
      setRoute(next);
      setDeskBehind(next.page === routes.case && Boolean(pendingOpening(next.slug)));
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Case studies and architecture projects share the case-study page (#/case/<slug>).
  const currentCase = useMemo(() => {
    return caseStudies.find((project) => project.slug === route.slug) || architectureProjects.find((project) => project.slug === route.slug) || caseStudies[0];
  }, [route.slug]);

  // Inside a Split View pane only case studies show; anything else opens in the page around it.
  useEffect(() => {
    if (embedded && route.page !== routes.case) tellParent({ type: "navigate", hash: window.location.hash || "#/home" });
  }, [route.page]);

  const isHome = route.page === routes.home || !Object.values(routes).includes(route.page);
  // Playground, Architecture and About open as app windows on the desktop, so the desktop stays mounted.
  const deskApp = [routes.playground, routes.about, routes.architecture].includes(route.page) ? route.page : null;
  const onDesk = isHome || Boolean(deskApp);
  // Home keeps the app it last showed while it sits behind an opening case study.
  const lastDeskApp = useRef(deskApp);
  if (onDesk) lastDeskApp.current = deskApp;
  const showDesk = onDesk || (deskBehind && route.page === routes.case);

  return (
    <>
      {!embedded && <IntroAnimation />}
      <MotionController routeKey={`${route.page}-${route.slug || ""}`} />
      {/* Every page is part of the desktop: the desktop itself, or a case study as a document window. */}
      <main id="main">
        {route.page === routes.case && <CaseDesk key={`${currentCase.slug}-${device}`} device={device} project={currentCase} onOpened={() => setDeskBehind(false)} />}
        {route.page === routes.split && !embedded && <SplitView key={`${route.slug}-${route.extra}`} device={device} left={route.slug} right={route.extra} />}
        {showDesk && !embedded && <Desk key={device} device={device} app={onDesk ? deskApp : lastDeskApp.current} behind={!onDesk} />}
      </main>
      <Lightbox />
    </>
  );
}
