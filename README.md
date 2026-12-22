# 蛋挞！ — Dark Current / 暗场电流

A dependency-free, static 11-page website prototype that turns the supplied PCBA material pack into a focused English-first manufacturing capability and RFQ experience.

## Brand identity

- The brand name is **蛋挞！** (English descriptor: **EGG TART PCBA**).
- The combination mark pairs a custom top-down egg-tart pictogram with an outlined 蛋挞！ wordmark. Caramelised "vias" in the custard and one acid-green plated ring connect the pastry name to PCB manufacturing; copper, custard gold, ivory and signal green carry the existing Dark Current palette.
- [danta-logo.svg](assets/img/danta-logo.svg) is the primary horizontal lockup; [danta-mark.svg](assets/img/danta-mark.svg) is the standalone pictogram and SVG favicon source; `favicon.png` is the 512px icon.
- All marks are local vectors with font outlines expanded to paths, so no brand font install is required. The site files are generated from `../_work/build_site.py`; the vector outlines are produced by `../_work/make_logo.py`.

## Live deployment

- Public site: **https://200412196.github.io/huaxing-pcba-website/**
- Source repository: **https://github.com/200412196/huaxing-pcba-website**
- Hosting: GitHub Pages, built from the `main` branch root and served as a project site under `/huaxing-pcba-website/`.
- All page, asset, font and checklist references are relative, so the site works under the repository subpath with no build step. The `.nojekyll` marker keeps GitHub Pages from running Jekyll on the static payload.

## Preview locally

From this folder:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory .
```

Then open `http://127.0.0.1:4173/`.

The site also works when opened directly from disk, but a local HTTP server is recommended so that preload and download behaviour matches production.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home: hero, capability bento, interactive process lab, industries, quality teaser, factory mosaic, RFQ CTA |
| `capabilities.html` | Fabrication, assembly, inspection & test, turnkey integration |
| `industries.html` | Industry hub |
| `industries-industrial.html` | Industrial control landing page |
| `industries-iot.html` | IoT & telecom landing page |
| `industries-consumer.html` | Consumer & audio landing page |
| `quality.html` | Six-checkpoint quality thread and document-control approach |
| `factory.html` | Factory gallery and production-floor notes |
| `resources.html` | Two practical guides + downloadable/printable checklists |
| `rfq.html` | Four-step, local-only RFQ prototype with validation, file list, review and summary download |
| `privacy.html` | Honest description of how the prototype handles data |

## Interactions

- Sticky blurred header, active navigation state, mobile menu with Escape-to-close and animated icon.
- Scroll reveals, pointer-following card spotlight and subtle hero parallax; all disabled or minimised for `prefers-reduced-motion`.
- Accessible process tabs with click + Arrow / Home / End keyboard support.
- RFQ flow: industry preselect via `?industry=industrial-control|iot-telecom|consumer-audio`, inline validation, local file picker and drag-and-drop, review screen with Edit shortcuts, local summary generation, `.txt` download and reset.
- Resource guides: download `.txt` checklists and print/save-to-PDF view.
- No backend, no `fetch`, no cookies, no analytics, no local/session storage. Files and contact details stay in memory in the browser tab.

## Design system

- Background: `#071512` · surface `#0E221E` · fog text `#EAF2E9`
- Signal acid green: `#C9F36A` · copper: `#E9A15B` · muted text `#8FAEA5`
- Display / headings: **Space Grotesk** (variable)
- Body / UI: **Manrope** (variable)
- Data labels: **JetBrains Mono** (variable)
- Large rounded bento modules (20–36 px), 1px translucent outlines, restrained glow, circuit-trace / node details.
- Breakpoints: 1200, 1080, 1000, 960, 900, 760, 600, 400 px; content max-width 1320 px.

## Folder layout

```
website/
  *.html               generated static pages
  favicon.png
  assets/
    css/styles.css     all styling, tokens and responsive rules
    js/site.js         shared interactions
    js/rfq.js          local-only RFQ state machine
    img/               optimised WebP / PNG assets derived from the supplied pack
    fonts/             local variable fonts + OFL licences
    docs/              downloadable checklists
```

The HTML was generated from `../_work/build_site.py`; content can be edited directly in the HTML or in the generator and rebuilt. All images are illustrative and derived from the supplied material pack.

## Prototype status — read before launch

This is a design and interaction prototype, not a live lead-capture system.

- The header, footer, RFQ screens and privacy page clearly state prototype status.
- No unverified numeric capacity/yield claims, trade-show logos or expired certificates are published on the site.
- Equipment/product brands visible inside photos belong to their respective owners. Final image rights, captions, claims, company identity and certificates must be verified by the company before publication.
- Replace the local-only RFQ handler and this privacy notice with an approved secure backend/CRM flow and production privacy policy before collecting real data.

See the workspace deliverables for the full content audit and handoff notes.
