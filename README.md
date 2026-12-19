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

## Motion and playback

[Open the portfolio](https://aadhivlsi-cell.github.io/) or [play the one-minute tour](https://aadhivlsi-cell.github.io/?tour=1).

Press **Play tour** to run the introduction, the glass transition, education timeline, project fly-in and the remaining sections through the portfolio guide. Scrolling, tapping or pressing a key ends playback. Visitors can always scroll at their own pace. The pause button stores a motion preference on the device. Reduced-motion settings disable automatic playback.

All screen sizes share the same side-by-side introduction, five glass panels, alternating timeline and three-column project grid. On narrow phones the navigation links occupy a second row, and each project opens its full description on tap. Turning the phone sideways shows the wider layout. Touch devices load a smaller smoke background, cap particle density and pause background drawing when idle outside the tour. The portrait, fonts and artwork are local. The page does not load a video player.

## Contact and privacy

The email form prepares a draft in the visitor’s email app. Visitors review and send it themselves. The site does not store or forward form entries. The portfolio guide matches questions to information in the site. Its conversation is held in the page until reload.

## Publishing

Keep the page, scripts, styles and assets together at the root of your static site. For GitHub Pages, publish from the root of the main branch.

Inter and Barlow Condensed are distributed with their SIL Open Font Licenses. The portrait belongs to Kaviyarasu S.
