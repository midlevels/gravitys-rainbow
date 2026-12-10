# Gravity’s Rainbow Reader’s Companion

An independent, spoiler-filled static guide built with TypeScript and Vite. Literary data lives in `src/data/`; rendering and styles live in `src/main.ts` and `src/style.css`.

```sh
npm ci
npm run dev
npm run build
```

The production build is written to `dist/`. The Vite base path is `/gravitys-rainbow/`; the included GitHub Actions workflow deploys pushes to `main` to GitHub Pages. Configure the repository’s Pages source as **GitHub Actions**.

The plot guide currently provides selected thematic notes for each of the four parts, not a complete episode-by-episode concordance. The original episodes are unnumbered.
