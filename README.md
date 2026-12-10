# Gravity’s Rainbow Reader’s Companion

An independent, spoiler-filled static guide built with TypeScript and Vite. Literary data lives in `src/data/`; rendering and styles live in `src/main.ts` and `src/style.css`.

## Running a prebuilt site without Node.js

A prebuilt copy can be served locally using Python; Node.js is only needed to build the site from source. A prebuilt download is not currently provided in this repository.

Place the built files in a folder named `gravitys-rainbow`, then run the following command from its parent folder:

```sh
python3 -m http.server 8000
```

On Windows, use `py -m http.server 8000` instead. Open <http://localhost:8000/gravitys-rainbow/>. Python must be installed.

## Building from source

```sh
npm ci
npm run dev
npm run build
```

The production build is written to `dist/`. The Vite base path is `/gravitys-rainbow/`; the included GitHub Actions workflow deploys pushes to `main` to GitHub Pages. Configure the repository’s Pages source as **GitHub Actions**.

The plot guide currently provides selected thematic notes for each of the four parts, not a complete episode-by-episode concordance. The original episodes are unnumbered.
