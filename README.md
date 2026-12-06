# Miguel Burdeos Tébar

Source for my bilingual portfolio, built for [miikorz.github.io](https://miikorz.github.io/). English is served at `/` and Spanish at `/es/`.

## Local development

Use Node.js 24 LTS and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Edit the copy in [CONTENT.md](CONTENT.md), keeping the seven chapters in the same order in each language and the horizontal rule between editions. [DESIGN.md](DESIGN.md) records the visual direction and interaction choices.

## Build and preview

```sh
npm run check
npm run build
npm run preview
```

Astro generates both editions as static HTML in `dist/`. Local React Bits adaptations power the portrait lens, interactive lettering and project previews. GSAP animates the engine, Summon seal and SyncPal shipment. The Zinklar chapter maps the steps of a research study and the agents involved. The header motion control remembers the visitor’s choice, and the site respects the system preference for reduced motion. The V8 recording plays on request and has its own mute control.

## GitHub Pages

Select **GitHub Actions** in **Settings → Pages → Build and deployment → Source**. Pushing to `main` runs the type check, builds the site and publishes the generated files. The **Deploy portfolio to GitHub Pages** workflow can also be started manually.
