// Builds public/michael-li-resume.pdf from the site's own About data (src/data/siteContent.js),
// so the downloadable résumé always matches the web Experience tab.
//
//   npm run resume
//
// Needs Google Chrome installed locally (it prints the page to PDF headlessly). The PDF is
// committed; the deploy does not rebuild it. No phone number is ever printed: the site data has
// none, and the script refuses to write a PDF whose text looks like it contains one.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { about } from "../src/data/siteContent.js";
import { contactEmail, linkedinHref } from "../src/data/navigation.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "michael-li-resume.pdf");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SITE = "www.michaelmli.com";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const linkedinShort = linkedinHref.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Michael Li · Résumé</title>
<style>
  @page { size: Letter; margin: 0.42in 0.5in; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 9.1pt/1.3 -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1b1b1a; }
  a { color: inherit; text-decoration: none; }
  header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 6pt; border-bottom: 1.2pt solid #1b1b1a; }
  h1 { margin: 0; font-size: 20pt; line-height: 1; letter-spacing: -0.02em; }
  .title { margin: 4pt 0 0; font-size: 10.5pt; color: #444; }
  .contact { text-align: right; font-size: 9pt; line-height: 1.5; color: #333; }
  .contact b { color: #d2490f; font-weight: 600; }
  .intro { margin: 6pt 0 0; color: #333; }
  h2 { margin: 9pt 0 4pt; font-size: 8.6pt; letter-spacing: 0.12em; text-transform: uppercase; color: #d2490f; }
  .job { margin: 0 0 5pt; break-inside: avoid; }
  .job-head { display: flex; justify-content: space-between; gap: 12pt; }
  .job-head strong { font-size: 10.2pt; }
  .job-head time { flex: none; color: #555; font-size: 9pt; }
  .org { color: #555; font-size: 9pt; }
  ul { margin: 2pt 0 0; padding-left: 12pt; }
  li { margin: 1pt 0; }
  li b { font-weight: 650; }
  .edu { display: flex; justify-content: space-between; gap: 12pt; }
  .skills { display: grid; grid-template-columns: 62pt 1fr; gap: 2.5pt 8pt; margin: 0; }
  .skills dt { font-weight: 650; }
  .skills dd { margin: 0; color: #333; }
</style></head><body>
<header>
  <div><h1>Michael M. Li</h1><p class="title">Product designer · AI product manager</p></div>
  <div class="contact">
    ${esc(about.experience[0].place)}<br>
    <a href="mailto:${esc(contactEmail)}">${esc(contactEmail)}</a><br>
    <a href="${esc(linkedinHref)}">${esc(linkedinShort)}</a><br>
    <a href="https://${SITE}/"><b>${SITE}</b></a>
  </div>
</header>
<p class="intro">${esc(about.intro)}</p>
<h2>Experience</h2>
${about.experience.map((job) => `<section class="job">
  <div class="job-head"><strong>${esc(job.role)}</strong><time>${esc(job.dates)}</time></div>
  <div class="org">${esc(job.org)} · ${esc(job.place)}</div>
  <ul>${job.points.map((p) => `<li>${bold(p)}</li>`).join("")}</ul>
</section>`).join("\n")}
<h2>Education</h2>
<div class="edu"><div><strong>${esc(about.education.school)}</strong> · ${esc(about.education.degree)}<br><span class="org">${esc(about.education.detail)}</span></div><time class="org">${esc(about.education.dates)}</time></div>
<h2>Skills</h2>
<dl class="skills">${about.skills.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
</body></html>`;

// Privacy guard: nothing that looks like a phone number may reach the PDF.
const text = html.replace(/<[^>]+>/g, " ");
if (/\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/.test(text)) {
  console.error("Refusing to build: the résumé text contains something that looks like a phone number.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "resume-"));
const page = join(dir, "resume.html");
writeFileSync(page, html);
const port = 9300 + Math.floor(Math.random() * 300);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(dir, "profile")}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    await sleep(200);
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const url = targets.find((t) => t.type === "page")?.webSocketDebuggerUrl;
      if (url) ws = new WebSocket(url);
    } catch { /* Chrome still starting */ }
  }
  if (!ws) throw new Error("Chrome did not start");
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable");
  await send("Page.navigate", { url: `file://${page}` });
  await sleep(1200);
  const pages = (await send("Runtime.evaluate", { expression: "Math.ceil(document.body.scrollHeight / (11 * 96 - 96))", returnByValue: true })).result.result.value;
  const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true });
  if (!pdf.result?.data) throw new Error(JSON.stringify(pdf.error || pdf));
  writeFileSync(out, Buffer.from(pdf.result.data, "base64"));
  console.log(`Wrote ${out} (about ${pages} page${pages > 1 ? "s" : ""})`);
  ws.close();
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(dir, { recursive: true, force: true });
}
