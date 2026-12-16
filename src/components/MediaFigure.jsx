import { useEffect, useRef } from "react";
import { tf } from "../i18n/index.js";

// Case-study clips: only their size and first frame load up front. Each one downloads and
// plays when it scrolls into view and pauses when it leaves, so a page with many clips no
// longer pulls every video in at once. With reduced motion they wait for a tap on play.
function LazyVideo({ item, priority }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => { /* autoplay blocked: stays on its first frame */ });
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <video
      ref={ref}
      // #t= asks Safari to show the first frame before playing.
      src={`${item.video}#t=0.001`}
      poster={item.poster}
      aria-label={item.alt}
      muted
      loop
      playsInline
      controls={still || undefined}
      preload={priority ? "auto" : "metadata"}
    />
  );
}
// "Research Synthesis" + .../photo.png → research-synthesis.png
function fileName(item) {
  // Chinese titles keep their characters; anything else unsafe in a file name becomes a dash.
  const base = (item.title || item.alt || "figure").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "figure";
  const ext = item.video ? "mp4" : (item.src?.match(/\.(png|jpe?g|gif|webp|svg)(?:$|\?)/i)?.[1] || "png").toLowerCase();
  return `${base}.${ext}`;
}

export default function MediaFigure({ item, priority = false, className = "", hideCaption = false }) {
  const openLightbox = () =>
    window.dispatchEvent(new CustomEvent("open-lightbox", { detail: { src: item.src, alt: item.alt } }));

  return (
    <figure className={`media-figure ${className}`.trim()}>
      <div className="media-figure-bar" aria-hidden="true">
        <span className="media-figure-dots"><i /><i /><i /></span>
        <span className="media-figure-name">{fileName(item)}</span>
      </div>
      {item.video ? (
        <LazyVideo item={item} priority={priority} />
      ) : (
        <button type="button" className="media-zoom" onClick={openLightbox} aria-label={tf("Expand image: {name}", { name: item.alt })}>
          <img src={item.src} alt={item.alt} loading={priority ? "eager" : "lazy"} />
          <span className="media-zoom-cue" aria-hidden="true">⤢</span>
        </button>
      )}
      {!hideCaption && (
        <figcaption>
          <b>{item.title}</b>
          <span>{item.text}</span>
        </figcaption>
      )}
    </figure>
  );
}
