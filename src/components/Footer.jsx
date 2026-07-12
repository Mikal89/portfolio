import { caseStudies } from "../data/siteContent.js";
import { contactHref, navItems } from "../data/navigation.js";
import { casePath } from "../utils/router.js";

export default function Footer() {
  return (
    <footer className="footer studio-footer">
      <div className="footer-main">
        <p>Have a product problem worth untangling?</p>
        <a className="footer-cta" href={contactHref} target="_blank" rel="noreferrer">Let’s make it clear <span aria-hidden="true">↗</span></a>
      </div>
      <div className="footer-directory">
        <div className="footer-links">
          <p>Pages</p>
          {navItems.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
        </div>
        <div className="footer-links">
          <p>Selected work</p>
          {caseStudies.map((project) => <a key={project.slug} href={casePath(project.slug)}>{project.shortTitle}</a>)}
        </div>
      </div>
      <div className="footer-bottom"><span>Michael Li · Product designer / AI PM</span><span>Chicago · 2026</span></div>
    </footer>
  );
}
