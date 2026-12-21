# Inkback

Inkback is a small, browser-only writing site built with plain HTML, CSS and JavaScript. Each feature has its own page, and there is no build step or app backend. GSAP adds optional scroll motion. Your words and selected photos are processed in the browser, not sent to an Inkback server.

## Run it

1. Open a terminal in this folder and run `python -m http.server 8000` (or use another static file server).
2. Visit `http://localhost:8000` in a modern browser. A local server avoids browser restrictions on the OCR worker; press Ctrl+C in the terminal to stop it.
3. An internet connection is needed for Google Fonts and GSAP scroll animations. The OCR tool loads Tesseract.js from jsDelivr only when you choose an image to read. The selected image is recognized in your browser; the OCR library and its language data are downloaded separately.
4. The landing page links to the handwriting studio, the blank letter editor, and a tools page. The tools page links to the photo reader and post maker.

There is no npm install, build command, account, or API key.

## Browser privacy

Inkback has no backend or analytics. Typed text and selected photos stay in the open page. Google Fonts, GSAP, and the optional Tesseract.js OCR library are third-party downloads; those providers may receive normal network request information when the page loads fonts or motion scripts, or when OCR is started. The text and photos themselves are not sent to those services. To work fully offline, download and self-host these libraries, fonts, and Tesseract.js worker/language files, then update the URLs in the relevant page and feature script.

The OCR reader works best with clear printed text and may misread handwriting. Check the extracted text before using it.

## Files

- `index.html` — spacious landing page and “Why write” section.
- `studio.html` / `studio.js` — live handwriting preview and doodles.
- `letter.html` / `letter.js` — blank custom letter editor and PNG export; no AI-generated text.
- `tools.html` — links to the two separate tools.
- `ocr.html` / `ocr.js` — local photo-to-text reader.
- `templates.html` / `templates.js` — post template editor and PNG export.
- `styles.css` — shared header, footer, typography and responsive foundations.
- `landing.css`, `studio.css`, `letter.css`, `tools.css` — page-specific layouts.
- `script.js` — shared navigation and optional scroll motion.
