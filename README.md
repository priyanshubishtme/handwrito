# Inkback

**A small place to come back to your own hand.** Inkback is a free, browser-based handwriting practice site. It offers guided practice and printable pages; the real writing happens on paper.

- No account or backend
- Plain HTML, CSS, and JavaScript
- Progress and drafts stay in the browser unless you export a backup
- No install or build step

## Run Inkback locally

1. Open a terminal in the repository folder.
2. Start a local static server:

   ```sh
   python -m http.server 8000
   ```

   On Windows, `py -m http.server 8000` is another option.
3. Open <http://localhost:8000> in a modern browser.
4. Press `Ctrl+C` in the terminal to stop the server.

Run the server from the repository root so the feature folders and shared files resolve correctly. Inkback does not need `npm install`, a build command, environment variables, an API key, or a login. Google Fonts, Home-page animation libraries, and the optional Scan OCR library/language data are loaded from third-party CDNs and need an internet connection.

## What you can do

| Page | What it is for |
| --- | --- |
| **Home** | Begin with the 30-day Journey, browse workbooks, or make a personal workbook. The animated pen effect is limited to Home. |
| **Write** | Arrange text on handwriting-style paper, adjust the page, add a doodle or photo, and print or download the result. |
| **Journey** | Follow 30 short practice sessions across seven handwriting skills. Keep dated progress, notes, self-checks, and optional practice photos. |
| **Workbooks** | Browse printable practice for letters, cursive, numbers, Hindi, words, and sentences, or make a multi-page workbook from your own text. |
| **Templates** | Browse social and print layouts, edit layers, frame/crop photos, save a local draft, export images, or package carousel slides into a ZIP. |
| **Scan** | Clean up a photographed page, optionally run English or Hindi OCR, edit the extracted text, or keep the cleaned page as an image. |

The shared navigation links to all six pages. The layout adapts to mobile screens, and tool pages avoid the Home-page scroll animation.

## How the project fits together

Inkback is a static site. A host serves the files; the browser runs the tools and stores the user's local data. There is no Inkback application server or account service.

```mermaid
flowchart TD
    source["Repository: HTML, CSS, JavaScript"] --> host["GitHub Pages or another static host"]
    host --> browser["Visitor's browser"]
    browser --> features["Home, Write, Journey, Workbooks, Templates, Scan"]
    features --> storage["localStorage: progress, settings, drafts"]
    features --> photos["IndexedDB: compressed Journey photos"]
    storage --> backup["Optional user-managed JSON backup"]
    photos --> backup
    backup -->|Import| storage
    backup -->|Restore photos| photos
```

## Repository map

```text
.
├── index.html                 # Home page
├── styles.css                 # Shared design system and navigation
├── script.js                  # Shared navigation behavior
├── landing.css                # Home page styles
├── home.js                    # Home-only interactions and motion
├── backup.js                  # Shared local-data backup and photo storage
├── write/                     # Handwriting composition tool
├── journey/                   # 30-session practice journey
├── workbooks/                 # Workbook library and personal workbook maker
├── templates/                 # Template gallery, editor, and ZIP export
├── scan/                      # Image cleanup and OCR
├── DEPLOYMENT.md              # GitHub Pages setup and publishing help
└── studio.html, letter.html,  # Older root URLs kept as redirects
   practice.html, templates.html,
   ocr.html, tools.html
```

Each feature folder contains its own `index.html`, JavaScript, and CSS. Shared styles, navigation, and backup helpers live at the repository root.

## Templates: photo framing and carousel ZIP

1. Open **Templates**, then search or filter by collection and format. Available social formats include square, portrait, Story, and video thumbnail; A4 is available for print designs.
2. Open a photo-first design such as **Photo diary**, choose **Add a photo**, and select its photo layer.
3. Use **Photo crop** to choose a frame (Original, Square, Portrait, or Landscape), then adjust zoom and horizontal/vertical framing. Drag the photo layer on the canvas to move the frame; use the crop controls to reposition the image inside it. **Reset crop** restores the default framing.
4. To make a carousel, open the carousel starter or enter one message per line in **Carousel slides**. Export accepts 2–12 non-empty lines; each line becomes a numbered PNG slide.
5. Choose **Download carousel ZIP**. The archive is built in the browser and is limited to 60 MB. If it fails, use fewer slides, a smaller canvas, or a smaller photo.

Photo framing and carousel text are included in the saved draft and undo/redo history. Export does not send the design or photo to an Inkback server.

## Progress, backups, and privacy

Inkback stores supported progress, settings, and design drafts in the current browser's `localStorage`. Compressed Journey practice photos are stored in IndexedDB. Browser storage is specific to a site address and browser profile: data on `localhost` does not automatically appear on GitHub Pages or another device.

Use **Your data & backup** near the bottom of a page to:

- **Export backup**: download a JSON file containing supported Inkback localStorage records and saved Journey photos.
- **Import a backup**: select an Inkback JSON backup and confirm the restore. Matching Inkback records and photo IDs are replaced.

Export a backup before clearing browser data or moving to another site/device. Backup files are **not encrypted** and may contain private notes and photos; keep them somewhere private. Clearing browser data without a backup can permanently remove local progress.

Inkback has no own server to receive your writing or practice photos. Your browser does make ordinary requests to the static host and to external resource providers for fonts, Home animation libraries, and the optional OCR library/language files. OCR runs in the browser; printed text is usually easier to recognize than handwriting, so check and correct the result.

## Check your changes

There is no compile step. If Node.js is installed, run the ZIP-export test from the repository root:

```sh
node templates/zip.test.js
```

Check JavaScript syntax for changed files with `node --check`, for example:

```sh
node --check templates/templates.js
node --check templates/zip.js
```

For a manual smoke test, run the local server and visit each page. Check desktop and mobile widths; try the Write controls and print preview; save and reload a Journey entry; print a workbook; crop a template photo; export a two-slide carousel ZIP; upload a page in Scan; and export/import a backup. Print layouts can vary by browser, so inspect the browser's print preview before printing a full set. There is not currently an automated end-to-end browser test suite.

## Deploy

GitHub Pages is the recommended host because this repository is already on GitHub and does not need a build. Follow [`DEPLOYMENT.md`](DEPLOYMENT.md) for the setup steps, expected project URL, publishing updates, troubleshooting, and guidance for moving local progress to the published site. GitHub Pages must be enabled in the repository settings before the site is live.
