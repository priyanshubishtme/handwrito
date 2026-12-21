# Inkback

Inkback is a free, browser-only handwriting practice site built with plain HTML, CSS, and JavaScript. There is no backend or login. The site inspires and guides; the real writing happens on paper. Practice progress, dates, self-checks, Journey reflections, and design drafts are stored in the current browser. Use the shared backup panel to carry supported Inkback data to another browser or device.

## Run it

1. Open a terminal in this folder and start a static server: `python -m http.server 8000`.
2. Visit `http://localhost:8000` in a modern browser. Press Ctrl+C in the terminal to stop the server.
3. Google Fonts are loaded from Google Fonts. The Scan tool loads Tesseract.js and its English/Hindi language data from jsDelivr when OCR is first used. An internet connection is needed for these external resources.

There is no `npm install`, build command, account, backend, or API key.

## Deploy it

The recommended host is GitHub Pages: this repository is a static site with no build step. Follow [`DEPLOYMENT.md`](DEPLOYMENT.md) for the beginner-friendly setup, live URL, update workflow, troubleshooting, and guidance on moving local progress with a backup.

## Pages

- `index.html` — Home puts the 30-day Journey, printable workbook shelf, and personal workbook maker first; the live typing demo, handwriting context, and secondary tools follow.
- `write/index.html` — writing page with style and paper controls, doodles, a photo/caption, pagination, PNG, and print/PDF.
- `journey/index.html` — 30 short sessions grouped into seven skills, next-practice guidance, dated progress, optional per-day notes and self-checks, compressed photo uploads, and printable practice sheets.
- `workbooks/index.html` — searchable library of 50+ printable ABC, cursive, number, Hindi, word, sentence, and mixed-practice sheets plus a personal multi-page A4 workbook maker.
- `templates/index.html` — seven searchable template collections, 30 original designs, format filtering for square/portrait/Story/video/A4, and an editor with draggable layers, local drafts, undo/redo, photo framing/cropping, PNG/JPG exports, and carousel ZIP export. Social presets include a photo diary, editorial posts, Stories, product launches, a video cover, and a multi-slide starter. `templates/zip.js` writes ZIP archives without a third-party library.
- `scan/index.html` — photo cleanup, English/Hindi OCR, editable results, text export, and a cleaned image download.
- `backup.js` — shared IndexedDB photo storage and JSON backup/restore for Inkback-prefixed localStorage records and saved practice photos.
- `styles.css` / `script.js` — shared visual system and navigation; Home-only pen/scroll motion and mobile navigation.

Older root URLs (`studio.html`, `letter.html`, `practice.html`, `templates.html`, `ocr.html`, and `tools.html`) redirect to the new feature folders.

## Privacy and backups

Inkback does not upload your text, practice photos, reflection notes, or designs. There is no account and no cross-device sync unless you move a backup yourself. Browser localStorage stores Journey goals, completed-session dates, self-checks, personal notes, the current personal workbook settings, and template drafts. IndexedDB stores compressed Journey photos. The **Your data & backup** panel near the bottom of a page exports Inkback localStorage keys and stored photos to an `inkback-backup-*.json` file. Importing asks for confirmation, restores supported records, replaces matching keys, and adds/replaces photos with matching IDs. Backups are not encrypted; keep the JSON file private. Clearing browser data without a backup can remove local progress and photos.

Google Fonts and the optional OCR library/language files are third-party downloads and may receive normal network request information. The photo itself is processed locally. OCR works best on printed text; handwriting can be misread, so check the result. Choose **Keep as image after cleanup** to save the actual page image without replacing handwriting with typed text.

## Home and interface

The Home page is intentionally ordered around the main reason to use Inkback: guided handwriting practice and printable pages. After the hero, **Start here** links directly to the 30-day Journey, workbook library, and personal workbook maker. The live handwriting-style demo and short reasons-to-write section follow; Templates and Scan remain available lower on the page and in the shared navigation. Each feature has its own folder and CSS so its tools can stay calm and quick. The shared navigation adapts to mobile, while the pen/scroll animation is loaded only on Home.

## Printing

Use a page's Print / Save as PDF control and choose **Save as PDF** in the browser print dialog. Workbooks are laid out for A4 paper. Check your browser's scale and margin settings before printing a full workbook.

## Templates: choose a format, crop photos, and export carousels

1. In **Templates**, search or filter by collection and canvas size. Social designs are composed for Instagram square (1080 × 1080), portrait (1080 × 1350), Story (1080 × 1920), and YouTube thumbnail (1280 × 720). The gallery preview and canvas size badge show the chosen design’s format. Selecting a design opens it at that format; change it later with **Canvas size**.
2. Choose a photo-first layout such as **Photo diary**, then use **Add a photo**. It starts in the framed photo area behind the caption. Select the photo layer in Layers or directly on the canvas.
3. In **Photo crop**, choose Original, Square, Portrait (4:5), or Landscape (16:9). Adjust Zoom and the horizontal/vertical framing sliders. Drag the photo on the canvas to move its frame; use the crop controls to move the image inside that frame. **Reset crop** returns it to the original frame and centered, unzoomed view.
4. For a carousel, choose the **A softer week** starter or enter one main message per line in **Carousel slides**. Blank lines are ignored; export supports 2–12 non-empty lines. Each line becomes one numbered PNG slide while the design, paper, photo, and other layers are kept. The social carousel layout also updates its slide number on each export.
5. Select **Download carousel ZIP**. Export is generated in the browser, has a 60 MB size limit, and does not upload the design or photos. If export fails, try fewer slides, a smaller canvas, or a smaller photo.

Photo crop choices and carousel copy are part of the saved design draft and participate in undo/redo. Older drafts remain compatible and use the original, centered photo framing by default. The social-format gallery and photo-first layout are visual design aids, not a connection to or endorsement by any social platform.

## Build areas and manual checks

Inkback has no compile/build step. Feature code lives in its own folder:

| Area | Main files | Quick check |
| --- | --- | --- |
| Shared style, navigation, Home | `index.html`, `styles.css`, `landing.css`, `script.js`, `home.js`, `backup.js` | Confirm Journey/workbook links appear first, test the mobile menu and live typing preview, then export and import a backup. |
| Write | `write/index.html`, `write/write.css`, `write/write.js` | Change style/paper, add a doodle or photo, test pagination and download/print. |
| Workbooks | `workbooks/index.html`, `workbooks/workbooks.css`, `workbooks/workbooks.js` | Check ABC/cursive/Hindi presets and counts, enter personal text, reload to confirm it returns, inspect A4 page breaks, and test backup restore. |
| Journey | `journey/index.html`, `journey/journey.css`, `journey/journey.js` | Set a goal, save a per-day reflection, complete a session, reload, and check its dated record and saved progress. |
| Templates | `templates/index.html`, `templates/templates.css`, `templates/templates.js`, `templates/zip.js` | Filter the gallery by Social media and by Story/portrait/square, open designs to check their canvas ratio, crop a photo in Photo diary, save/reopen a draft, and export 2–3 carousel lines to a ZIP with numbered PNGs. `node templates/zip.test.js` checks the ZIP writer. |
| Scan | `scan/index.html`, `scan/scan.css`, `scan/scan.js` | Upload a page, adjust/crop it, run OCR, edit and download text, and keep the cleaned image. |
| Compatibility and run guide | Root legacy pages and `README.md` | Open the old root URLs listed above and confirm each redirects to its feature page. |

To check JavaScript syntax from the project folder, run `node --check` on the feature scripts (for example, `node --check templates/templates.js`). Run `node templates/zip.test.js` to verify ZIP filenames, slide payloads, entry count, and CRC-32 integrity. For a full smoke test, run the static server from **Run it** and visit each page at desktop and mobile widths. Check print preview for Write and Workbooks. There is no automated browser test suite yet.
