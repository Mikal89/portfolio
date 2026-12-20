import { localize } from "../i18n/index.js";
// Homepage desktop: which images sit in each folder and where each icon starts.
// Paths are relative (no leading slash) on purpose; see the note in assets.js.
const img = (file) => `assets/michaelmli/images/${file}`;

// Default positions come from defaultLayout() at the bottom of this file.
const desktopProjectsEn = {
  nio: {
    label: "NIO Agent",
    typeShort: "Internship · 7 weeks",
    // Cover crop for the iPhone "Selected work" widget tile.
    tile: img("66dfd48593e153ce8575cfd1-nio-title-p-500-aHR0cHM6.png"),
    preview: img("66dfd48593e153ce8575cfd1-nio-title-p-800-aHR0cHM6.png"),
    sheets: [
      img("66e3a82a12b80c68769ef640-group-2090051287-p-500-aHR0cHM6.png"),
      img("66e3c687105267588df37bbc-nio-2-min-p-500-aHR0cHM6.png"),
      img("66dfd48593e153ce8575cfd1-nio-title-p-500-aHR0cHM6.png"),
    ],
  },
  noteful: {
    label: "Noteful",
    typeShort: "Client · 16 weeks",
    tile: img("6806c389f66ad37470236eb6-noteful-coverpage-p-500-aHR0cHM6.png"),
    preview: img("6806c389f66ad37470236eb6-noteful-coverpage-p-800-aHR0cHM6.png"),
    sheets: [
      img("680820007e6753f330dc6d72-iphone-16-pro-max-625-p-500-aHR0cHM6.png"),
      img("68082007e9bfdbae00d793cf-rhythm-feedback-p-500-aHR0cHM6.png"),
      img("6806c389f66ad37470236eb6-noteful-coverpage-p-500-aHR0cHM6.png"),
    ],
  },
  motionmend: {
    label: "MotionMend",
    typeShort: "Concept film · 6 weeks",
    tile: img("68049c88eed6c111d8a1dd75-start-session-2-p-500-aHR0cHM6.png"),
    preview: img("68049c88eed6c111d8a1dd75-start-session-2-p-800-aHR0cHM6.png"),
    sheets: [
      img("66d93f70fd0706dbee188d71-img-4471-min-p-500-aHR0cHM6.png"),
      img("66d93e745964c5934e6e1a9b-group-77-p-500-aHR0cHM6.png"),
      img("68049c88eed6c111d8a1dd75-start-session-2-p-500-aHR0cHM6.png"),
    ],
  },
  bumble: {
    label: "Bumble Spots",
    typeShort: "Class concept · 5 weeks",
    tile: img("66ccd2d2768b6f25bb7ebdf0-slide-16-9-5-p-500-aHR0cHM6.png"),
    preview: img("66ccd2d2768b6f25bb7ebdf0-slide-16-9-5-p-800-aHR0cHM6.png"),
    sheets: [
      img("bumble-desktop-explore.png"),
      img("bumble-desktop-match.png"),
      img("66ccd2d2768b6f25bb7ebdf0-slide-16-9-5-p-500-aHR0cHM6.png"),
    ],
  },
};

const desktopExtrasEn = [
  {
    id: "playground",
    kind: "app",
    title: "Playground",
    meta: "App",
    href: "#/playground",
    tags: ["Architecture", "Photography", "Visual design", "3D", "Motion"],
    sheets: [
      img("680941265e2ae1b25cb82b78-img-3918-p-500-aHR0cHM6.jpg"),
      img("68094125bc30272c5d1ccf96-img-5804-p-500-aHR0cHM6.jpg"),
      img("67cf78c3e0e1425f9291ae43-img-8982-p-500-aHR0cHM6.jpg"),
      img("68094124192ffc58f755b145-img-6193-p-500-aHR0cHM6.jpg"),
      img("68094260d332683d5b68a15b-img-8528-1-p-500-aHR0cHM6.jpg"),
    ],
  },
  {
    id: "architecture",
    kind: "app",
    title: "Architecture Projects",
    meta: "App",
    href: "#/architecture",
    headline: "Three CMU studio projects: a woven shelter in Nepal, a theatre in Pittsburgh, and a culinary school at the edge of Frick Park.",
    tags: ["Architecture", "Studio", "CMU", "Models", "Drawings", "Shelter", "Theatre", "Culinary institute", "Nepal", "Pittsburgh"],
  },
  {
    id: "about",
    kind: "photo",
    title: "about-me.jpg",
    meta: "Photo",
    href: "#/about",
    tags: ["About", "HCI", "Product management", "Resume"],
    caption: "hi, I’m Michael",
    image: img("67cf7327afb515b1e954a784-profile3-p-800-aHR0cHM6.png"),
  },
];

// Desktop wallpapers. tone picks light or dark labels, widgets, and menu bar.
const wallpapersEn = [
  { id: "studio", name: "Studio", tone: "light" },
  { id: "ember", name: "Ember", tone: "dark" },
  { id: "graphite", name: "Graphite", tone: "dark" },
];

// Widgets on the left of the desktop. size: "small" (1×1), "medium" (2×1) or "large" (2×2).
// The profile card comes first so it keeps the top-left slot when saved layouts are refitted.
// Two columns wide on most desks, leaving the middle for the intro collage. (The "Now" widget
// is iPhone and iPad only: on the desktop the profile card and collage say the same thing.)
export const widgets = [
  { id: "profile", size: "medium", slot: [0, 0] },
  { id: "resume", size: "small", slot: [0, 1] },
  { id: "time", size: "small", slot: [1, 1] },
  { id: "lighttable", size: "large", slot: [0, 2] },
];

const nowItemsEn = [
  { label: "AI Product Manager", detail: "Noark Electric" },
  { label: "UI/UX intern", detail: "NIO · in-vehicle AI" },
  { label: "CMU", detail: "HCI, information systems, architecture" },
  { label: "Dallas, TX", detail: "Product design · AI PM", accent: true },
];

const ICON = { width: 170, height: 176 };
const TOP = 18;

// Widgets live on a grid, like macOS desktop widgets: small = 1 cell, medium = 2 cells wide,
// large = 2 cells wide and 2 tall.
export const WIDGET_GRID = { left: 24, top: TOP, cell: 164, gap: 16, bottomClear: 84 };
const STEP = WIDGET_GRID.cell + WIDGET_GRID.gap;
const SPANS = { small: [1, 1], medium: [2, 1], large: [2, 2] };
// [columns, rows] a widget covers.
const widgetSpan = (id) => SPANS[widgets.find((w) => w.id === id)?.size] || SPANS.small;
const cellsOf = ([col, row], [cols, rows]) => Array.from({ length: cols * rows }, (_, i) => `${col + (i % cols)},${row + Math.floor(i / cols)}`);
export const isWidget = (id) => widgets.some((w) => w.id === id);

const gridSize = (width, height) => ({
  cols: Math.max(2, Math.floor((width - WIDGET_GRID.left + WIDGET_GRID.gap) / STEP)),
  rows: Math.max(1, Math.floor((height - TOP - WIDGET_GRID.bottomClear + WIDGET_GRID.gap) / STEP)),
});
const cellOf = ([x, y], width, height) => [(x * width - WIDGET_GRID.left) / STEP, (y * height - TOP) / STEP];
const cellPosition = ([col, row], width, height) => [(WIDGET_GRID.left + col * STEP) / width, (TOP + row * STEP) / height];

// Nearest free grid slot for one widget, given where the others already sit.
// maxCols keeps widgets in the columns left of the folders; if they don't all fit there,
// the search widens to the whole desk, then below its bottom edge, rather than stacking.
export function snapWidget(layout, id, width, height, maxCols = Infinity) {
  const size = gridSize(width, height);
  const taken = new Set();
  widgets.forEach((w) => {
    if (w.id === id || !layout[w.id]) return;
    cellsOf(cellOf(layout[w.id], width, height).map(Math.round), widgetSpan(w.id)).forEach((cell) => taken.add(cell));
  });
  const span = widgetSpan(id);
  const [wantCol, wantRow] = cellOf(layout[id], width, height);
  let best = null;
  const areas = [[Math.max(span[0], Math.min(size.cols, maxCols)), size.rows], [size.cols, size.rows], [size.cols, size.rows + 4]];
  for (const [cols, rows] of areas) {
    for (let row = 0; row <= rows - span[1]; row += 1) {
      for (let col = 0; col <= cols - span[0]; col += 1) {
        if (cellsOf([col, row], span).some((cell) => taken.has(cell))) continue;
        const distance = Math.hypot(col - wantCol, row - wantRow);
        if (!best || distance < best.distance) best = { col, row, distance };
      }
    }
    if (best) break;
  }
  const slot = best ? [best.col, best.row] : [Math.max(0, Math.round(wantCol)), Math.max(0, Math.round(wantRow))];
  return { position: cellPosition(slot, width, height), box: { left: WIDGET_GRID.left + slot[0] * STEP, top: TOP + slot[1] * STEP, width: span[0] * STEP - WIDGET_GRID.gap, height: span[1] * STEP - WIDGET_GRID.gap } };
}

// Snap every widget onto the grid in order, so stored free positions become tidy slots.
export function snapAllWidgets(layout, width, height, maxCols) {
  const next = { ...layout };
  widgets.forEach(({ id }) => { delete next[id]; });
  widgets.forEach(({ id }) => {
    if (!layout[id]) return;
    next[id] = layout[id];
    next[id] = snapWidget(next, id, width, height, maxCols).position;
  });
  return next;
}

// Fit a layout to the current desk size, so nothing ends up stacked after a resize.
// Folders stay where they were put unless that lands on another folder (positions are
// clamped onto a smaller desk); then they take the nearest free spot in the folder grid.
// Widgets then snap into the grid columns left of the folders.
export function fitLayout(layout, width, height, iconIds) {
  const next = { ...layout };
  const placed = [];
  const clash = (a, b) => Math.abs(a[0] - b[0]) < ICON.width * 0.85 && Math.abs(a[1] - b[1]) < ICON.height * 0.75;
  const rows = Math.max(1, Math.floor((height - TOP - 110) / ICON.height));
  const cols = Math.max(1, Math.floor((width - 20) / ICON.width));
  const slots = [];
  for (let col = 0; col < cols; col += 1) for (let row = 0; row < rows; row += 1) slots.push([width - 20 - (col + 1) * ICON.width, TOP + row * ICON.height]);
  iconIds.forEach((id) => {
    if (!next[id]) return;
    let point = [next[id][0] * width, next[id][1] * height];
    if (placed.some((other) => clash(other, point))) {
      const free = slots
        .filter((slot) => !placed.some((other) => clash(other, slot)))
        .sort((a, b) => Math.hypot(a[0] - point[0], a[1] - point[1]) - Math.hypot(b[0] - point[0], b[1] - point[1]))[0];
      if (free) point = free;
    }
    placed.push(point);
    next[id] = [point[0] / width, point[1] / height];
  });
  // Folders dragged out into the middle of the desk don't squeeze the widget columns.
  const edge = placed.map(([x]) => x).filter((x) => x > width * 0.4);
  const folderLeft = edge.length ? Math.min(...edge) : width;
  const maxCols = Math.floor((folderLeft - 40 - WIDGET_GRID.left + WIDGET_GRID.gap) / STEP);
  return snapAllWidgets(next, width, height, maxCols);
}

// Saved layouts are stored in pixels anchored to the nearest edge: folders measure from the
// right edge (where they live), widgets and the note from the left. A layout saved in a narrow
// window then still sits right when reopened wide, instead of stretching across the desk.
export const WINDOW_IDS = new Set(["finder", "playground-window", "about-window", "architecture-window"]);
const anchoredRight = (id) => !isWidget(id) && id !== "note";
export function toAnchored(layout, width, height) {
  const out = {};
  Object.entries(layout).forEach(([id, position]) => {
    if (WINDOW_IDS.has(id) || !position) return;
    const [x, y] = [position[0] * width, position[1] * height];
    // The sticky note scales with the desk so it keeps covering the easter egg underneath.
    if (id === "note") out[id] = { fx: +position[0].toFixed(4), fy: +position[1].toFixed(4) };
    else out[id] = anchoredRight(id) ? { r: Math.round(width - x), y: Math.round(y) } : { x: Math.round(x), y: Math.round(y) };
  });
  return out;
}
export function fromAnchored(saved, width, height) {
  const out = {};
  Object.entries(saved || {}).forEach(([id, point]) => {
    if (!point || typeof point !== "object" || Array.isArray(point)) return;
    if ("fx" in point) { out[id] = [point.fx, point.fy]; return; }
    const size = anchoredRight(id) ? ICON : { width: 170, height: 120 };
    const x = "r" in point ? width - point.r : point.x;
    out[id] = [
      Math.min(Math.max(0, width - size.width), Math.max(0, x)) / width,
      Math.min(Math.max(0, height - size.height), Math.max(0, point.y)) / height,
    ];
  });
  return out;
}

// Hand-tuned nudges (px) so the default folders look dropped there, not filed.
const SCATTER = [[-14, 6], [30, -4], [-34, 22], [18, 34], [-6, -10], [40, 18], [-24, 30], [12, -8]];

// Default positions as [x, y] fractions of the desktop area (below the menu bar).
// Folders sit loosely down the right edge; "tidy" lines them up in strict columns (Clean up).
export function defaultLayout(width, height, iconIds, { only, tidy = false } = {}) {
  const layout = {};
  const rows = Math.max(1, Math.floor((height - TOP - 110) / ICON.height));
  if (!only || only === "icons") {
    iconIds.forEach((id, index) => {
      const col = Math.floor(index / rows);
      const row = index % rows;
      const [dx, dy] = tidy ? [0, 0] : SCATTER[index % SCATTER.length];
      const x = Math.min(width - ICON.width - 4, Math.max(0, width - 20 - (col + 1) * (ICON.width + (tidy ? 0 : 14)) + dx));
      const y = Math.min(height - ICON.height - 90, Math.max(4, TOP + row * ICON.height + dy));
      layout[id] = [x / width, y / height];
    });
  }
  if (!only || only === "widgets") {
    // Keep widgets in the columns left of the folders, so narrow desks don't overlap.
    const iconCols = Math.ceil(iconIds.length / rows) || 0;
    const iconsLeft = width - 20 - iconCols * (ICON.width + 14) - 40;
    const { rows: gridRows } = gridSize(width, height);
    const maxCols = Math.max(1, Math.floor((iconsLeft - WIDGET_GRID.left + WIDGET_GRID.gap) / STEP));
    const taken = new Set();
    const fits = ([col, row], span) => col + span[0] <= maxCols && row + span[1] <= gridRows && !cellsOf([col, row], span).some((cell) => taken.has(cell));
    widgets.forEach(({ id, slot }) => {
      const span = widgetSpan(id);
      let place = fits(slot, span) ? slot : null;
      for (let row = 0; !place && row <= gridRows - span[1]; row += 1) {
        for (let col = 0; !place && col <= maxCols - span[0]; col += 1) if (fits([col, row], span)) place = [col, row];
      }
      place = place || slot;
      cellsOf(place, span).forEach((cell) => taken.add(cell));
      layout[id] = cellPosition(place, width, height);
    });
    layout.note = [0.47, 0.58];
  }
  layout.finder = [Math.max(0, (width - 860) / 2) / width, 52 / height];
  // App windows (not persisted): Playground fills most of the desk, About is a compact panel.
  const photosWidth = Math.min(1180, width - 48);
  layout["playground-window"] = [Math.max(0, (width - photosWidth) / 2) / width, 14 / height];
  layout["architecture-window"] = [Math.max(0, (width - Math.min(1120, width - 48)) / 2 + 28) / width, 28 / height];
  layout["about-window"] = [Math.max(0, (width - 700) / 2) / width, Math.max(14, (height - 600) / 2.4) / height];
  return layout;
}

// Each case study's accent, as on its page; used for its app icon and list rows.
export const projectAccents = {
  nio: "#11134d",
  noteful: "#1f6b61",
  motionmend: "#b74f49",
  bumble: "#f2c230",
};

// Shown in the visitor's language (src/i18n).
export const desktopProjects = localize(desktopProjectsEn);
export const desktopExtras = localize(desktopExtrasEn);
export const wallpapers = localize(wallpapersEn);
export const nowItems = localize(nowItemsEn);
