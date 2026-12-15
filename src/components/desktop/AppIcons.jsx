import { useId } from "react";

// App icons for the site's own apps, drawn to sit with the dock's other tiles (squircle,
// full-bleed art, soft light from above). Each fills a 64×64 box; the tile clips the corners.

// Architecture: an isometric house on drafting paper, orange roof, with a dimension line.
function ArchitectureIcon() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="app-art" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdfaf3" />
          <stop offset="1" stopColor="#e9e1cf" />
        </linearGradient>
        <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8f52" />
          <stop offset="1" stopColor="#ff4d00" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${id}-paper)`} />
      <path d="M0 8H64M0 24H64M0 40H64M0 56H64M8 0V64M24 0V64M40 0V64M56 0V64" stroke="#e0d6c2" strokeWidth=".5" fill="none" />
      <path d="M0 16H64M0 32H64M0 48H64M16 0V64M32 0V64M48 0V64" stroke="#d3c6ad" strokeWidth=".7" fill="none" />
      {/* walls */}
      <path d="M32 52 14.7 42V30L32 40Z" fill="#ffffff" stroke="#16161a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 52 49.3 42V30L32 40Z" fill="#efe8da" stroke="#16161a" strokeWidth="1.5" strokeLinejoin="round" />
      {/* gable end and roof */}
      <path d="M32 40 49.3 30 40.65 25Z" fill="#e4dbc9" stroke="#16161a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 40 14.7 30 23.35 15 40.65 25Z" fill={`url(#${id}-roof)`} stroke="#16161a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M23.35 15 32 20 49.3 30" fill="none" stroke="#16161a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      {/* a door, and a dimension line along the left wall */}
      <path d="M24.5 46.3v-6.2l3.4 2v6.2" fill="none" stroke="#16161a" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M30 55.6 12.7 45.6M29.3 57.2l1.4-2.6M12 47.2l1.4-2.6" fill="none" stroke="#ff4d00" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

// Playground: two prints tossed on a sunset sky, the front one a little landscape.
function PlaygroundIcon() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="app-art" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fbcff" />
          <stop offset=".62" stopColor="#c9d8ff" />
          <stop offset="1" stopColor="#ffd2b3" />
        </linearGradient>
        <linearGradient id={`${id}-dusk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb07a" />
          <stop offset="1" stopColor="#ff4d00" />
        </linearGradient>
        <linearGradient id={`${id}-field`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd7c4" />
          <stop offset="1" stopColor="#6f9c88" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" floodColor="#1d2a4a" floodOpacity=".28" />
        </filter>
      </defs>
      <rect width="64" height="64" fill={`url(#${id}-sky)`} />
      <g transform="rotate(-13 26 31)" filter={`url(#${id}-shadow)`}>
        <rect x="11" y="13" width="30" height="35" rx="1.4" fill="#fff" />
        <rect x="14" y="16" width="24" height="23" fill={`url(#${id}-field)`} />
        <path d="M14 33c5-4 9-5 13-2s7 2 11-1v9H14Z" fill="#4c7465" />
      </g>
      <g transform="rotate(9 37 34)" filter={`url(#${id}-shadow)`}>
        <rect x="22" y="16" width="30" height="35" rx="1.4" fill="#fff" />
        <rect x="25" y="19" width="24" height="23" fill={`url(#${id}-dusk)`} />
        <circle cx="42" cy="26" r="3.6" fill="#fff3dc" />
        <path d="M25 42 32 32.5l4.5 5 3.5-3.5 9 8Z" fill="#1b1b22" />
      </g>
    </svg>
  );
}

// About: an ID badge on a lanyard clip, with a portrait and name lines.
function AboutIcon() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="app-art" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34343b" />
          <stop offset="1" stopColor="#111114" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd7bf" />
          <stop offset="1" stopColor="#ffb183" />
        </linearGradient>
        <clipPath id={`${id}-card`}><rect x="11" y="19" width="42" height="31" rx="4" /></clipPath>
        <clipPath id={`${id}-photo`}><circle cx="23" cy="34" r="6.5" /></clipPath>
      </defs>
      <rect width="64" height="64" fill={`url(#${id}-bg)`} />
      <path d="M26 2 30 15M38 2 34 15" stroke="#ff4d00" strokeWidth="3" strokeLinecap="round" fill="none" />
      <rect x="27.5" y="13" width="9" height="8.5" rx="2" fill="#c8c8cf" />
      <g clipPath={`url(#${id}-card)`}>
        <rect x="11" y="19" width="42" height="31" fill="#fff" />
        <rect x="11" y="45" width="42" height="5" fill="#ff4d00" />
      </g>
      <rect x="28" y="22" width="8" height="1.8" rx=".9" fill="#d6d6dc" />
      <circle cx="23" cy="34" r="6.5" fill={`url(#${id}-face)`} />
      <g clipPath={`url(#${id}-photo)`}>
        <circle cx="23" cy="32.2" r="2.6" fill="#16161a" />
        <path d="M16.5 41.5c.6-3.6 3.3-5.6 6.5-5.6s5.9 2 6.5 5.6Z" fill="#16161a" />
      </g>
      <rect x="32.5" y="29.5" width="15" height="2.8" rx="1.4" fill="#16161a" />
      <rect x="32.5" y="34.6" width="11" height="2" rx="1" fill="#b9b9c1" />
      <rect x="32.5" y="38.6" width="13" height="2" rx="1" fill="#b9b9c1" />
    </svg>
  );
}

const icons = { architecture: ArchitectureIcon, playground: PlaygroundIcon, about: AboutIcon };

export default function AppIcon({ id }) {
  const Icon = icons[id];
  return Icon ? <Icon /> : null;
}

export const hasAppIcon = (id) => Boolean(icons[id]);
