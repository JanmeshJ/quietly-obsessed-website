# Quietly Obsessed — AI Films, Portfolio & Comment Drops

A stark, cinema-first personal portfolio and comment-drop archive built on Vite, React, and TypeScript.

## Structure
- **Home (`/`)** — Full-bleed cinema hero, `01 / AI Videos` horizontal screening strip (9:16), `02 / Selected Work` widescreen showcase (16:10), `03 / Comment Drops` hairline archive index, and contact footer.
- **Screening Modal** — Click any video or experiment to open the fullscreen viewer with playback controls, film specs, and the attached comment drop/prompt side by side.
- **Keyword Lookup (`/`)** — Press `/` (or click **Code** in the top nav) to jump straight to any comment keyword.
- **Drop Deep Links (`/d/:slug`)** — Clean, distraction-free pages for Instagram/TikTok DM replies with live `[variable]` prompts, checklists, steps, links, snippets, and one-tap copy buttons.
- **Private Manager (`/manage`)** — Linked quietly in the footer. Add AI videos (URL or `public/media/*.mp4`), edit drops, grab ready-to-send DM replies, and export `content.json`.

## Adding Your Own Videos & Drops
1. Put `.mp4`/`.webm` files and poster stills inside `public/media/`.
2. Update `src/config/site.ts` with your real Instagram/DM/email links.
3. Edit `src/data/content.ts` directly — or edit visually at `/manage`, export `content.json`, and paste it into `STARTER_CONTENT`.

## Build & Deploy
```bash
npm install
npm run build
```
`vercel.json` is configured for SPA routing across `/d/:slug` and `/manage`.
