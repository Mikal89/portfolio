import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { architectureProjects, archImage } from "../data/architecture.js";
import { DetailRail } from "./CaseStudy.jsx";
import { FilmBlock } from "./Film.jsx";
import { Viewer } from "./desktop/PhotosApp.jsx";
import { t, tf } from "../i18n/index.js";

// An architecture project told like a case study, but drawn as a set of sheets rather than a
// product page: a title sheet with a title block, chapters headed by drawing-title bubbles
// (number over sheet code), figures labelled like drawings, levels picked by datum markers,
// and the turning points as a revision schedule. The finished design comes first, then how
// the site was read, then how the form got there.

// The data groups sections as Design, Research and Process (in the visitor's language).
const GROUPS = [t("Design"), t("Research"), t("Process")];
const GROUP_LABELS = [t("The design"), t("Reading the site"), t("How it got there")];
const groupOf = (section) => Math.max(0, GROUPS.indexOf(section.group));

export function orderedSections(project) {
  return project.sections.map((section, order) => ({ section, order })).sort((a, b) => groupOf(a.section) - groupOf(b.section) || a.order - b.order).map(({ section }) => section);
}
// The first chapter of the design is the "final design" the toolbar and peek menus jump to.
const chapterId = (section, index) => (index === 0 ? "final-design" : section.id);

// Chapters for the sidebar, toolbar and View menu. CaseDesk sorts them into page order.
export function archChapters(project) {
  return [
    { id: "tldr", label: project.opener.label },
    ...orderedSections(project).map((section, index) => ({ id: chapterId(section, index), label: section.title })),
    { id: "turns", label: t("Turning points") },
  ];
}

// Sheet numbers follow the chapters: the opener is A-101, then A-102, A-103… The sidebar
// prints the same codes with a CSS counter.
const pad = (value) => String(value).padStart(2, "0");
const sheetCode = (number) => `A-1${pad(number)}`;

const nameAndCaption = (item, fallback) => (Array.isArray(item) ? [item[0], item[1] || fallback] : [item, fallback]);

// What the cover image is called elsewhere in the project, or the project's short name.
function coverCaption(project) {
  for (const section of project.sections) {
    for (const block of section.blocks) {
      for (const item of block.items) {
        const [name, caption] = nameAndCaption(item, block.caption);
        if (name === project.cover && caption) return caption;
      }
    }
  }
  return project.short;
}

// Every image in the project, once, in reading order: what the viewer steps through.
function projectFigures(project) {
  const seen = new Set();
  const figures = [];
  const add = (name, caption) => {
    const image = archImage(`${project.folder}/${name}`);
    if (seen.has(image.id)) return;
    seen.add(image.id);
    figures.push({ ...image, caption });
  };
  add(project.cover, coverCaption(project));
  project.opener.frames.forEach(([name, caption]) => add(name, caption));
  orderedSections(project).forEach((section) => {
    section.blocks.forEach((block) => block.items.forEach((item) => add(...nameAndCaption(item, block.caption || section.title))));
    section.funnel?.forEach(([label, names]) => names.forEach((name) => add(name, label)));
  });
  return figures;
}

// Captioned figures in a block, plus the block's own caption: how many drawing titles it prints.
const titleCount = (block) => (["stepper", "pan"].includes(block.layout) ? 1 : block.items.filter((item) => Array.isArray(item) && item[1]).length + (block.caption ? 1 : 0));

export default function ArchCaseStudy({ project, chapters, active, onChapter }) {
  const figures = useMemo(() => projectFigures(project), [project]);
  const [viewer, setViewer] = useState(null);
  const open = (id) => setViewer({ index: Math.max(0, figures.findIndex((figure) => figure.id === id)), playing: false });
  const photos = figures.map((figure, index) => ({ key: figure.id, album: project.short, index, total: figures.length, large: figure.lg, caption: figure.caption }));
  const sections = orderedSections(project);
  const number = architectureProjects.findIndex((entry) => entry.slug === project.slug) + 1;
  const cover = archImage(`${project.folder}/${project.cover}`);
  const folder = project.folder;

  return (
    <div className={`case-study arch-case arch-case--${project.slug}`}>
      <section className="arch-title" aria-labelledby="arch-title-name">
        <div className="arch-axes" aria-hidden="true">
          {["A", "B", "C", "D", "E"].map((letter, n) => <span key={letter} style={{ "--x": n / 4 }}><b>{letter}</b></span>)}
        </div>
        <div className="arch-title-body">
          <div className="arch-title-copy">
            <p className="arch-title-kicker">{t("Architecture")} · {project.kicker}</p>
            <h1 id="arch-title-name">{project.title}</h1>
            <p className="arch-title-lede">{project.lede}</p>
            <button type="button" className="arch-jump" onClick={() => onChapter("tldr")}>
              {project.opener.label} <span aria-hidden="true">↓</span>
            </button>
          </div>
          <figure className="arch-title-cover" style={{ "--ratio": (cover.w / cover.h).toFixed(3) }}>
            <button type="button" className="arch-frame" onClick={() => open(cover.id)} aria-label={tf("Enlarge: {name}", { name: coverCaption(project) })}>
              <img src={cover.lg} srcSet={`${cover.sm} 800w, ${cover.lg} ${cover.w}w`} sizes="(max-width: 900px) 100vw, 760px" width={cover.w} height={cover.h} alt={`${project.title}: ${project.kicker}`} loading="eager" fetchpriority="high" />
            </button>
            <DrawingTitle mark="1" title={coverCaption(project)} />
          </figure>
        </div>
        <dl className="arch-titleblock">
          {project.specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          <div className="arch-titleblock-sheet"><dt>{t("Sheet")}</dt><dd>{pad(number)} / {pad(architectureProjects.length)}</dd></div>
        </dl>
      </section>

      <section className="arch-open" id="tldr" aria-labelledby="arch-open-title">
        <SheetHeading id="arch-open-title" number={1} label={project.opener.hint} title={project.opener.label} />
        <div className="arch-open-body">
          <div className="arch-open-stage">
            {project.opener.kind === "floors"
              ? <FloorSwitcher folder={folder} frames={project.opener.frames} start={project.opener.start} label={project.opener.label} onOpen={open} />
              : <FrameScrubber folder={folder} frames={project.opener.frames} variant={project.opener.kind} label={project.opener.label} onOpen={open} />}
          </div>
          <div className="arch-open-side">
            {project.intro.map((text) => <p key={text}>{text}</p>)}
            <button type="button" className="arch-jump" onClick={() => onChapter("final-design")}>
              {t("See the design")} <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </section>

      <FilmBlock project={project} />

      <div className="case-layout">
        <DetailRail project={project} chapters={chapters} active={active} onChapter={onChapter} title={t("Sheet index")} />
        <article className="case-content">
          {sections.map((section, index) => {
            const group = groupOf(section);
            // Analysis boards are long reads: behind a button, as the case studies do with research walls.
            const boards = group === 1 ? section.blocks.filter((block) => block.layout === "full") : [];
            const inline = section.blocks.filter((block) => !boards.includes(block));
            let mark = 0;
            const startOf = (block) => { const start = mark + 1; mark += titleCount(block); return start; };
            return (
              <section key={section.id} className={`ch-chapter arch-chapter arch-chapter--${group}`} id={chapterId(section, index)}>
                <SheetHeading number={index + 2} label={GROUP_LABELS[group]} title={section.title} />
                {section.text.length > 0 && <div className="arch-chapter-text">{section.text.map((text) => <p key={text}>{text}</p>)}</div>}
                {section.funnel && <Funnel stages={section.funnel} folder={folder} onOpen={open} />}
                {inline.map((block, n) => <Block key={n} block={block} folder={folder} start={startOf(block)} onOpen={open} />)}
                {boards.length > 0 && (
                  <details className="ch-more arch-more">
                    <summary>{boards.length > 1 ? tf("Show the {count} boards", { count: boards.length }) : t("Show the board")}</summary>
                    {boards.map((block, n) => <Block key={n} block={block} folder={folder} start={startOf(block)} onOpen={open} />)}
                  </details>
                )}
              </section>
            );
          })}
          <section className="ch-chapter arch-chapter" id="turns">
            <SheetHeading number={sections.length + 2} label={t("Looking back")} title={t("Turning points")} text={t("Where the design changed direction, and why.")} />
            <Revisions turns={project.turns} />
          </section>
        </article>
      </div>

      {viewer && (
        <div className="arch-viewer">
          <Viewer photos={photos} start={viewer} onClose={() => setViewer(null)} />
        </div>
      )}
    </div>
  );
}

// A chapter title as drawn on a sheet: a bubble with the chapter number over its sheet code,
// a heavy rule running out of the bubble, the title above the rule and the group below it.
function SheetHeading({ id, number, label, title, text }) {
  return (
    <header className="arch-heading">
      <span className="arch-bubble" aria-hidden="true"><b>{pad(number)}</b><i>{sheetCode(number)}</i></span>
      <h2 id={id}>{title}</h2>
      <p className="arch-heading-label">{label}</p>
      {text && <p className="arch-heading-text">{text}</p>}
    </header>
  );
}

// A drawing's title: its number in a circle, the name over a rule.
function DrawingTitle({ mark, title, children, as: Tag = "figcaption" }) {
  return (
    <Tag className="arch-dt">
      {mark != null && <span className="arch-dt-mark" aria-hidden="true">{mark}</span>}
      <span className="arch-dt-name">{title}</span>
      {children}
    </Tag>
  );
}

// Corner crop marks around a stage, as on a plotted sheet.
const CropMarks = () => <span className="arch-crop" aria-hidden="true"><i /><i /><i /><i /></span>;

// Width of an element, kept current as the window or sidebar changes size.
function useWidth(fallback) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setWidth(element.clientWidth || fallback);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fallback]);
  return [ref, width];
}

// Splits a run of image shapes (width ÷ height) into `count` rows whose total widths are as
// even as possible, keeping their order.
function partition(ratios, count) {
  const n = ratios.length;
  const rows = Math.max(1, Math.min(n, count));
  const prefix = [0];
  ratios.forEach((ratio) => prefix.push(prefix[prefix.length - 1] + ratio));
  const mean = prefix[n] / rows;
  const best = Array.from({ length: rows + 1 }, () => Array(n + 1).fill(Infinity));
  const cut = Array.from({ length: rows + 1 }, () => Array(n + 1).fill(0));
  best[0][0] = 0;
  for (let row = 1; row <= rows; row += 1) {
    for (let end = row; end <= n; end += 1) {
      for (let start = row - 1; start < end; start += 1) {
        const cost = best[row - 1][start] + (prefix[end] - prefix[start] - mean) ** 2;
        if (cost < best[row][end]) { best[row][end] = cost; cut[row][end] = start; }
      }
    }
  }
  const result = [];
  for (let row = rows, end = n; row > 0; row -= 1) {
    const start = cut[row][end];
    result.unshift(Array.from({ length: end - start }, (_, i) => start + i));
    end = start;
  }
  return result;
}

const GAP = 14;
// Lays figures out in rows that share one height, so every image shows whole: nothing is
// cropped and nothing is padded out with white. Rows aim for a comfortable height for the
// column's width; very tall rows are capped and sit at the left.
function justify(items, width, { full = false } = {}) {
  const ratios = items.map((figure) => figure.w / figure.h);
  const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
  const target = width < 640 ? 210 : 270;
  const count = full ? items.length : Math.round((total * target) / width);
  const cap = Math.min(full ? 680 : 560, width * 1.3);
  return partition(ratios, count).map((row) => {
    const sum = row.reduce((total, index) => total + ratios[index], 0);
    const height = Math.min(cap, (width - GAP * (row.length - 1)) / sum);
    return row.map((index) => ({ ...items[index], width: Math.floor(height * ratios[index]) }));
  });
}

// Drag across the picture (or the scale bar under it) to step through a sequence of photos:
// around the model (turntable), or from the first drawing to the final model (evolution).
// A click without a drag opens the photo in the viewer.
function FrameScrubber({ folder, frames, variant, label, onOpen }) {
  const [index, setIndex] = useState(0);
  const drag = useRef(null);
  const images = frames.map(([name, caption]) => ({ ...archImage(`${folder}/${name}`), caption }));
  const current = images[index];
  const clamp = (value) => Math.max(0, Math.min(images.length - 1, value));
  // The stage takes the widest frame's shape; narrower frames sit inside it whole.
  const ratio = Math.max(...images.map((image) => image.w / image.h));

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    const width = event.currentTarget.getBoundingClientRect().width;
    // A full drag across the picture walks the whole sequence.
    drag.current = { x: event.clientX, start: index, step: Math.max(24, width / (images.length + 1)), moved: false };
  };
  const onPointerMove = (event) => {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.x;
    if (!state.moved && Math.abs(dx) > 6) {
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (state.moved) setIndex(clamp(state.start + Math.round(dx / state.step)));
  };
  const onPointerUp = () => {
    const state = drag.current;
    drag.current = null;
    if (state && !state.moved) onOpen(current.id);
  };

  return (
    <div className={`arch-scrub arch-scrub--${variant}`}>
      <div
        className="arch-stage arch-scrub-stage"
        role="img"
        aria-label={`${label}: ${current.caption}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; }}
        style={{ "--ratio": ratio.toFixed(3) }}
      >
        <CropMarks />
        {images.map((image, n) => (
          <img key={image.id} src={image.lg} alt="" width={image.w} height={image.h} className={n === index ? "is-on" : undefined} draggable="false" loading={n < 2 ? "eager" : "lazy"} decoding="async" />
        ))}
        <span className="arch-stage-count" aria-hidden="true">{pad(index + 1)} / {pad(images.length)}</span>
        {variant === "turntable" && <KeyPlan index={index} count={images.length} />}
      </div>
      <div className="arch-scale">
        <div className="arch-scale-bar" style={{ "--n": images.length }}>
          {images.map((image, n) => <span key={image.id} className={n === index ? "is-on" : n % 2 ? "is-odd" : undefined} />)}
          <input type="range" min="0" max={images.length - 1} step="1" value={index} onChange={(event) => setIndex(Number(event.target.value))} aria-label={label} aria-valuetext={current.caption} />
        </div>
        <ol className="arch-scale-stops" style={{ "--n": images.length }}>
          {images.map((image, n) => (
            <li key={image.id}>
              <button type="button" className={n === index ? "is-on" : undefined} aria-pressed={n === index} aria-label={image.caption} title={image.caption} onClick={() => setIndex(n)}>
                {n + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <DrawingTitle as="p" mark={index + 1} title={current.caption} />
    </div>
  );
}

// A small key plan for the turntable: the model's footprint, and where the camera stands as
// you walk from the front, round the side, to the back.
function KeyPlan({ index, count }) {
  const angle = 90 - (index / Math.max(1, count - 1)) * 180;
  return (
    <span className="arch-keyplan" aria-hidden="true">
      <svg viewBox="0 0 72 72" width="72" height="72">
        <circle cx="36" cy="36" r="27" fill="none" strokeDasharray="2 3" />
        <rect x="25" y="29" width="22" height="14" />
        <g transform={`rotate(${angle} 36 36)`}>
          <path d="M63 36 L51 29.5 M63 36 L51 42.5" fill="none" />
          <circle cx="63" cy="36" r="3" />
        </g>
      </svg>
      <b>{t("Key plan")}</b>
    </span>
  );
}

// A datum symbol: the circle with two filled quarters that marks a level on a section.
const Datum = () => (
  <svg className="arch-datum" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
    <circle cx="7" cy="7" r="6" />
    <path d="M7 7V1a6 6 0 0 1 6 6zM7 7v6a6 6 0 0 1-6-6z" />
  </svg>
);

// Levels of a building, picked from a stack of datum lines; the plan of that level fills the stage.
function FloorSwitcher({ folder, frames, start = 0, label, onOpen }) {
  const [index, setIndex] = useState(start);
  const images = frames.map(([name, caption]) => ({ ...archImage(`${folder}/${name}`), caption }));
  const current = images[index];
  const ratio = Math.max(...images.map((image) => image.w / image.h));
  const move = (delta) => setIndex((value) => Math.max(0, Math.min(images.length - 1, value + delta)));
  return (
    <div className="arch-floors">
      <div
        className="arch-levels"
        role="tablist"
        aria-label={label}
        aria-orientation="vertical"
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
          if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
        }}
      >
        {images.map((image, n) => (
          <button key={image.id} type="button" role="tab" aria-selected={n === index} tabIndex={n === index ? 0 : -1} className={n === index ? "is-on" : undefined} onClick={() => setIndex(n)}>
            <Datum />
            <span>{image.caption}</span>
          </button>
        ))}
      </div>
      <figure className="arch-floors-plan">
        <button type="button" className="arch-stage arch-floors-stage" role="tabpanel" aria-label={tf("Enlarge: {name}", { name: current.caption })} onClick={() => onOpen(current.id)} style={{ "--ratio": ratio.toFixed(3) }}>
          <CropMarks />
          {images.map((image, n) => (
            <img key={image.id} src={image.lg} alt={n === index ? image.caption : ""} width={image.w} height={image.h} className={n === index ? "is-on" : undefined} draggable="false" loading={Math.abs(n - start) < 2 ? "eager" : "lazy"} decoding="async" />
          ))}
        </button>
        <DrawingTitle mark={index + 1} title={current.caption} />
      </figure>
    </div>
  );
}

// A long drawing at a readable height: drag (or scroll) along it instead of shrinking it.
// A key below shows the whole drawing and the part in view; click it to jump.
function PanStrip({ figure, mark, onOpen }) {
  const strip = useRef(null);
  const drag = useRef(null);
  const [view, setView] = useState({ left: 0, width: 0.3 });
  const measure = () => {
    const element = strip.current;
    if (element?.scrollWidth) setView({ left: element.scrollLeft / element.scrollWidth, width: Math.min(1, element.clientWidth / element.scrollWidth) });
  };
  const jump = (event) => {
    const element = strip.current;
    const box = event.currentTarget.getBoundingClientRect();
    const at = (event.clientX - box.left) / box.width;
    element.scrollTo({ left: at * element.scrollWidth - element.clientWidth / 2, behavior: "smooth" });
  };
  return (
    <figure className="arch-pan">
      <div
        className="arch-pan-strip"
        ref={strip}
        tabIndex={0}
        aria-label={tf("{name}: scroll sideways to read it", { name: figure.caption })}
        onScroll={measure}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = { x: event.clientX, left: strip.current.scrollLeft, moved: false };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state) return;
          const dx = event.clientX - state.x;
          if (!state.moved && Math.abs(dx) > 4) { state.moved = true; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.classList.add("is-dragging"); }
          if (state.moved) strip.current.scrollLeft = state.left - dx;
        }}
        onPointerUp={(event) => { drag.current = null; event.currentTarget.classList.remove("is-dragging"); }}
        onPointerCancel={(event) => { drag.current = null; event.currentTarget.classList.remove("is-dragging"); }}
      >
        <img src={figure.lg} alt={figure.caption} width={figure.w} height={figure.h} draggable="false" loading="lazy" decoding="async" onLoad={measure} />
      </div>
      <div className="arch-pan-foot">
        <DrawingTitle as="div" mark={mark} title={figure.caption}>
          <span className="arch-dt-note">{t("drag along it")} <span aria-hidden="true">⟷</span></span>
        </DrawingTitle>
        <button type="button" className="arch-pan-key" onClick={jump} aria-label={tf("{name}: scroll sideways to read it", { name: figure.caption })} style={{ "--ratio": (figure.w / figure.h).toFixed(3) }}>
          <img src={figure.sm} alt="" loading="lazy" decoding="async" draggable="false" />
          <span style={{ left: `${view.left * 100}%`, width: `${view.width * 100}%` }} />
        </button>
        <button type="button" className="arch-link" onClick={() => onOpen(figure.id)}>{t("Open full size")}</button>
      </div>
    </figure>
  );
}

// How many ideas each round kept, left to right, down to the final model.
function Funnel({ stages, folder, onOpen }) {
  return (
    <ol className="arch-funnel" aria-label={t("From ideas to the final model")}>
      {stages.map(([label, names]) => (
        <li key={label}>
          <div className="arch-funnel-thumbs">
            {names.map((name) => {
              const image = archImage(`${folder}/${name}`);
              return (
                <button key={name} type="button" onClick={() => onOpen(image.id)} aria-label={tf("Enlarge: {name}", { name: label })}>
                  <img src={image.sm} alt="" loading="lazy" decoding="async" draggable="false" />
                </button>
              );
            })}
          </div>
          <b>{label}</b>
        </li>
      ))}
    </ol>
  );
}

// A row of figures (a pair, three, a 2×2, a grid, or one full width), laid out at their own
// shapes so each shows whole. Each opens the viewer. "stepper" shows levels one at a time;
// "pan" lays a long drawing out to drag along.
function Block({ block, folder, start, onOpen }) {
  const [ref, width] = useWidth(880);
  if (block.layout === "stepper") return <div className="arch-block"><FloorSwitcher folder={folder} frames={block.items} label={t("Levels")} onOpen={onOpen} /></div>;
  const items = block.items.map((item) => {
    const [name, caption] = nameAndCaption(item, null);
    return { ...archImage(`${folder}/${name}`), name, caption };
  });
  if (block.layout === "pan") return <div className="arch-block"><PanStrip figure={{ ...items[0], caption: items[0].caption || block.caption }} mark={start} onOpen={onOpen} /></div>;
  let mark = start - 1;
  const rows = justify(items, width, { full: block.layout === "full" });
  return (
    <div className="arch-block" ref={ref}>
      {rows.map((row) => (
        <div className="arch-row" key={row[0].id}>
          {row.map((figure) => (
            <figure key={figure.id} className="arch-figure" style={{ width: figure.width }}>
              <button type="button" className="arch-frame" style={{ aspectRatio: `${figure.w} / ${figure.h}` }} onClick={() => onOpen(figure.id)} aria-label={tf("Enlarge: {name}", { name: figure.caption || block.caption || t("image") })}>
                <img
                  src={figure.width > 700 ? figure.lg : figure.sm}
                  srcSet={`${figure.sm} 800w, ${figure.lg} ${figure.w}w`}
                  sizes={`${figure.width}px`}
                  width={figure.w}
                  height={figure.h}
                  alt={figure.caption || block.caption || ""}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </button>
              {figure.caption && <DrawingTitle mark={(mark += 1)} title={figure.caption} />}
            </figure>
          ))}
        </div>
      ))}
      {block.caption && <DrawingTitle as="p" mark={(mark += 1)} title={block.caption} />}
    </div>
  );
}

// The turning points as a revision schedule: a numbered delta, what changed, and why.
function Revisions({ turns }) {
  return (
    <table className="arch-revisions">
      <thead>
        <tr><th scope="col">{t("Rev.")}</th><th scope="col">{t("Turning point")}</th><th scope="col">{t("Notes")}</th></tr>
      </thead>
      <tbody>
        {turns.map(([title, text], n) => (
          <tr key={title}>
            <td>
              <svg className="arch-delta" viewBox="0 0 30 26" width="30" height="26" role="img" aria-label={String(n + 1)}>
                <path d="M15 1.5 28.5 24.5H1.5Z" />
                <text x="15" y="20.5" textAnchor="middle">{n + 1}</text>
              </svg>
            </td>
            <th scope="row">{title}</th>
            <td>{text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
