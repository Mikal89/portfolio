import { useEffect, useRef, useState } from "react";
import AppIcon from "./AppIcons.jsx";
import { t } from "../../i18n/index.js";

export function searchDesk(items, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items.filter((item) => [item.title, item.headline, item.meta, ...item.tags].join(" ").toLowerCase().includes(q));
}

export default function Spotlight({ items, query, onQuery, onClose, onOpen }) {
  const input = useRef(null);
  const [selected, setSelected] = useState(0);
  const results = searchDesk(items, query);
  const q = query.trim().toLowerCase();

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { setSelected(0); }, [query]);

  const onKeyDown = (event) => {
    if (event.key === "Escape") { event.preventDefault(); onClose(); }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!results.length) return;
      setSelected((index) => (index + (event.key === "ArrowDown" ? 1 : results.length - 1)) % results.length);
    }
    if (event.key === "Enter" && results[selected]) {
      event.preventDefault();
      onOpen(results[selected]);
    }
  };

  return (
    <div className="spotlight" role="dialog" aria-label={t("Search work")}>
      <input
        ref={input}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={t("Search work by skill: AI, design system, medical…")}
        aria-label={t("Search work by skill or topic")}
        aria-controls="spotlight-results"
        aria-activedescendant={results[selected] ? `spotlight-${results[selected].id}` : undefined}
        autoComplete="off"
        role="combobox"
        aria-expanded={results.length > 0}
      />
      <div className="spotlight-results" id="spotlight-results" role="listbox">
        {!q && <p className="spotlight-hint">{t("Try: AI · design system · medical · voice")}</p>}
        {q && !results.length && <p className="spotlight-hint">{t("No work matches that. Try AI or design system.")}</p>}
        {results.map((item, index) => (
          <a
            key={item.id}
            id={`spotlight-${item.id}`}
            role="option"
            aria-selected={index === selected}
            className={`spotlight-row${index === selected ? " is-selected" : ""}`}
            href={item.href}
            onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index)}
            onClick={(event) => { event.preventDefault(); onOpen(item); }}
          >
            {item.kind === "app" ? <span className="spotlight-app"><AppIcon id={item.id} /></span> : <img src={item.preview || item.sheets?.[0] || item.image} alt="" />}
            <span>
              <b>{item.title}</b>
              <small>{item.tags.find((tag) => tag.toLowerCase().includes(q)) || item.meta}</small>
            </span>
            <span className="spotlight-enter" aria-hidden="true">{index === selected ? "↵" : ""}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
