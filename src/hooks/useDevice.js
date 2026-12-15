import { useSyncExternalStore } from "react";

// Which system the site dresses up as: macOS on desktops, iPadOS on tablets, iOS on phones.
// Phones: narrow screens, or a short touch screen held sideways.
const PHONE = "(max-width: 743px), (max-height: 500px) and (pointer: coarse) and (max-width: 1000px)";
// Tablets: between phone and a desktop big enough for the free-form desk, or any large touch screen.
const TABLET = "(min-width: 744px) and (max-width: 959px), (min-width: 744px) and (max-width: 1400px) and (hover: none) and (pointer: coarse)";

export function deviceNow() {
  if (typeof window === "undefined") return "desktop";
  if (window.matchMedia(PHONE).matches) return "phone";
  if (window.matchMedia(TABLET).matches) return "tablet";
  return "desktop";
}

function subscribe(onChange) {
  const lists = [PHONE, TABLET].map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
}

export function useDevice() {
  return useSyncExternalStore(subscribe, deviceNow, () => "desktop");
}
