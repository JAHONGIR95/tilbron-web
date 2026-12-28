# TilBron — ekranlar — entire project

This project’s pages, files, and uploads as this browser tab had them at export.
Anything left out is listed below.

## Contents

### 1. Bosh sahifa

- `Main.dc.html` — Bosh sahifa — desktop
- `Main-mobile.dc.html` — Bosh sahifa — mobil

### 2. Ustozlar katalogi

- `Catalog.dc.html` — Katalog — desktop
- `Catalog-loading.dc.html` — Katalog — desktop, yuklanish
- `Catalog-empty.dc.html` — Katalog — desktop, boʻsh
- `Catalog-error.dc.html` — Katalog — desktop, xato
- `Catalog-mobile.dc.html` — Katalog — mobil
- `Catalog-mobile-loading.dc.html` — Katalog — mobil, yuklanish
- `Catalog-mobile-empty.dc.html` — Katalog — mobil, boʻsh
- `Catalog-mobile-error.dc.html` — Katalog — mobil, xato

### 3. Ustoz profili

- `Profile.dc.html` — Ustoz profili — desktop
- `Profile-loading.dc.html` — Ustoz profili — desktop, yuklanish
- `Profile-empty.dc.html` — Ustoz profili — desktop, boʻsh vaqt yoʻq
- `Profile-error.dc.html` — Ustoz profili — desktop, xato
- `Profile-mobile.dc.html` — Ustoz profili — mobil
- `Profile-mobile-loading.dc.html` — Ustoz profili — mobil, yuklanish
- `Profile-mobile-empty.dc.html` — Ustoz profili — mobil, boʻsh vaqt yoʻq
- `Profile-mobile-error.dc.html` — Ustoz profili — mobil, xato

### 4. Kirish

- `Login.dc.html` — Kirish — desktop
- `Login-invalid.dc.html` — Kirish — desktop, maydon xatolari
- `Login-wrong.dc.html` — Kirish — desktop, notoʻgʻri parol
- `Login-mobile.dc.html` — Kirish — mobil
- `Login-mobile-invalid.dc.html` — Kirish — mobil, maydon xatolari
- `Login-mobile-wrong.dc.html` — Kirish — mobil, notoʻgʻri parol

### 5. Roʻyxatdan oʻtish

- `Register.dc.html` — Roʻyxatdan oʻtish — desktop, oʻquvchi
- `Register-tutor.dc.html` — Roʻyxatdan oʻtish — desktop, ustoz
- `Register-invalid.dc.html` — Roʻyxatdan oʻtish — desktop, oʻquvchi, xatolar
- `Register-tutor-invalid.dc.html` — Roʻyxatdan oʻtish — desktop, ustoz, xatolar
- `Register-success.dc.html` — Roʻyxatdan oʻtish — desktop, ustoz arizasi qabul qilindi
- `Register-mobile.dc.html` — Roʻyxatdan oʻtish — mobil, oʻquvchi
- `Register-mobile-tutor.dc.html` — Roʻyxatdan oʻtish — mobil, ustoz
- `Register-mobile-invalid.dc.html` — Roʻyxatdan oʻtish — mobil, oʻquvchi, xatolar
- `Register-mobile-tutor-invalid.dc.html` — Roʻyxatdan oʻtish — mobil, ustoz, xatolar
- `Register-mobile-success.dc.html` — Roʻyxatdan oʻtish — mobil, ariza qabul qilindi

### Menyu va 404

- `Header.dc.html` — Yuqori menyu — desktop, mehmon
- `Header-mobile.dc.html` — Yuqori menyu — mobil, mehmon
- `Header-mobile-open.dc.html` — Yuqori menyu — mobil, ochiq
- `NotFound.dc.html` — 404 — desktop
- `NotFound-mobile.dc.html` — 404 — mobil

### Other files

- `canvas.json` — the canvas: its pages, where each artboard sits, its notes and shapes
- `ds/tilbron/components/bundle.css`
- `ds/tilbron/fonts/Onest-400.woff2`
- `ds/tilbron/fonts/Onest-500.woff2`
- `ds/tilbron/fonts/Onest-600.woff2`
- `ds/tilbron/fonts/Onest-700.woff2`
- `ds/tilbron/tokens.json`
- `tb.css`
- `assets/` — files uploaded to the design (images, fonts, media)
- `_runtime/` — what runs the pages in a browser; not part of the design

## Uploaded files

Images, fonts and media uploaded to the design are written once each under
`assets/` — 4 in this export — and the exported files refer to them there. A
reference a script puts together while the page runs (for example
`"/_blob/" + id`) is not rewritten and does not load from this folder.

A page in a subfolder may not show an upload that reaches it through a script, a data
file or an imported component, because those files link to `assets/` from a different folder.

## Viewing

To view a page, start a local web server in this folder (for example `python3 -I -m http.server`), then open an artboard’s `.dc.html` file through it. Opening the file directly may not work, because some browsers block its scripts.

## Left out of this export

The export never includes hidden files (files whose names start with a dot) or
files the editor keeps for its own use.
