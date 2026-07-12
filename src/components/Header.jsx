import { useEffect, useState } from "react";
import { contactHref, navItems } from "../data/navigation.js";

function activeKey(hash = window.location.hash) {
  if (hash.startsWith("#/about")) return "#/about";
  if (hash.startsWith("#/playground")) return "#/playground";
  // Case-study pages belong under "Work".
  return "#/home";
}

export default function Header() {
  const [active, setActive] = useState(() => activeKey());
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onHash = () => setActive(activeKey());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`topbar${scrolled ? " is-scrolled" : ""}`}>
        <nav className="nav" aria-label="Primary navigation">
          <a className="mark" href="#/home" aria-label="Michael Li home">
            <span>ML</span>
            <span className="mark-dot" aria-hidden="true" />
          </a>
          <div className="nav-links">
            {navItems.map((item) => (
              <a
                href={item.href}
                key={item.href}
                className={active === item.href ? "is-active" : ""}
                aria-current={active === item.href ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
            <a className="nav-cta" href={contactHref} target="_blank" rel="noreferrer">Contact</a>
          </div>
        </nav>
      </header>
    </>
  );
}
