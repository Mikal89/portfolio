export const routes = {
  home: "home",
  about: "about",
  playground: "playground",
  architecture: "architecture",
  case: "case"
};

export function parseRoute(hash = window.location.hash) {
  const normalized = hash.replace(/^#\/?/, "");
  const [page = routes.home, slug] = normalized.split("/");

  return {
    page: page || routes.home,
    slug
  };
}

export function aboutPath(tab) {
  return tab && tab !== "overview" ? `#/about/${tab}` : "#/about";
}

export function casePath(slug) {
  return `#/case/${slug}`;
}
