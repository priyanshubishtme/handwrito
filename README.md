# Inkback

Inkback is a free, browser-only writing site built with plain HTML, CSS, and JavaScript. It has no backend, account, or build step. The site inspires and guides; the real writing happens on paper. Progress is stored in local browser storage, and the shared backup panel can export or restore progress and Journey photos.

## Run it

1. Open a terminal in this folder and start a static server: `python -m http.server 8000`.
2. Visit `http://localhost:8000` in a modern browser. Press Ctrl+C in the terminal to stop the server.
3. Google Fonts are loaded from Google Fonts. The Scan tool loads Tesseract.js and its English/Hindi language data from jsDelivr when OCR is first used. An internet connection is needed for these external resources.

There is no `npm install`, build command, account, backend, or API key.

## Pages

- `index.html` — Home, live handwriting-style preview, reasons to write by hand, all five tools, and a fanned template preview.
- `write/index.html` — writing page with style and paper controls, doodles, a photo/caption, pagination, PNG, and print/PDF.
- `journey/index.html` — seven practice stops, local progress, optional compressed photo uploads, reflection checks, and printable practice sheets.
- `workbooks/index.html` — searchable workbook shelf and a custom multi-page A4 workbook maker.
- `templates/index.html` — seven template collections and an editor with draggable layers, local drafts, undo/redo, photo framing/cropping, PNG/JPG exports, and carousel ZIP export. `templates/zip.js` writes ZIP archives without a third-party library.
- `scan/index.html` — photo cleanup, English/Hindi OCR, editable results, text export, and a cleaned image download.
- `backup.js` — shared IndexedDB photo storage and JSON progress/photo backup and restore.
- `styles.css` / `script.js` — shared design and navigation; pen and scroll motion are only initialized on Home.

Older root URLs (`studio.html`, `letter.html`, `practice.html`, `templates.html`, `ocr.html`, and `tools.html`) redirect to the new feature folders.

## Privacy and backups

Inkback does not upload your text, practice photos, or designs. Browser localStorage keeps progress and design drafts; IndexedDB stores compressed Journey photos. Use **Backup data** near the bottom of a page to export an `inkback-backup-*.json` file or import one on this browser. Keep exported files private because they contain your local work and photos. Imports replace matching saved keys and add photos to the local photo store.

Google Fonts and the optional OCR library/language files are third-party downloads and may receive normal network request information. The photo itself is processed locally. OCR works best on printed text; handwriting can be misread, so check the result. Choose **Keep as image after cleanup** to save the actual page image without replacing handwriting with typed text.

## Printing

Use a page's Print / Save as PDF control and choose **Save as PDF** in the browser print dialog. Workbooks are laid out for A4 paper. Check your browser's scale and margin settings before printing a full workbook.

## Templates: crop photos and export carousels

1. Open **Templates**, choose a design, and use **Add a photo**. Select the photo layer in the Layers list or on the canvas.
2. In **Photo crop**, choose Original, Square, Portrait (4:5), or Landscape (16:9). Adjust Zoom and the horizontal/vertical framing sliders. Drag the photo on the canvas to move the photo frame; use the crop controls to move the image inside that frame. **Reset crop** returns to the original frame and centered, unzoomed view.
3. Enter one main message per line in **Carousel slides**. Blank lines are ignored; export supports 2–12 non-empty lines. Each line replaces the main message on one slide. The current design, paper, and other layers are kept for every slide.
4. Choose the canvas size, then select **Download carousel ZIP**. The ZIP contains numbered PNG files. Export is generated in the browser, has a 60 MB size limit, and does not upload the design or photos. If export fails, try fewer slides, a smaller canvas, or a smaller photo.

Photo crop choices and carousel copy are part of the saved design draft and participate in undo/redo. Older drafts remain compatible and use the original, centered photo framing by default.

## Build areas and manual checks

Inkback has no compile/build step. Feature code lives in its own folder:

| Area | Main files | Quick check |
| --- | --- | --- |
| Shared style, navigation, Home | `index.html`, `styles.css`, `landing.css`, `script.js`, `home.js`, `backup.js` | Open Home, test the mobile menu and live typing preview, then export and import a backup. |
| Write | `write/index.html`, `write/write.css`, `write/write.js` | Change style/paper, add a doodle or photo, test pagination and download/print. |
| Workbooks | `workbooks/index.html`, `workbooks/workbooks.css`, `workbooks/workbooks.js` | Filter the library, enter custom text, inspect A4 page breaks and print preview. |
| Journey | `journey/index.html`, `journey/journey.css`, `journey/journey.js` | Set a goal, upload a practice photo, mark a lesson, reload and check saved progress. |
| Templates | `templates/index.html`, `templates/templates.css`, `templates/templates.js`, `templates/zip.js` | Crop a photo, save/reopen a draft, enter 2–3 slide lines, download and extract the ZIP to verify numbered PNGs. `node templates/zip.test.js` checks the ZIP writer. |
| Scan | `scan/index.html`, `scan/scan.css`, `scan/scan.js` | Upload a page, adjust/crop it, run OCR, edit and download text, and keep the cleaned image. |
| Compatibility and run guide | Root legacy pages and `README.md` | Open the old root URLs listed above and confirm each redirects to its feature page. |

To check JavaScript syntax from the project folder, run `node --check` on the feature scripts (for example, `node --check templates/templates.js`). Run `node templates/zip.test.js` to verify ZIP filenames, slide payloads, entry count, and CRC-32 integrity. For a full smoke test, run the static server from **Run it** and visit each page at desktop and mobile widths. Check print preview for Write and Workbooks. There is no automated browser test suite yet.
