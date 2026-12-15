import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Right-click menu for the empty desktop. items: [{ label, onSelect, checked? } | "separator"]
export default function ContextMenu({ x, y, items, onClose }) {
  const menu = useRef(null);
  const [pos, setPos] = useState({ left: x, top: y });

  useLayoutEffect(() => {
    const { width, height } = menu.current.getBoundingClientRect();
    setPos({ left: Math.min(x, window.innerWidth - width - 8), top: Math.min(y, window.innerHeight - height - 8) });
    menu.current.querySelector("button")?.focus({ preventScroll: true });
  }, [x, y]);

  useEffect(() => {
    const onDown = (event) => { if (!menu.current?.contains(event.target)) onClose(); };
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  return (
    <div ref={menu} className="context-menu menubar-dropdown" role="menu" style={pos}>
      {items.map((item, index) => (item === "separator" ? <hr key={`sep-${index}`} /> : (
        <button key={item.label} type="button" role="menuitem" onClick={() => { onClose(); item.onSelect(); }}>
          <span className="menu-check" aria-hidden="true">{item.checked ? "✓" : ""}</span>
          <span className="menu-label">{item.label}</span>
        </button>
      )))}
    </div>
  );
}
