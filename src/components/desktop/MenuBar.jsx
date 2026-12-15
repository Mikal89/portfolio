import { useEffect, useRef, useState } from "react";
import { lang, languages, locale, setLanguage, t } from "../../i18n/index.js";

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

// menus: [{ id, label, bold?, items: [{ label, onSelect?, href?, external?, checked?, shortcut? } | "separator"] }]
export default function MenuBar({ menus, onSearch }) {
  const [open, setOpen] = useState(null);
  const bar = useRef(null);
  const now = useClock();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => { if (!bar.current.contains(event.target)) setOpen(null); };
    const onKey = (event) => { if (event.key === "Escape") setOpen(null); };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const date = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" }).format(now);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(now);

  return (
    <header className="menubar" ref={bar}>
      <nav className="menubar-menus" aria-label={t("Desktop menu")}>
        {menus.map((menu) => (
          <div className="menubar-menu" key={menu.id}>
            <button
              type="button"
              className={`${menu.bold ? "is-bold" : ""}${menu.mark ? " is-mark" : ""}${open === menu.id ? " is-open" : ""}`}
              aria-haspopup="menu"
              aria-expanded={open === menu.id}
              aria-label={menu.mark ? t("Michael Li menu") : undefined}
              onClick={() => setOpen((current) => (current === menu.id ? null : menu.id))}
              onPointerEnter={() => open && setOpen(menu.id)}
            >
              {menu.mark ? <span className="menubar-mark" aria-hidden="true">ML<i /></span> : menu.label}
            </button>
            {open === menu.id && (
              <div className="menubar-dropdown" role="menu">
                {menu.items.map((item, index) => {
                  if (item === "separator") return <hr key={`sep-${index}`} />;
                  const content = (
                    <>
                      <span className="menu-check" aria-hidden="true">{item.checked ? "✓" : ""}</span>
                      <span className="menu-label">{item.label}</span>
                      {item.shortcut && <kbd>{item.shortcut}</kbd>}
                    </>
                  );
                  const close = () => setOpen(null);
                  return item.href ? (
                    <a key={item.label} role="menuitem" href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noreferrer" : undefined}
                      onClick={(event) => { close(); if (item.onSelect) { event.preventDefault(); item.onSelect(); } }}>
                      {content}
                    </a>
                  ) : (
                    <button key={item.label} type="button" role="menuitem" onClick={() => { close(); item.onSelect?.(); }}>{content}</button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="menubar-status">
        {/* Language, like the macOS input menu: the current language's short name, with the choices below. */}
        <div className="menubar-menu menubar-lang">
          <button
            type="button"
            className={`menubar-lang-button${open === "lang" ? " is-open" : ""}`}
            aria-haspopup="menu"
            aria-expanded={open === "lang"}
            aria-label={`${t("Language")}: ${languages.find((entry) => entry.id === lang).label}`}
            onClick={() => setOpen((current) => (current === "lang" ? null : "lang"))}
          >
            <span aria-hidden="true">{languages.find((entry) => entry.id === lang).short}</span>
          </button>
          {open === "lang" && (
            <div className="menubar-dropdown menubar-dropdown--end" role="menu">
              {languages.map((entry) => (
                <button key={entry.id} type="button" role="menuitemradio" aria-checked={entry.id === lang} lang={entry.id === "zh" ? "zh-CN" : "en"}
                  onClick={() => { setOpen(null); setLanguage(entry.id); }}>
                  <span className="menu-check" aria-hidden="true">{entry.id === lang ? "✓" : ""}</span>
                  <span className="menu-label">{entry.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {onSearch && (
          <button type="button" className="menubar-icon" onClick={onSearch} aria-label={t("Search work (⌘K)")}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.6" /><path d="M10.3 10.3 14 14" /></svg>
          </button>
        )}
        <span className="menubar-date">{date}</span>
        <time className="menubar-time">{time}</time>
      </div>
    </header>
  );
}
