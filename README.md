# Inkback

Inkback is a small, browser-only handwriting playground built with plain HTML, CSS and JavaScript. It has no build step or backend. Your words and selected photos are processed in the page, not sent to an Inkback server.

## Run it

1. Open a terminal in this folder and run `python -m http.server 8000` (or use another static file server).
2. Visit `http://localhost:8000` in a modern browser. A local server avoids browser restrictions on the OCR worker; press Ctrl+C in the terminal to stop it.
3. An internet connection is needed for Google Fonts. The OCR tool loads Tesseract.js from jsDelivr only when you choose an image to read. The selected image is recognized in your browser; the OCR library and its language data are downloaded separately.
4. Type in the handwriting studio, edit the sample letter, or create and download a template PNG.

There is no npm install, build command, app server, account, or API key.

## Browser privacy

Inkback has no backend or analytics. Typed text and selected photos stay in the open page. Google Fonts and the optional Tesseract.js OCR library are third-party downloads; those providers may receive normal network request information when the page loads fonts or when OCR is started. To work fully offline, download and self-host the fonts and the Tesseract.js worker/language files, then update the font and OCR URLs in `index.html` and `script.js`.

The OCR reader works best with clear printed text and may misread handwriting. Check the extracted text before using it.

## Files

- `index.html` — page sections and controls.
- `styles.css` — the stationery-inspired look and responsive layout.
- `script.js` — handwriting previews, letter editing, browser OCR, PNG downloads, and scroll effects.
