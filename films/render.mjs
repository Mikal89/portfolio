// node render.mjs <film-lang ...> [--stills 0.5,1,2 --to dir] [--draft]
import path from "node:path";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const here = import.meta.dirname;
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv.splice(i, 2)[1]; };
const stills = flag("--stills");
const to = flag("--to") || path.join(here, "out");
const draft = argv.includes("--draft");
const full = argv.includes("--full");
const ids = argv.filter((a) => !a.startsWith("--"));
mkdirSync(to, { recursive: true });

const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const shared = { browserExecutable, chromeMode: "chrome-for-testing", logLevel: "error" };
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.jsx"), publicDir: path.join(here, "public") });
const browser = await openBrowser("chrome", shared);
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, ...shared });
  if (stills) {
    for (const s of stills.split(",")) {
      const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
      await renderStill({ composition, serveUrl, frame, scale: full ? 1 : 1 / 3, output: path.join(to, `${id}-${s.padStart(5, "0")}.png`), puppeteerInstance: browser, ...shared });
    }
  } else {
    await renderMedia({ composition, serveUrl, codec: "h264", crf: draft ? 24 : 14, scale: draft ? 1 / 3 : 1, muted: true, everyNthFrame: draft ? 2 : 1, imageFormat: "jpeg", jpegQuality: 95, concurrency: 6, outputLocation: path.join(to, `${id}.mp4`), puppeteerInstance: browser, ...shared });
  }
  console.log("done", id);
}
await browser.close({ silent: true });
process.exit(0);
