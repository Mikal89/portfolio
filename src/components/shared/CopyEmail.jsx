import { useEffect, useRef, useState } from "react";
import { contactEmail, emailHref } from "../../data/navigation.js";
import { t } from "../../i18n/index.js";

// Copies the address instead of relying on mailto, which does nothing for people on webmail.
// Falls back to mailto when the clipboard is unavailable.
export default function CopyEmail({ className = "", label = t("Copy email"), copiedLabel = t("Copied") }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = emailHref;
    }
  };
  return (
    <button type="button" className={`copy-email${copied ? " is-copied" : ""} ${className}`} onClick={copy} title={contactEmail}>
      <span aria-live="polite">{copied ? `${copiedLabel} ✓` : label}</span>
    </button>
  );
}
