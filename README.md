# Akash Singh — portfolio

A static site in plain HTML and CSS, with no build step and no framework. Fonts (Inter, JetBrains Mono) are self-hosted. Animations respect "reduce motion" and pause when off-screen.

## Deploy to GitHub Pages
1. Replace the contents of the `akashsingh-2/portfolio` repository with this folder. Keep your existing `.github/workflows/static.yml`.
2. Commit and push. The site goes live at https://akashsingh-2.github.io/portfolio/

## Structure
- `index.html`: home page
- `toolkit-builder/`, `citrix/`, `hid/`: case studies
- `Akash_Singh_CV.pdf`: downloadable CV
- `assets/css/site.css`, `assets/js/site.js`, `assets/fonts/`, `assets/img/`
- `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`

## Optional: visitor analytics (free, no cookie banner)
1. Create a free account at goatcounter.com and choose a code, e.g. `akashsingh`.
2. Paste this line just before `</body>` on each page:
   `<script data-goatcounter="https://akashsingh.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`

## Editing text
Each page is a single HTML file. Edit the text directly, commit, and the site updates.
