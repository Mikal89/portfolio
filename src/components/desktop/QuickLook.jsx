import { useLayoutEffect, useRef, useState } from "react";
import { t } from "../../i18n/index.js";

// Floating preview beside a hovered (or keyboard-focused) project folder.
export default function QuickLook({ peek }) {
  const card = useRef(null);
  const [style, setStyle] = useState(null);
  const item = peek?.item;

  useLayoutEffect(() => {
    if (!peek || !card.current) return;
    const icon = peek.el.getBoundingClientRect();
    const { width, height } = card.current.getBoundingClientRect();
    const onRight = icon.left + icon.width / 2 > window.innerWidth / 2;
    // Leave room for the sheets that fan out of the folder.
    const left = onRight ? icon.left - width - 40 : icon.right + 40;
    setStyle({
      left: Math.max(12, Math.min(window.innerWidth - width - 12, left)),
      top: Math.max(72, Math.min(window.innerHeight - height - 16, icon.top - 24)),
    });
  }, [peek]);

  if (!item || item.kind !== "project") return null;

  return (
    <aside ref={card} className={`quick-look${style ? " is-open" : ""}`} style={style || undefined} aria-hidden="true">
      <div className="quick-look-cover"><img src={item.preview} alt="" /></div>
      <div className="quick-look-body">
        <p className="quick-look-type">{item.meta}</p>
        <h3>{item.headline}</h3>
        <div className="quick-look-chips">
          {item.metrics.map((metric) => <span key={metric}>{metric}</span>)}
        </div>
        <div className="quick-look-foot">
          <span>Role · {item.role}</span>
          <span>{t("Click to open")}</span>
        </div>
      </div>
    </aside>
  );
}
