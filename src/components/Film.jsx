import { useEffect, useRef, useState } from "react";
import { lang, t, tf } from "../i18n/index.js";

// Films of how each project came together. The four case studies are cut from their own sketches,
// screens and prototype recordings; the architecture projects are models rebuilt in 3D from their
// drawings and photographs, pushed from one stage to the next. They are made in /films (Remotion) and shipped
// as video in both languages: `small` is the light version for the desktop widget.

// [starts at (seconds), name, what it shows]
const FILMS = {
  nio: () => [
    [0, t("Map one commute"), t("Two commute scenarios turned a broad brief into one drive.")],
    [3.5, t("Save a place"), t("The driver asks NOMI about a place outside the window and saves a visit for the way back.")],
    [7.35, t("Remind at the right moment"), t("Near a saved place, the car reminds the driver in a way that suits the moment.")],
    [9.9, t("Suggest a stop"), t("The driver picks a task, NOMI offers a stop that fits the route, and the destination updates.")]
  ],
  noteful: () => [
    [0, t("Sketch and test"), t("Guidance and feedback ideas became prototypes, tested in two rounds.")],
    [3.1, t("Mark every beat"), t("Notes turn blue as they land, and red where they slip.")],
    [10.7, t("Sing it back"), t("The voice is drawn on the staff, next to the notes.")],
    [13.7, t("The new lesson"), t("Feedback on every beat lifted rhythm-lesson success from 44% to 89%.")]
  ],
  motionmend: () => [
    [0, t("Hear patients"), t("Patients want their therapist in the room.")],
    [3.5, t("Bring the therapist's eye home"), t("Mixed reality shows each exercise in 3D, and wearable bands feel the movement.")],
    [9.1, t("Warn, then guide"), t("A vibration flags wrong form, then directional haptics guide the arm back.")],
    [14.4, t("Keep going"), t("A clear finish to each exercise leads into the next one.")]
  ],
  bumble: () => [
    [0, t("The reframe"), t("Reframe location from raw distance into shared meaning — a real reason for the right people to match.")],
    [3.1, t("Find your spots"), t("The map opens on places, and each one can be added to a profile.")],
    [6.9, t("Match through a spot"), t("People who share spots surface first, and their spots can be added to your own list.")],
    [12.2, t("Invite to it"), t("In chat, a shared spot becomes an official invite.")]
  ],
  "koshi-tappu": () => [
    [0, t("Five idea models"), t("Weaving runs through most of them, after the Tharu house.")],
    [8.4, t("One idea, three ways"), t("Layering and weaving worked best, so one idea was made three ways.")],
    [14.8, t("One test model"), t("The first section of the shelter: how the roof sits on the walls, how the floor is woven.")],
    [20.6, t("A weave that responds"), t("Tighter on the south, looser on the north for the wind, with openings in the floor where people sit and talk.")],
    [31.4, t("A bamboo roof"), t("Bamboo, held by wire tied back to the exterior poles.")]
  ],
  "folding-light": () => [
    [0, t("Two streets, mapped first"), t("Frontages, transit, how busy each block is, and how sunlight crosses the site.")],
    [5.6, t("Program in steps"), t("Front of house, then the house, then back of house, across four levels.")],
    [14.2, t("The house, from a precedent"), t("The section selected in the precedent studies, extruded into the building mass.")],
    [23.2, t("Two routes, tied together"), t("Theatregoers and students get one route, staff and actors another, joined by vertical circulation.")],
    [35.4, t("Fold the face"), t("Walls fold toward the sun or away from it, rise over the entrance, then deform into a beacon on the corner.")]
  ],
  "cascading-canopy": () => [
    [0, t("Unfold a drawing"), t("The field drawing unfolds the walls of two precedents, and the field model was built from it.")],
    [11.6, t("Parti 1: on the site"), t("The same field model is placed on the site, the program split into public and private, with apertures to the park.")],
    [18.7, t("Parti 2: the roof drops"), t("The mesh and its columns become the roof, cascading into the forest over floors that step down the slope.")],
    [24.3, t("How people move"), t("Public and student routes in red, service routes in blue, down three levels to the park.")],
    [30.2, t("A timber canopy"), t("Cross-laminated timber under an ETFE foil roof that lets sunlight through.")]
  ]
};

const file = (slug, end) => `assets/films/${slug}-${lang === "zh" ? "zh" : "en"}${end}`;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const chapterAt = (chapters, time) => Math.max(0, chapters.findLastIndex(([start]) => time >= start - 0.05));

// One film. `playing` drives it; `onTime` reports (seconds, length) about four times a second.
export function Film({ slug, playing, small = false, load = true, loop = false, onTime, onEnded, onBlocked, videoRef, label }) {
  const own = useRef(null);
  const ref = videoRef || own;
  useEffect(() => {
    const video = ref.current;
    if (!video || !load) return;
    if (playing) video.play().catch((error) => { if (error.name === "NotAllowedError") onBlocked?.(); });
    else video.pause();
  }, [playing, load, ref]);
  return (
    <span className="film">
      <video
        ref={ref}
        src={load ? file(slug, small ? "-small.mp4" : ".mp4") : undefined}
        poster={file(slug, small ? "-small.jpg" : ".jpg")}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        muted
        playsInline
        loop={loop}
        preload={playing ? "auto" : "none"}
        onTimeUpdate={(event) => onTime?.(event.currentTarget.currentTime, event.currentTarget.duration || 0)}
        onEnded={onEnded}
      />
    </span>
  );
}

// The name of the part that is playing, for the widget.
export function chapterName(slug, time) {
  const chapters = FILMS[slug]?.() || [];
  return chapters[chapterAt(chapters, time)]?.[1] || "";
}

// On a case page: the film at full width with its parts below. It plays while on screen,
// can be paused, and any part can be picked. With reduced motion it waits for Play.
// The sites of two architecture films were built from public map data, which asks for a credit.
const MAPPED = new Set(["folding-light", "cascading-canopy"]);

export function FilmBlock({ project }) {
  const make = FILMS[project.slug];
  const section = useRef(null);
  const video = useRef(null);
  const [paused, setPaused] = useState(reducedMotion);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [clock, setClock] = useState([0, 0]);
  useEffect(() => {
    if (!section.current) return undefined;
    const close = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); close.disconnect(); } }, { rootMargin: "600px 0px" });
    const view = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
    close.observe(section.current);
    view.observe(section.current);
    return () => { close.disconnect(); view.disconnect(); };
  }, []);
  if (!make) return null;
  const chapters = make();
  const [time, length] = clock;
  const current = chapterAt(chapters, time);
  const pick = (start) => {
    if (!video.current) return;
    video.current.currentTime = start;
    setClock([start, length]);
    if (!reducedMotion()) setPaused(false);
  };
  return (
    <section className="filmed" ref={section} aria-labelledby={`film-${project.slug}`}>
      <div className="filmed-head">
        <h2 id={`film-${project.slug}`}>{t("How it grew")}</h2>
        <button type="button" onClick={() => setPaused((value) => !value)}>{paused ? t("Play") : t("Pause")}</button>
      </div>
      <Film slug={project.slug} videoRef={video} load={near} playing={seen && !paused} loop onBlocked={() => setPaused(true)} onTime={(now, total) => setClock([now, total])} label={tf("{name}: a short film of how the project grew", { name: project.title })} />
      <ol className="filmed-parts" style={{ "--parts": chapters.length }}>
        {chapters.map(([start, name, text], i) => {
          const end = chapters[i + 1]?.[0] ?? length;
          const done = i < current ? 1 : i > current || !end ? 0 : Math.min(1, Math.max(0, (time - start) / (end - start)));
          return (
            <li key={name}>
              <button type="button" className={i === current ? "is-on" : ""} aria-current={i === current ? "step" : undefined} onClick={() => pick(start)}>
                <i aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></i>
                <b>{name}</b>
                <span>{text}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {MAPPED.has(project.slug) && (
        <p className="filmed-credit">
          {t("Site model from map data")} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{t("OpenStreetMap contributors")}</a>{t(", and ground levels from the USGS.")}
        </p>
      )}
    </section>
  );
}
