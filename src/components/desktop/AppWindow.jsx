import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import { t } from "../../i18n/index.js";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A macOS-style app window that lives on the desktop: drag it by the title bar,
// zoom it with the green light, close it (or press Esc) to go back to the desktop.
// When opened from an icon or dock tile it grows out of that element's rect.
// On iPhone and iPad (device "phone" / "tablet") the same apps open full screen instead, iOS
// style: they grow out of their home-screen icon and shrink back into it (returnTo) on close.
export default function AppWindow({ id, title, label, toolbar, position = [0, 0], z, deskRef, onMove, onLift, onClose, launchFrom, returnTo, device = "desktop", className = "", children }) {
  const touch = device !== "desktop";
  // Layout key is separate from the desktop icon with the same name (e.g. the Playground folder).
  const layoutId = `${id}-window`;
  const { ref, dragging, dragProps } = useFreeDrag({ id: layoutId, position, deskRef, onMove, onLift, handle: ".appwin-titlebar" });
  const [zoomed, setZoomed] = useState(false);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    el.focus({ preventScroll: true });
    if (reducedMotion()) return undefined;
    const box = el.getBoundingClientRect();
    const from = launchFrom
      ? {
          x: launchFrom.left + launchFrom.width / 2 - (box.left + box.width / 2),
          y: launchFrom.top + launchFrom.height / 2 - (box.top + box.height / 2),
          scale: Math.max(0.08, launchFrom.width / box.width),
          opacity: 0.2,
        }
      : { y: 18, scale: 0.97, opacity: 0 };
    // A context (not a bare tween) so StrictMode's double mount reverts cleanly.
    const ctx = gsap.context(() => {
      gsap.from(el, { ...from, duration: launchFrom ? (touch ? 0.5 : 0.55) : 0.35, ease: "power3.out", clearProps: "transform,opacity" });
    });
    return () => ctx.revert();
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (reducedMotion()) { onClose(); return; }
    const icon = touch ? returnTo?.() : null;
    if (icon) {
      // Back into the home-screen icon it came from.
      const box = ref.current.getBoundingClientRect();
      gsap.to(ref.current, {
        x: icon.left + icon.width / 2 - (box.left + box.width / 2),
        y: icon.top + icon.height / 2 - (box.top + box.height / 2),
        scale: Math.max(0.08, icon.width / box.width),
        opacity: 0,
        duration: 0.38,
        ease: "power3.in",
        onComplete: onClose,
      });
      return;
    }
    gsap.to(ref.current, { scale: 0.96, opacity: 0, duration: 0.18, ease: "power2.in", onComplete: onClose });
  };

  if (touch) {
    const name = title || label;
    return (
      <section
        ref={ref}
        className={`ios-app ios-app--${id} ios-app--${device} ${className}`}
        style={{ zIndex: z }}
        role="dialog"
        aria-label={label || title}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); close(); }
        }}
      >
        <header className="ios-nav">
          <div className="ios-nav-bar">
            <button type="button" className="ios-back" onClick={close}>
              <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>
              {t("Home")}
            </button>
            <span className="ios-nav-title">{name}</span>
            {device === "tablet" && toolbar ? <div className="ios-toolbar">{toolbar}</div> : <span />}
          </div>
          <h2 className="ios-large-title">{name}</h2>
          {device === "phone" && toolbar && <div className="ios-toolbar">{toolbar}</div>}
        </header>
        <div className="appwin-body">{children}</div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      className={`appwin appwin--${id} ${className}${zoomed ? " is-zoomed" : ""}${dragging ? " is-dragging" : ""}`}
      style={{ left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, zIndex: z }}
      role="dialog"
      aria-label={label || title}
      tabIndex={-1}
      data-desk-item
      onPointerDownCapture={() => onLift?.(layoutId)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); close(); }
      }}
      {...dragProps}
    >
      <header className="appwin-titlebar" onDoubleClick={(event) => !event.target.closest("[data-no-drag]") && setZoomed((value) => !value)}>
        <div className="finder-lights" data-no-drag>
          <button className="light light--close" type="button" aria-label={t("Close window")} onClick={close} />
          <button className="light light--min" type="button" aria-label={t("Minimize window")} onClick={close} />
          <button className="light light--zoom" type="button" aria-label={zoomed ? t("Restore window size") : t("Zoom window")} onClick={() => setZoomed((value) => !value)} />
        </div>
        {title && <span className="appwin-title">{title}</span>}
        {toolbar && <div className="appwin-toolbar" data-no-drag>{toolbar}</div>}
      </header>
      <div className="appwin-body">{children}</div>
    </section>
  );
}
