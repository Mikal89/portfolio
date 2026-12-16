import { useCallback, useEffect, useState } from "react";
import { about } from "../../data/siteContent.js";
import { assetSources } from "../../data/assets.js";
import { contactEmail, emailHref, linkedinHref, resumePdf } from "../../data/navigation.js";
import { aboutPath, casePath, parseRoute } from "../../utils/router.js";
import CopyEmail from "../shared/CopyEmail.jsx";
import AppWindow from "./AppWindow.jsx";
import { isZh, t, tf } from "../../i18n/index.js";

// Official logos, from each organisation's own site (see public/assets/michaelmli/images/logos).
const logoSrc = (file) => `assets/michaelmli/images/logos/${file}`;
function RoleMark({ id, mark, logo }) {
  return (
    <span className={`about-role-mark about-role-mark--${id}${logo ? " has-logo" : ""}`} aria-hidden="true">
      {logo ? <img src={logoSrc(logo)} alt="" loading="lazy" decoding="async" /> : mark}
    </span>
  );
}

export const aboutTabs = [
  { id: "overview", label: t("Overview") },
  { id: "experience", label: t("Experience") },
  { id: "principles", label: t("How I work") },
  { id: "contact", label: t("Contact") },
];

const tabFromHash = () => {
  const { page, slug } = parseRoute();
  return page === "about" && aboutTabs.some((entry) => entry.id === slug) ? slug : null;
};

// The open tab follows the address (#/about/experience), so links can open a tab directly
// and switching tabs leaves a shareable address without adding history entries.
export function useAboutTab() {
  const [tab, setTabState] = useState(() => tabFromHash() || "overview");
  useEffect(() => {
    const onHash = () => { const next = tabFromHash(); if (next) setTabState(next); else if (parseRoute().page === "about") setTabState("overview"); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const setTab = useCallback((next) => {
    setTabState(next);
    if (parseRoute().page === "about") window.history.replaceState(null, "", aboutPath(next));
  }, []);
  return [tab, setTab];
}

const specs = [
  [t("Now"), t("AI Product Manager, Noark Electric")],
  [isZh ? "此前" : "Before", t("UI/UX intern, NIO · in-vehicle AI")],
  [t("Training"), t("CMU · HCI, information systems, architecture")],
  [t("Based in"), t("Dallas, TX")],
];

// Where each step of the path can be seen in the work.
const caseLabels = { nio: t("NIO Agent case study"), noteful: t("Noteful case study") };

// "**Led** research with **4** educators" → text with <b> runs.
function Emphasis({ text }) {
  return text.split("**").map((part, index) => (index % 2 ? <b key={index}>{part}</b> : part));
}

const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Li;Michael;;;",
  "FN:Michael Li",
  "TITLE:Product designer and AI product manager",
  `EMAIL;TYPE=INTERNET:${contactEmail}`,
  `URL:${linkedinHref}`,
  "URL:https://www.michaelmli.com",
  "ADR;TYPE=HOME:;;;Dallas;TX;;USA",
  "END:VCARD",
].join("\r\n");
const vcardHref = `data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}`;

// About, presented as an "About This Mac"-style window.
export default function AboutApp({ tab, onTab, ...windowProps }) {
  const toolbar = (
    <div className="seg" role="tablist" aria-label={t("About sections")}>
      {aboutTabs.map((entry) => (
        <button
          key={entry.id}
          type="button"
          role="tab"
          id={`about-tab-${entry.id}`}
          aria-selected={tab === entry.id}
          aria-controls="about-panel"
          className={tab === entry.id ? "is-on" : ""}
          onClick={() => onTab(entry.id)}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );

  return (
    <AppWindow {...windowProps} id="about" label={t("About Michael")} toolbar={toolbar}>
      <div className="about-app" id="about-panel" role="tabpanel" aria-labelledby={`about-tab-${tab}`}>
        {tab === "overview" && (
          <div className="about-overview">
            <figure className="about-mac-portrait">
              <img src={assetSources.personal.portrait} alt="Michael Li" />
            </figure>
            <div>
              <h2>Michael Li</h2>
              <p className="about-mac-version">{t("Product designer · AI product manager")}</p>
              <dl className="about-specs">
                {specs.map(([term, value]) => (
                  <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <div className="about-actions">
                <a className="mac-button mac-button--primary" href={emailHref}>{t("Email")}</a>
                <a className="mac-button" href={linkedinHref} target="_blank" rel="noreferrer">LinkedIn ↗</a>
                <a className="mac-button" href={resumePdf} download>{t("Résumé PDF")}</a>
                <button className="mac-button" type="button" onClick={() => onTab("experience")}>{t("More info…")}</button>
              </div>
            </div>
          </div>
        )}

        {tab === "experience" && (
          <div className="about-section about-resume">
            <p className="about-lead">{about.intro}</p>
            <div className="about-actions about-actions--resume">
              <CopyEmail className="mac-button mac-button--primary" />
              <a className="mac-button" href={resumePdf} download>{t("Download PDF")}</a>
              <a className="mac-button" href={linkedinHref} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <ol className="about-roles">
              {about.experience.map((job) => (
                <li className="about-role" key={job.id}>
                  <RoleMark id={job.id} mark={job.mark} logo={job.logo} />
                  <div className="about-role-body">
                    <header>
                      <h3>{job.role}</h3>
                      <time>{job.dates}</time>
                      <p>{job.org} · {job.place}</p>
                    </header>
                    <p className="about-role-context">{job.context}</p>
                    <ul>
                      {job.points.map((point) => <li key={point}><Emphasis text={point} /></li>)}
                    </ul>
                    {job.caseStudy && <a className="about-role-link" href={casePath(job.caseStudy)}>{caseLabels[job.caseStudy]} →</a>}
                  </div>
                </li>
              ))}
            </ol>

            <section className="about-resume-block" aria-labelledby="about-education">
              <h3 id="about-education">{t("Education")}</h3>
              <div className="about-edu">
                <RoleMark id="cmu" mark="CMU" logo="cmu.png" />
                <div>
                  <p><b>{about.education.school}</b> <time>{about.education.dates}</time></p>
                  <p>{about.education.degree}</p>
                  <p className="about-role-context">{about.education.detail}</p>
                </div>
              </div>
            </section>

            <section className="about-resume-block" aria-labelledby="about-skills">
              <h3 id="about-skills">{t("Skills")}</h3>
              <dl className="about-skills">
                {about.skills.map(([group, list]) => (
                  <div key={group}><dt>{group}</dt><dd>{list}</dd></div>
                ))}
              </dl>
            </section>
          </div>
        )}

        {tab === "principles" && (
          <div className="about-principles-grid">
            {about.sections.map(([title, text], index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        )}

        {tab === "contact" && (
          <div className="about-contact">
            <img className="about-contact-avatar" src={assetSources.personal.portrait} alt="" />
            <h2>Michael Li</h2>
            <p className="about-mac-version">{t("Product designer · AI product manager")}</p>
            <dl className="about-specs about-specs--card">
              <div><dt>{t("email")}</dt><dd><a href={emailHref}>{contactEmail}</a></dd></div>
              <div><dt>LinkedIn</dt><dd><a href={linkedinHref} target="_blank" rel="noreferrer">in/michael-m-li ↗</a></dd></div>
              <div><dt>{t("based in")}</dt><dd>{t("Dallas, TX")}</dd></div>
            </dl>
            <div className="about-actions">
              <a className="mac-button mac-button--primary" href={emailHref}>{t("Email me")}</a>
              <CopyEmail className="mac-button" />
              <a className="mac-button" href={vcardHref} download="Michael-Li.vcf">{t("Add to Contacts")}</a>
            </div>
          </div>
        )}

        <p className="about-legal">{tf("™ and © {year} Michael Li. All rights reserved.", { year: new Date().getFullYear() })}</p>
      </div>
    </AppWindow>
  );
}
