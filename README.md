# The Dubai Mall — Static Deck

Pure HTML / CSS / JS. No build step, no env vars, no framework.

## Files
- `index.html` — full markup for all 9 chapters
- `styles.css` — design system (champagne-gold on obsidian)
- `app.js` — intro overlay, side nav, scroll progress, count-up, spotlight, marquee
- `assets/images/*.jpg` — section backgrounds & event posters
- `assets/videos/*.mp4` — recent-moments media (NYE, drones, fashion, fountain, aquarium, launch)

## Local preview
```
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Netlify
The repo root `netlify.toml` already configures Netlify for static deploy — no build command needed.

Drag-and-drop option: zip this folder and drop it on https://app.netlify.com/drop — it goes live in seconds.

Git option: push this repo to GitHub and connect it to Netlify — auto-deploys on every push.
