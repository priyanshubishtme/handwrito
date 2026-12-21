# Inkback

Inkback is a small, browser-only writing site built with plain HTML, CSS and JavaScript. Each feature has its own page, and there is no build step or app backend. GSAP adds optional scroll motion. Your words and selected photos are processed in the browser, not sent to an Inkback server.

## Run it

1. Open a terminal in this folder and run `python -m http.server 8000` (or use another static file server).
2. Visit `http://localhost:8000` in a modern browser. A local server avoids browser restrictions on the OCR worker; press Ctrl+C in the terminal to stop it.
3. An internet connection is needed for Google Fonts and optional GSAP page reveals. The landing pen and word motion also work without GSAP. The photo reader loads Tesseract.js and the selected English/Hindi language data from jsDelivr only when you choose a photo. The image is processed in your browser; only a locally resized copy is passed to OCR.
4. The landing page links to the handwriting studio, blank letter editor, and self-guided workshop. The Tools page links to the photo reader, post maker, and printable workshop sheets. Use a tool's regular file picker or drag a JPG, PNG, or WEBP onto its photo area.

There is no npm install, build command, account, or API key.

## Browser privacy

Inkback has no backend or analytics. Typed text and selected photos stay in the open page. Google Fonts, GSAP, and the optional Tesseract.js OCR library/language files are third-party downloads; those providers may receive normal network request information when fonts, motion scripts, or OCR are loaded. The text and photos themselves are not sent to those services. To work fully offline, download and self-host these libraries, fonts, and Tesseract.js worker/language files, then update the URLs in the relevant page and feature script.

The OCR reader works best with clear printed text and may misread handwriting. Its confidence estimate is only a rough signal; review the extracted text before using it. Letter and post PNG downloads wait for the selected Google Font to load so the canvas uses the chosen face. Practice pages use the browser print dialog; choose “Save as PDF” to make a PDF.

## Files

- `index.html` — spacious landing page and “Why write” section.
- `studio.html` / `studio.js` — live handwriting preview and doodles.
- `letter.html` / `letter.js` — blank custom letter editor and PNG export; no AI-generated text.
- `tools.html` — links to the three focused tools.
- `ocr.html` / `ocr.js` — local English/Hindi photo-to-text reader.
- `templates.html` / `templates.js` — post template editor and font-aware PNG export.
- `practice.html` / `practice.js` — three self-guided handwriting paths, locally saved lesson check-offs, tips, and custom print worksheets.
- `uploads.js` — keyboard-accessible, optional drag-and-drop enhancement for image pickers.
- `styles.css` — shared header, footer, typography and responsive foundations.
- `landing.css`, `studio.css`, `letter.css`, `tools.css`, `practice.css` — page-specific layouts.
- `script.js` — shared navigation, one-time reveals, reversible landing lettering, and a scroll-following pen anchored at its nib.
