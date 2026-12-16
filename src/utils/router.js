export const routes = {
  home: "home",
  about: "about",
  playground: "playground",
  architecture: "architecture",
  case: "case",
  split: "split"
};

export function parseRoute(hash = window.location.hash) {
  const normalized = hash.replace(/^#\/?/, "");
  const [page = routes.home, slug, extra] = normalized.split("/");

  return {
    page: page || routes.home,
    slug,
    // The second case study of an iPad split view (#/split/left/right).
    extra
  };
}

export function aboutPath(tab) {
  return tab && tab !== "overview" ? `#/about/${tab}` : "#/about";
}

export function casePath(slug) {
  return `#/case/${slug}`;
}
