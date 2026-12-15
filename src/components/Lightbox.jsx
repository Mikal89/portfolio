import { useCallback, useEffect, useState } from "react";
import { t } from "../i18n/index.js";

// Dense case-study diagrams (journey maps, affinity walls, flow atlases) are far
// too wide to read when scaled into a phone column. Instead of shrinking them,
// this overlay lets any figure open full-screen where it can be zoomed and panned.
export default function Lightbox() {
  const [item, setItem] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  const close = useCallback(() => setItem(null), []);

  useEffect(() => {
    const onOpen = (event) => {
      setItem(event.detail);
      setZoomed(false);
    };
    window.addEventListener("open-lightbox", onOpen);
    return () => window.removeEventListener("open-lightbox", onOpen);
  }, []);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [item, close]);

  if (!item) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.alt || t("Expanded image")}
      onClick={close}
    >
      <button type="button" className="lightbox-close" onClick={close} aria-label={t("Close image")}>
        <span aria-hidden="true">×</span>
      </button>
      <div className={`lightbox-stage${zoomed ? " is-zoomed" : ""}`}>
        <img
          src={item.src}
          alt={item.alt}
          draggable="false"
          onClick={(event) => {
            // Toggle zoom on the image; taps on the surrounding backdrop bubble up to close.
            event.stopPropagation();
            setZoomed((value) => !value);
          }}
        />
      </div>
      <p className="lightbox-hint">
        {zoomed ? t("Tap image to fit · Esc to close") : t("Tap image to zoom · scroll to explore · Esc to close")}
      </p>
    </div>
  );
}
