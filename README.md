# tarique-husaain.github.io

Personal portfolio of **Tarique Hussain** — Data Science Lead & Generative AI Specialist.
A minimal, editorial single-page site (vanilla HTML/CSS/JS, no build step) for GitHub Pages.

## ✏️ Editing content

Two pages, each driven by its own JSON file — **you never edit HTML**:

- **Main page** → [`content.json`](content.json): profile, about, highlights, experience,
  writing, competitions, course, skills, tools, education, achievements.
- **"Beyond the CV" page** → [`personal.json`](personal.json): intro, currently, writing &
  notes, a personal timeline, off-the-clock interests, and a photo gallery.

Tips:
- Add a job → add an object to `content.json → "experience"`. Roles at the same `org`
  are auto-grouped into one company block; the company's date span and 🇦🇪/🇮🇳 flag are
  derived automatically.
- Add a blog post → add an object to `"writing"`.
- Add photos → drop files in a `photos/` folder and list them in
  `personal.json → "photos"` as `{ "src": "photos/x.jpg", "caption": "…" }`.
- Wrap text in `**double asterisks**` to make it **bold** (works in most text fields).
- Default open/collapsed state of each section is set per `section(..., { open: true|false })`
  call in `script.js` / `personal.js`.

## Files
- `content.json`, `personal.json` — all editable content
- `index.html`, `beyond.html` — page skeletons (mount points only)
- `common.js` — shared helpers + sidebar (used by both pages)
- `script.js` — renders the main page · `personal.js` — renders "Beyond the CV"
- `styles.css` — design (warm-paper light theme + automatic dark mode)
- `profile.jpg`, `Tarique_Hussain_CV.pdf` — assets (CV kept in repo; download button
  is currently disabled — re-add via `renderSidebar` in `common.js` if wanted)

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
A server is required (the page fetches `content.json`; opening index.html via file:// won't work).

## Deploy
Push to `main`, then **Settings → Pages → Source = main / root**.
Live at https://tarique-husaain.github.io
