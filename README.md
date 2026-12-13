# FujiStudy

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A beginner’s JLPT N5 study planner that fits around classes and deadlines.

**[Open FujiStudy on GitHub Pages](https://dhruvgadia.github.io/jlpt-FujiStudy/)**

![Moonlit gate and Mount Fuji](dist/prints/moon-hd.jpg)

## Run locally

The application uses plain HTML, JavaScript and CSS with bundled fonts and artwork. From the repository root, start a local HTTP server with Python 3.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the dashboard](http://127.0.0.1:8080/). No build, dependency install, sign-in or API key is needed. To deploy on a static host, serve the contents of `dist/` over HTTPS.

## Study workflow

- Choose study days and a session length under **Adjust plan**. July 4, 2027 is an editable planning target. Check the [official JLPT schedule](https://www.jlpt.jp/e/application/overseas_index.html) for your exam date.
- Add classes or deadlines, lighten a week, or reschedule unfinished tasks.
- Practise hiragana and katakana with flashcards and quizzes. Track 120 starter words and 36 grammar patterns using **Not started**, **Learning** and **Revised**.
- Save anime examples, maintain weekly revision checklists and log mock scores.
- Switch dashboard prints with the four controls on the image. The app follows the device’s reduced-motion preference.

## Data and backups

The app saves your study progress and settings in local storage for the current browser and site address. Use **Settings** to export a JSON backup and import it on another device or deployment. Keep these backups private.

## Project files

The source files live in [dist](dist/). [model.js](dist/model.js) manages the schedule and study records. [app.js](dist/app.js) renders the workspace. [kana.js](dist/kana.js) runs practice, and [content.js](dist/content.js) contains the starter library.

See the [design notes](DESIGN.md) for image sources and presentation details. Nunito Sans is bundled under the [SIL Open Font License](dist/FontLicense.txt).

## License

The original FujiStudy application code and accompanying software documentation are licensed under the [MIT License](LICENSE).

The MIT license does not cover the bundled Nunito Sans font, which retains its [SIL Open Font License](dist/FontLicense.txt), or the supplied artwork and its restored variants in `dist/prints/`. Artwork rights remain with their respective rights holders; this repository does not grant permission to reuse those images. Other third-party material retains its applicable rights and terms. See [DESIGN.md](DESIGN.md) for artwork context.
