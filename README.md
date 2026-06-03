# tarique-husaain.github.io

Personal portfolio of **Tarique Hussain** — Data Science Lead & Generative AI Specialist.
A minimal, editorial single-page site (vanilla HTML/CSS/JS, no build step) for GitHub Pages.

## ✏️ Editing content

**All text lives in [`content.json`](content.json).** To update the site, edit that
file — you never need to touch the HTML. Sections covered: profile, about, highlights,
experience, writing, competitions, course, skills, tools, education, achievements.

- Add a job → add an object to `"experience"`.
- Add a blog post → add an object to `"writing"`.
- In `about`, `experience` points and `achievements`, you can wrap text in `**double
  asterisks**` to make it **bold**.

## Files
- `content.json` — all editable content
- `index.html` — page skeleton (mount points only)
- `styles.css` — design (warm-paper light theme + automatic dark mode)
- `script.js` — reads `content.json` and renders the page
- `profile.jpg`, `Tarique_Hussain_CV.pdf` — assets

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
A server is required (the page fetches `content.json`; opening index.html via file:// won't work).

## Deploy
Push to `main`, then **Settings → Pages → Source = main / root**.
Live at https://tarique-husaain.github.io
