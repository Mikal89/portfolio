# Michael Li Portfolio

React/Vite portfolio site for Michael Li. The site is structured around recruiter-friendly project scanning, full case-study pages, an about page, and a creative playground.

## Project Structure

- `src/App.jsx` handles hash-based page routing.
- `src/components/` contains reusable page and case-study components.
- `src/data/siteContent.js` stores portfolio copy, project metadata, and page content.
- `src/data/assets.js` stores remote media URLs from the current live portfolio.
- `src/data/navigation.js` stores shared navigation links.
- `src/utils/router.js` centralizes route parsing and case-study URL helpers.
- `src/styles.css` contains the design system and responsive layout.
- `DESIGN.md` documents the visual and interaction spec.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run crawl:assets
```

The local dev server runs on `http://127.0.0.1:5173` by default.

## Crawled Asset Archive

Run `npm run crawl:assets` to crawl `michaelmli.com` and rebuild the local archive at `public/assets/michaelmli/`.

The archive is organized into:

- `pages/` raw HTML per crawled page
- `text/` extracted readable text per page
- `metadata/` page-level JSON metadata
- `images/` downloaded still images and SVGs
- `gifs/` downloaded GIFs when present
- `videos/` downloaded video assets
- `documents/` downloaded documents when present
- `other/` uncategorized fetched assets
- `manifest.json` source URLs, local file paths, source-page references, and failures
