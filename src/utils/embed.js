// A case study can run inside a pane of the iPad's Split View (an iframe with ?embed=1).
// There it reports what it shows to the page around it instead of leaving the split.
export const embedded = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("embed") && window.parent !== window;

export function tellParent(message) {
  if (!embedded) return;
  window.parent.postMessage({ source: "split-pane", ...message }, window.location.origin);
}
