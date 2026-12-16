import { useEffect, useRef, useState } from "react";
import { caseStudies } from "../../data/siteContent.js";
import { desktopProjects } from "../../data/desktop.js";
import { casePath } from "../../utils/router.js";
import { t, tf } from "../../i18n/index.js";

// iPad Split View: two case studies side by side, each in its own pane that scrolls on its
// own (an iframe of the same site, ?embed=1). Drag the divider to resize, or all the way to an
// edge to close that side. The ••• at the top of a pane goes full screen, swaps the study, or
// closes it. A pane with no study yet shows a picker.

const SNAPS = [1 / 3, 1 / 2, 2 / 3];
const CLOSE_AT = 0.16;
const known = (slug) => caseStudies.some((item) => item.slug === slug);
export const splitPath = (left, right) => `#/split/${left || "pick"}/${right || "pick"}`;

const paneSrc = (slug) => {
  const params = new URLSearchParams(window.location.search);
  params.set("embed", "1");
  return `${window.location.pathname}?${params}${casePath(slug)}`;
};

export default function SplitView({ device, left, right }) {
  const start = [known(left) ? left : null, known(right) ? right : null];
  // slug: what the pane shows now (it may page to another study inside); src: what the parent
  // last loaded into it. Only the parent changing a pane reloads it.
  const [panes, setPanes] = useState(() => start.map((slug) => ({ slug, src: slug ? paneSrc(slug) : null, key: 0 })));
  const [ratio, setRatio] = useState(0.5);
  const [resizing, setResizing] = useState(false);
  const [menu, setMenu] = useState(null);
  const frames = [useRef(null), useRef(null)];
  const root = useRef(null);

  // Off the iPad (or with nothing to show), fall back to the case study on its own.
  useEffect(() => {
    const shown = panes.map((pane) => pane.slug).filter(Boolean);
    if (device !== "tablet" || shown.length === 0) window.location.replace(shown[0] ? casePath(shown[0]) : "#/home");
  }, [device, panes]);

  // Keep the address in step, so a reload brings the same pair back.
  useEffect(() => {
    const hash = splitPath(panes[0].slug, panes[1].slug);
    if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
  }, [panes]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.data?.source !== "split-pane") return;
      const side = frames.findIndex((frame) => frame.current?.contentWindow === event.source);
      if (side < 0) return;
      const { type, slug, hash } = event.data;
      if (type === "slug" && known(slug)) setPanes((list) => list.map((pane, i) => (i === side ? { ...pane, slug } : pane)));
      if (type === "navigate" && hash) window.location.hash = hash;
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const other = (side) => panes[1 - side].slug;
  const choose = (side, slug) => {
    setMenu(null);
    setPanes((list) => list.map((pane, i) => (i === side ? { slug, src: paneSrc(slug), key: pane.key + 1 } : pane)));
  };
  const clear = (side) => {
    setMenu(null);
    setPanes((list) => list.map((pane, i) => (i === side ? { slug: null, src: null, key: pane.key + 1 } : pane)));
  };
  // Closing one side leaves the other full screen, as on iPadOS.
  const close = (side) => {
    const keep = other(side);
    window.location.hash = keep ? casePath(keep) : "#/home";
  };
  const fullScreen = (side) => { window.location.hash = casePath(panes[side].slug); };

  const onDividerDown = (event) => {
    event.preventDefault();
    const box = root.current.getBoundingClientRect();
    const pointerId = event.pointerId;
    let value = ratio;
    setResizing(true);
    const move = (e) => {
      if (e.pointerId !== pointerId) return;
      value = Math.min(0.96, Math.max(0.04, (e.clientX - box.left) / box.width));
      setRatio(value);
    };
    const end = (e) => {
      if (e.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setResizing(false);
      if (value < CLOSE_AT) { close(0); return; }
      if (value > 1 - CLOSE_AT) { close(1); return; }
      setRatio(SNAPS.reduce((best, snap) => (Math.abs(snap - value) < Math.abs(best - value) ? snap : best)));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  const onDividerKey = (event) => {
    const at = SNAPS.findIndex((snap) => Math.abs(snap - ratio) < 0.01);
    if (event.key === "ArrowLeft") { event.preventDefault(); setRatio(SNAPS[Math.max(0, at - 1)] ?? 0.5); }
    if (event.key === "ArrowRight") { event.preventDefault(); setRatio(SNAPS[Math.min(SNAPS.length - 1, at + 1)] ?? 0.5); }
  };

  const fading = (side) => (side === 0 ? ratio < 0.24 : ratio > 0.76);

  return (
    <div ref={root} className={`ios-split${resizing ? " is-resizing" : ""}`} style={{ "--split": ratio }}>
      {panes.map((pane, side) => {
        const name = pane.slug ? desktopProjects[pane.slug]?.label || pane.slug : null;
        return (
          <section key={side} className={`ios-split-pane ios-split-pane--${side ? "right" : "left"}${fading(side) ? " is-fading" : ""}`}
            aria-label={name ? tf("{name}, split view pane", { name }) : t("Choose a case study")}>
            <div className="ios-split-handle">
              <button type="button" aria-label={t("Pane options")} aria-expanded={menu === side} onClick={() => setMenu(menu === side ? null : side)}>
                <i /><i /><i />
              </button>
              {menu === side && (
                <div className="ios-split-menu" role="menu">
                  {pane.slug && <button type="button" role="menuitem" onClick={() => fullScreen(side)}>{t("Full Screen")}</button>}
                  {pane.slug && <button type="button" role="menuitem" onClick={() => clear(side)}>{t("Replace…")}</button>}
                  <button type="button" role="menuitem" onClick={() => close(side)}>{t("Close")}</button>
                </div>
              )}
            </div>
            {pane.src ? (
              <iframe key={pane.key} ref={frames[side]} src={pane.src} title={name} />
            ) : (
              <Picker exclude={other(side)} onPick={(slug) => choose(side, slug)} onCancel={() => close(side)} />
            )}
          </section>
        );
      })}
      <div className="ios-split-divider" role="separator" aria-orientation="vertical" aria-label={t("Resize split view")}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(ratio * 100)} tabIndex={0}
        onPointerDown={onDividerDown} onKeyDown={onDividerKey}>
        <span aria-hidden="true" />
      </div>
      {menu !== null && <div className="ios-split-dismiss" onClick={() => setMenu(null)} aria-hidden="true" />}
    </div>
  );
}

// The empty side: the other case studies to open beside the first.
function Picker({ exclude, onPick, onCancel }) {
  const beside = exclude ? desktopProjects[exclude]?.label : null;
  return (
    <div className="ios-split-picker">
      <h2>{beside ? tf("Open beside {name}", { name: beside }) : t("Choose a case study")}</h2>
      <ul>
        {caseStudies.filter((item) => item.slug !== exclude).map((item) => {
          const desk = desktopProjects[item.slug];
          return (
            <li key={item.slug}>
              <button type="button" onClick={() => onPick(item.slug)}>
                <img src={desk?.tile || desk?.preview} alt="" draggable="false" />
                <span><b>{desk?.label || item.title}</b><small>{desk?.typeShort}</small></span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="ios-split-cancel" onClick={onCancel}>{t("Cancel")}</button>
    </div>
  );
}
