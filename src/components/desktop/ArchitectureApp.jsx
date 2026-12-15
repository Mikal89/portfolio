import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { architectureProjects, architecturePath, archImage } from "../../data/architecture.js";
import { parseRoute } from "../../utils/router.js";
import AppWindow from "./AppWindow.jsx";
import { Viewer } from "./PhotosApp.jsx";
import { t, tf } from "../../i18n/index.js";

const projectFromHash = () => {
  const { page, slug } = parseRoute();
  return page === "architecture" && architectureProjects.some((p) => p.slug === slug) ? slug : null;
};

// The open project follows the address (#/architecture/koshi-tappu), like About's tabs.
export function useArchitectureProject() {
  const [slug, setSlugState] = useState(() => projectFromHash() || architectureProjects[0].slug);
  useEffect(() => {
    const onHash = () => { const next = projectFromHash(); if (next) setSlugState(next); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const setSlug = useCallback((next) => {
    setSlugState(next);
    if (parseRoute().page === "architecture") window.history.replaceState(null, "", architecturePath(next));
  }, []);
  return [slug, setSlug];
}

// Every figure in a project, in reading order, with its caption: what the viewer steps through.
function projectFigures(project) {
  const figures = [];
  project.sections.forEach((section) => {
    section.blocks.forEach((block) => {
      block.items.forEach((item) => {
        const [name, caption] = Array.isArray(item) ? item : [item, block.caption];
        figures.push({ ...archImage(`${project.folder}/${name}`), name, caption: caption || section.title, section: section.id });
      });
    });
  });
  return figures;
}

const icons = {
  doc: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h7l3.5 3.5v11.5h-10.5Z" /><path d="M12 2.5V6h3.5" /></svg>,
  images: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="1.6" /><path d="M5 3h10" /><path d="m4 14 4-4 3 3 2-2 3 3" /></svg>,
  prev: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6" /></svg>,
  next: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6" /></svg>,
};

// Architecture: three CMU studio projects as case studies, in a Preview/Keynote-style window
// with the projects and their sections down the side and the document on the right.
export default function ArchitectureApp({ project: slug, onProject, ...windowProps }) {
  const project = architectureProjects.find((p) => p.slug === slug) || architectureProjects[0];
  const index = architectureProjects.indexOf(project);
  const figures = useMemo(() => projectFigures(project), [project]);
  const [viewer, setViewer] = useState(null);
  const [active, setActive] = useState(project.sections[0].id);
  const main = useRef(null);

  // A new project starts at its top.
  useEffect(() => {
    main.current?.scrollTo({ top: 0 });
    setActive(project.sections[0].id);
    setViewer(null);
  }, [project]);

  // Highlight the section being read in the sidebar: the last one whose top has passed
  // the upper third of the document.
  useEffect(() => {
    const root = main.current;
    if (!root) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = root.scrollTop + root.clientHeight / 3;
      let current = project.sections[0].id;
      root.querySelectorAll("[data-section]").forEach((el) => { if (el.offsetTop <= line) current = el.dataset.section; });
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => { root.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [project]);

  const jump = (id) => {
    const el = main.current?.querySelector(`[data-section="${id}"]`);
    if (!el) return;
    main.current.scrollTo({ top: el.offsetTop - 12, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const open = (id) => setViewer({ index: Math.max(0, figures.findIndex((figure) => figure.id === id)), playing: false });
  const photos = figures.map((figure, i) => ({ key: figure.id, album: project.short, index: i, total: figures.length, large: figure.lg, caption: figure.caption }));
  const next = architectureProjects[(index + 1) % architectureProjects.length];
  const cover = archImage(`${project.folder}/${project.cover}`);
  let number = 0;

  const toolbar = (
    <>
      <div className="seg arch-seg" role="tablist" aria-label={t("Projects")}>
        {architectureProjects.map((entry) => (
          <button key={entry.slug} type="button" role="tab" aria-selected={entry.slug === project.slug} className={entry.slug === project.slug ? "is-on" : ""} onClick={() => onProject(entry.slug)}>
            {entry.tab}
          </button>
        ))}
      </div>
      <button className="tool-button arch-tool" type="button" aria-label={tf("View all {count} images", { count: figures.length })} onClick={() => setViewer({ index: 0, playing: false })}>
        {icons.images}<span>{tf("{count} images", { count: figures.length })}</span>
      </button>
    </>
  );

  return (
    <AppWindow {...windowProps} id="architecture" title={t("Architecture Projects")} label={t("Architecture projects")} toolbar={toolbar}>
      <div className="arch">
        <nav className="arch-sidebar" aria-label={t("Architecture projects")}>
          <p>{t("Projects")}</p>
          {architectureProjects.map((entry) => {
            const thumb = archImage(`${entry.folder}/${entry.cover}`);
            const current = entry.slug === project.slug;
            return (
              <div key={entry.slug} className={`arch-nav${current ? " is-active" : ""}`}>
                <button type="button" className="arch-nav-project" aria-current={current ? "page" : undefined} onClick={() => (current ? main.current?.scrollTo({ top: 0, behavior: "smooth" }) : onProject(entry.slug))}>
                  <img src={thumb.sm} alt="" loading="lazy" draggable="false" />
                  <span><b>{entry.short}</b><small>{entry.kicker}</small></span>
                </button>
                {current && (
                  <ol className="arch-toc">
                    {entry.sections.map((section, i) => (
                      <li key={section.id}>
                        {(i === 0 || entry.sections[i - 1].group !== section.group) && <span className="arch-toc-group">{section.group}</span>}
                        <button type="button" className={active === section.id ? "is-on" : ""} aria-current={active === section.id ? "location" : undefined} onClick={() => jump(section.id)}>
                          {section.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </nav>

        <article className="arch-main" ref={main} aria-labelledby={`arch-title-${project.slug}`} key={project.slug}>
          <header className="arch-hero">
            <button type="button" className="arch-hero-image" onClick={() => setViewer({ index: Math.max(0, figures.findIndex((f) => f.id === cover.id)), playing: false })} aria-label={tf("Open the {name} images", { name: project.short })}>
              <img src={cover.lg} srcSet={`${cover.sm} 800w, ${cover.lg} ${cover.w}w`} sizes="(max-width: 900px) 100vw, 900px" width={cover.w} height={cover.h} alt={`${project.title}: ${project.kicker}`} draggable="false" />
            </button>
            <div className="arch-intro">
              <p className="arch-kicker">{project.kicker}</p>
              <h2 id={`arch-title-${project.slug}`}>{project.title}</h2>
              <p className="arch-lede">{project.lede}</p>
              <dl className="arch-specs">
                {project.specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
              </dl>
              <div className="arch-body">{project.intro.map((text) => <p key={text}>{text}</p>)}</div>
            </div>
          </header>

          {project.sections.map((section, sectionIndex) => {
            const groupStart = sectionIndex === 0 || project.sections[sectionIndex - 1].group !== section.group;
            number += 1;
            return (
              <section key={section.id} className="arch-section" data-section={section.id} aria-labelledby={`arch-${project.slug}-${section.id}`}>
                {groupStart && <p className="arch-group">{section.group}</p>}
                <div className="arch-section-head">
                  <span className="arch-num">{String(number).padStart(2, "0")}</span>
                  <h3 id={`arch-${project.slug}-${section.id}`}>{section.title}</h3>
                  {section.text.length > 0 && <div className="arch-body">{section.text.map((text) => <p key={text}>{text}</p>)}</div>}
                </div>
                {section.blocks.map((block, blockIndex) => (
                  <Block key={blockIndex} block={block} folder={project.folder} onOpen={open} />
                ))}
              </section>
            );
          })}

          <footer className="arch-next">
            <button type="button" onClick={() => onProject(next.slug)}>
              <img src={archImage(`${next.folder}/${next.cover}`).sm} alt="" loading="lazy" draggable="false" />
              <span><small>{t("Next project")}</small><b>{next.title}</b><em>{next.kicker}</em></span>
              {icons.next}
            </button>
          </footer>
        </article>

        {viewer && <Viewer photos={photos} start={viewer} onClose={() => setViewer(null)} />}
      </div>
    </AppWindow>
  );
}

// A row of figures: full width, a pair, three, a 2×2, or a grid. Each opens the viewer.
// Rows share one frame shape (the middle of their images' shapes): images close to it fill
// the frame, others (boards, plans) sit inside it whole so no label gets cropped.
function Block({ block, folder, onOpen }) {
  const items = block.items.map((item) => {
    const [name, caption] = Array.isArray(item) ? item : [item, null];
    return { ...archImage(`${folder}/${name}`), caption };
  });
  const ratios = items.map((figure) => figure.w / figure.h).sort((a, b) => a - b);
  const frame = ratios[Math.floor(ratios.length / 2)];
  const fit = (figure) => (Math.abs(figure.w / figure.h / frame - 1) < 0.06 ? "cover" : "contain");
  const sizes = block.layout === "full" ? "(max-width: 900px) 100vw, 900px" : "(max-width: 900px) 50vw, 450px";
  return (
    <div className={`arch-block arch-block--${block.layout}${block.tall ? " is-tall" : ""}`} style={{ "--frame": frame.toFixed(3), "--cols": items.length % 4 === 0 ? 4 : 3 }}>
      <div className="arch-figures">
        {items.map((figure) => (
          <figure key={figure.id} className="arch-figure">
            <button type="button" className={`is-${fit(figure)}`} onClick={() => onOpen(figure.id)} aria-label={tf("Enlarge: {name}", { name: figure.caption || block.caption || t("image") })}>
              <img
                src={block.layout === "full" ? figure.lg : figure.sm}
                srcSet={`${figure.sm} 800w, ${figure.lg} ${figure.w}w`}
                sizes={sizes}
                width={figure.w}
                height={figure.h}
                alt={figure.caption || block.caption || ""}
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </button>
            {figure.caption && <figcaption>{figure.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {block.caption && <p className="arch-block-caption">{block.caption}</p>}
    </div>
  );
}
