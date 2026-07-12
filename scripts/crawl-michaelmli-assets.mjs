import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const START_URL = "https://www.michaelmli.com/";
const SITE_ORIGIN = new URL(START_URL).origin;
const OUT_DIR = path.resolve("public/assets/michaelmli");
const MAX_PAGES = 80;

const folders = {
  pages: path.join(OUT_DIR, "pages"),
  text: path.join(OUT_DIR, "text"),
  metadata: path.join(OUT_DIR, "metadata"),
  images: path.join(OUT_DIR, "images"),
  gifs: path.join(OUT_DIR, "gifs"),
  videos: path.join(OUT_DIR, "videos"),
  documents: path.join(OUT_DIR, "documents"),
  other: path.join(OUT_DIR, "other")
};

const visitedPages = new Set();
const queuedPages = [START_URL];
const mediaByUrl = new Map();
const pages = [];
const downloads = [];
const failures = [];

function normalizeUrl(value, base = START_URL) {
  if (!value) {
    return null;
  }

  const decodedValue = value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
    .replace(/^["']+|["']+$/g, "");

  if (decodedValue.startsWith("data:") || decodedValue.startsWith("mailto:") || decodedValue.startsWith("tel:")) {
    return null;
  }

  try {
    const embeddedAbsolute = decodedValue.match(/https?:\/\/[^"'\s)]+/i)?.[0];
    const url = new URL(embeddedAbsolute || decodedValue, base);
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

function isInternalPage(url) {
  const parsed = new URL(url);
  const ext = path.extname(parsed.pathname).toLowerCase();
  return parsed.origin === SITE_ORIGIN && !ext;
}

function slugForUrl(url) {
  const parsed = new URL(url);
  const slug = parsed.pathname
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  return slug || "home";
}

function cleanText(value) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function titleFromHtml(html) {
  return cleanText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
}

function metaContent(html, selector) {
  const regexes = [
    new RegExp(`<meta[^>]+${selector}=["'][^"']+["'][^>]+content=["']([^"']*)["'][^>]*>`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${selector}=["'][^"']+["'][^>]*>`, "i")
  ];

  for (const regex of regexes) {
    const match = html.match(regex);
    if (match) return cleanText(match[1]);
  }

  return "";
}

function uniqueMatches(html, regex, group = 1) {
  return [...html.matchAll(regex)]
    .map((match) => match[group])
    .filter(Boolean);
}

function splitSrcset(srcset) {
  return srcset
    .split(",")
    .map((item) => item.trim().split(/\s+/)[0])
    .filter(Boolean);
}

function collectPageLinks(html, baseUrl) {
  const hrefs = uniqueMatches(html, /<a\b[^>]*href=["']([^"']+)["']/gi);

  for (const href of hrefs) {
    const normalized = normalizeUrl(href, baseUrl);
    if (normalized && isInternalPage(normalized) && !visitedPages.has(normalized) && !queuedPages.includes(normalized)) {
      queuedPages.push(normalized);
    }
  }
}

function addMedia(url, sourcePage, reason = "html") {
  const normalized = normalizeUrl(url, sourcePage);
  if (!normalized) return;

  if (!mediaByUrl.has(normalized)) {
    mediaByUrl.set(normalized, {
      url: normalized,
      sourcePages: new Set(),
      reason
    });
  }

  mediaByUrl.get(normalized).sourcePages.add(sourcePage);
}

function collectMedia(html, baseUrl) {
  const simpleAttrs = [
    /<(?:img|source|video|audio|iframe)\b[^>]*(?:src|poster)=["']([^"']+)["']/gi,
    /<meta\b[^>]*(?:property|name)=["'](?:og:image|twitter:image|og:video|twitter:player)["'][^>]*content=["']([^"']+)["']/gi,
    /<meta\b[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image|og:video|twitter:player)["']/gi
  ];

  for (const regex of simpleAttrs) {
    for (const item of uniqueMatches(html, regex)) {
      addMedia(item, baseUrl);
    }
  }

  const cssUrls = [
    ...uniqueMatches(html, /url\(\s*["']([^"']+)["']\s*\)/gi),
    ...uniqueMatches(html, /url\(\s*([^"')][^)]+)\s*\)/gi)
  ];

  for (const item of cssUrls) {
    addMedia(item, baseUrl, "css-url");
  }

  const srcsets = uniqueMatches(html, /<(?:img|source)\b[^>]*srcset=["']([^"']+)["']/gi);
  for (const srcset of srcsets) {
    for (const item of splitSrcset(srcset)) {
      addMedia(item, baseUrl, "srcset");
    }
  }
}

function extensionFromContentType(contentType) {
  if (contentType.includes("image/jpeg")) return ".jpg";
  if (contentType.includes("image/png")) return ".png";
  if (contentType.includes("image/webp")) return ".webp";
  if (contentType.includes("image/gif")) return ".gif";
  if (contentType.includes("image/svg")) return ".svg";
  if (contentType.includes("video/mp4")) return ".mp4";
  if (contentType.includes("video/webm")) return ".webm";
  if (contentType.includes("application/pdf")) return ".pdf";
  return "";
}

function classifyMedia(url, contentType = "") {
  const parsed = new URL(url);
  const ext = path.extname(parsed.pathname).toLowerCase();
  const type = contentType.toLowerCase();

  if (ext === ".gif" || type.includes("image/gif")) return "gifs";
  if ([".jpg", ".jpeg", ".png", ".webp", ".svg", ".avif"].includes(ext) || type.startsWith("image/")) return "images";
  if ([".mp4", ".webm", ".mov", ".m4v"].includes(ext) || type.startsWith("video/")) return "videos";
  if ([".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx"].includes(ext) || type.includes("application/pdf")) return "documents";
  return "other";
}

function fileNameForMedia(url, contentType) {
  const parsed = new URL(url);
  const ext = path.extname(parsed.pathname) || extensionFromContentType(contentType) || ".bin";
  const base = decodeURIComponent(path.basename(parsed.pathname, path.extname(parsed.pathname)) || parsed.hostname)
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .slice(0, 90);
  const hash = Buffer.from(url).toString("base64url").slice(0, 8);
  return `${base || "asset"}-${hash}${ext.toLowerCase()}`;
}

async function ensureFolders() {
  await Promise.all(Object.values(folders).map((folder) => mkdir(folder, { recursive: true })));
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; MichaelLiPortfolioAssetCrawler/1.0)"
    }
  });

  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.text();
}

async function crawlPages() {
  while (queuedPages.length > 0 && visitedPages.size < MAX_PAGES) {
    const url = queuedPages.shift();
    if (!url || visitedPages.has(url)) continue;

    visitedPages.add(url);

    try {
      const html = await fetchText(url);
      const slug = slugForUrl(url);
      const text = cleanText(html);
      const page = {
        url,
        slug,
        title: titleFromHtml(html),
        description: metaContent(html, "name"),
        ogTitle: metaContent(html, "property"),
        textFile: `text/${slug}.txt`,
        htmlFile: `pages/${slug}.html`,
        metadataFile: `metadata/${slug}.json`,
        textLength: text.length
      };

      pages.push(page);
      await writeFile(path.join(folders.pages, `${slug}.html`), html);
      await writeFile(path.join(folders.text, `${slug}.txt`), `${page.title}\n${url}\n\n${text}\n`);
      await writeFile(path.join(folders.metadata, `${slug}.json`), `${JSON.stringify(page, null, 2)}\n`);

      collectPageLinks(html, url);
      collectMedia(html, url);
      console.log(`Crawled ${url}`);
    } catch (error) {
      failures.push({ url, type: "page", error: error.message });
      console.warn(`Failed page ${url}: ${error.message}`);
    }
  }
}

async function downloadMedia() {
  for (const item of mediaByUrl.values()) {
    try {
      const response = await fetch(item.url, {
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; MichaelLiPortfolioAssetCrawler/1.0)"
        }
      });

      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

      const contentType = response.headers.get("content-type") || "";
      const folderKey = classifyMedia(item.url, contentType);
      const fileName = fileNameForMedia(item.url, contentType);
      const relativePath = `${folderKey}/${fileName}`;
      const buffer = Buffer.from(await response.arrayBuffer());

      await writeFile(path.join(folders[folderKey], fileName), buffer);
      downloads.push({
        url: item.url,
        file: relativePath,
        contentType,
        bytes: buffer.length,
        sourcePages: [...item.sourcePages],
        reason: item.reason
      });
      console.log(`Downloaded ${relativePath}`);
    } catch (error) {
      failures.push({ url: item.url, type: "media", error: error.message, sourcePages: [...item.sourcePages] });
      console.warn(`Failed media ${item.url}: ${error.message}`);
    }
  }
}

async function writeManifest() {
  const manifest = {
    crawledAt: new Date().toISOString(),
    startUrl: START_URL,
    pageCount: pages.length,
    mediaCount: downloads.length,
    failureCount: failures.length,
    folders: Object.fromEntries(Object.entries(folders).map(([key]) => [key, key])),
    pages,
    downloads,
    failures
  };

  await writeFile(path.join(OUT_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

await ensureFolders();
await crawlPages();
await downloadMedia();
await writeManifest();

console.log(`\nDone. Crawled ${pages.length} pages and downloaded ${downloads.length} assets into ${OUT_DIR}.`);
if (failures.length) {
  console.log(`${failures.length} items failed; see public/assets/michaelmli/manifest.json.`);
}
