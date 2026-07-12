export const routes = {
  home: "home",
  about: "about",
  playground: "playground",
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

export function casePath(slug) {
  return `#/case/${slug}`;
}
