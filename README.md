# Kaviyarasu S

A personal portfolio for an electronics engineering student working on embedded systems, IoT, robotics and VLSI design.

## Run locally

Extract all files together, then open `index.html` in a modern browser. For an HTTP preview, run `python -m http.server 8000` in the project directory and visit [localhost](http://localhost:8000/).

There is no package installation or build step. Any static host can serve this directory.

## Edit the site

- `index.html` contains the biography, education, training, technical skills, profile links, email and inline SVG artwork.
- `portfolio.js` contains the eight project records, project viewer, navigation, email draft and motion controls.
- `styles.css` defines the desktop and mobile layouts.
- `assets/` contains the original portrait, generated smoke background, logo, local fonts and font licenses. The SVG clipping path in the HTML follows this specific portrait.

The email form prepares a draft in the visitor’s email app. Visitors review and send it themselves. The site does not store or forward form entries. The motion switch saves the visitor’s preference on their device. On desktop, the introduction runs once per tab session. On phones, the homepage opens directly, with a single portrait and a static background. Visitors who prefer reduced motion start with animations paused.

## Publishing

Keep the page, scripts, styles and assets together at the root of your static site. For GitHub Pages, publish from the root of the main branch.

Inter and Barlow Condensed are distributed with their SIL Open Font Licenses. The portrait belongs to Kaviyarasu S.
