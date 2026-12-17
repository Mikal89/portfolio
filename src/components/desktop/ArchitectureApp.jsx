import { architectureProjects, archImage } from "../../data/architecture.js";
import { casePath } from "../../utils/router.js";
import { openFromDesk } from "../../utils/deskTransition.js";
import AppWindow from "./AppWindow.jsx";
import { t, tf } from "../../i18n/index.js";

const spec = (project, term) => project.specs.find(([key]) => key === term)?.[1];
const imageCount = (project) => new Set([
  project.cover,
  ...project.opener.frames.map(([name]) => name),
  ...project.sections.flatMap((section) => section.blocks.flatMap((block) => block.items.map((item) => (Array.isArray(item) ? item[0] : item)))),
]).size;

// Architecture: the three CMU studio projects as folders of their own. Each opens full screen
// as a case-study page (#/case/<slug>), growing out of its cover, and closes back into it.
export default function ArchitectureApp(windowProps) {
  const open = (event, project) => {
    // Let modified clicks (new tab, etc.) behave like a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openFromDesk({ slug: project.slug, href: casePath(project.slug), fromEl: event.currentTarget.querySelector("[data-zoom-source]") });
  };

  const toolbar = <span className="arch-index-count">{tf("{count} studio projects", { count: architectureProjects.length })}</span>;

  return (
    <AppWindow {...windowProps} id="architecture" title={t("Architecture Projects")} label={t("Architecture projects")} toolbar={toolbar}>
      <div className="arch-index">
        <ul className="arch-index-list">
          {architectureProjects.map((project, index) => {
            const cover = archImage(`${project.folder}/${project.cover}`);
            const peeks = project.opener.frames.slice(0, 3).map(([name]) => archImage(`${project.folder}/${name}`));
            return (
              <li key={project.slug}>
                <a className={`arch-card arch-card--${project.slug}`} href={casePath(project.slug)} data-desk-id={project.slug} draggable="false" onClick={(event) => open(event, project)}>
                  <span className="arch-card-art">
                    <img src={cover.sm} srcSet={`${cover.sm} 800w, ${cover.lg} ${cover.w}w`} sizes="(max-width: 700px) 100vw, 360px" alt="" data-zoom-source draggable="false" />
                    <span className="arch-card-peeks" aria-hidden="true">
                      {peeks.map((image) => <img key={image.id} src={image.sm} alt="" loading="lazy" draggable="false" />)}
                    </span>
                  </span>
                  <span className="arch-card-copy">
                    <small>{String(index + 1).padStart(2, "0")} · {project.kicker}</small>
                    <b>{project.title}</b>
                    <span className="arch-card-lede">{project.lede}</span>
                    <span className="arch-card-meta">{[spec(project, t("Term")), tf("{count} images", { count: imageCount(project) })].filter(Boolean).join(" · ")}</span>
                    <em>{project.opener.label} <span aria-hidden="true">→</span></em>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </AppWindow>
  );
}
