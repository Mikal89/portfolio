import { useEffect, useState } from "react";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import { projectAccents } from "../../data/desktop.js";
import AppWindow from "./AppWindow.jsx";
import { t } from "../../i18n/index.js";

const matches = (q) => (p) => [p.title, p.meta, p.role, p.headline, ...p.tags].join(" ").toLowerCase().includes(q);
const pad = (n) => String(n).padStart(2, "0");

// "Selected work": the plain, scannable list of case studies, and nothing else (no sidebar
// of other places), so every row does the same thing: open that case study. Drawn like a case-study window
// (paper body, the same toolbar with breadcrumb), so opening a row feels like opening that page.
export default function FinderWindow({ projects, position, z, deskRef, onMove, onLift, onOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const { ref, dragging, dragProps } = useFreeDrag({ id: "finder", position, deskRef, onMove, onLift, handle: ".finder-titlebar" });
  const q = query.trim().toLowerCase();
  const rows = q ? projects.filter(matches(q)) : projects;

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [ref]);

  return (
    <section
      ref={ref}
      className={`finder${dragging ? " is-dragging" : ""}${zoomed ? " is-zoomed" : ""}`}
      style={zoomed ? { zIndex: z } : { left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, zIndex: z }}
      role="dialog"
      aria-label={t("Selected work")}
      tabIndex={-1}
      data-desk-item
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      {...dragProps}
    >
      <div className="finder-titlebar">
        <span className="finder-lights" data-no-drag>
          <button type="button" className="light light--close" onClick={onClose} aria-label={t("Close window")} />
          <button type="button" className="light light--min" onClick={onClose} aria-label={t("Minimize window")} />
          <button type="button" className="light light--zoom" onClick={() => setZoomed((v) => !v)} aria-label={zoomed ? t("Restore window size") : t("Zoom window")} />
        </span>
        <nav className="case-crumbs" aria-label={t("Breadcrumb")} data-no-drag>
          <button type="button" onClick={onClose}>{t("Desktop")}</button>
          <span aria-hidden="true">›</span>
          <b aria-current="page">{t("Work")}</b>
        </nav>
        <span className="finder-count">{rows.length} of {projects.length}</span>
        <label className="finder-search" data-no-drag>
          <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search")} aria-label={t("Filter projects")} />
        </label>
      </div>
      <div className="finder-body">
        <div className="finder-main">
          <header className="finder-head">
            <p>{t("Selected work")}</p>
            <h2>{t("Case studies")}</h2>
          </header>
          <div className="finder-list" role="list">
            {rows.map((project) => (
              <a
                key={project.id}
                role="listitem"
                className="finder-row"
                href={project.href}
                style={{ "--row-accent": projectAccents[project.id] }}
                data-no-drag
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey) return;
                  event.preventDefault();
                  onOpen(project, event.currentTarget.querySelector("img"));
                }}
              >
                <span className="finder-index">{pad(projects.indexOf(project) + 1)}</span>
                <span className="finder-thumb"><img src={project.preview} alt="" draggable="false" /></span>
                <span className="finder-copy">
                  <b>{project.title}</b>
                  <small>{project.headline}</small>
                </span>
                <span className="finder-meta">
                  <span>{project.meta}</span>
                  <span>{project.role}</span>
                </span>
                <span className="finder-open">{t("Open")} <span aria-hidden="true">→</span></span>
              </a>
            ))}
          </div>
          {!rows.length && <p className="finder-empty">No projects match “{query}”.</p>}
        </div>
      </div>
    </section>
  );
}

const chevron = <svg className="ios-chevron" viewBox="0 0 8 14" aria-hidden="true"><path d="m1 1 6 6-6 6" /></svg>;

// The same list on iPhone and iPad: a full-screen app. iPhone shows grouped rows, iPad cards.
// It lists case studies only: every row opens one, nothing here opens a different app.
export function WorkApp({ projects, onOpen, device, ...windowProps }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = q ? projects.filter(matches(q)) : projects;

  return (
    <AppWindow {...windowProps} device={device} id="work" title={t("Selected Work")} label={t("Selected work")}>
      <div className="ios-work">
        <div className="ios-work-main">
          <label className="ios-search">
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search case studies")} aria-label={t("Search case studies")} />
          </label>

          <p className="ios-section-label">{t("Case studies")}</p>
          <div className="ios-work-list" role="list">
            {rows.map((project) => (
              <a
                key={project.id}
                role="listitem"
                className="ios-work-row"
                href={project.href}
                style={{ "--row-accent": projectAccents[project.id] }}
                onClick={(event) => { event.preventDefault(); onOpen(project, event.currentTarget.querySelector("img")); }}
              >
                <span className="ios-work-thumb"><img src={project.preview} alt="" /></span>
                <span className="ios-work-copy">
                  <b>{project.title}</b>
                  <small>{project.meta} · {project.role}</small>
                  <span>{project.headline}</span>
                </span>
                {chevron}
              </a>
            ))}
            {!rows.length && <p className="ios-empty">No case studies match “{query}”.</p>}
          </div>

        </div>
      </div>
    </AppWindow>
  );
}
