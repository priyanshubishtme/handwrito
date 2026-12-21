# Inkback

Inkback is a browser-only handwriting playground built with plain HTML, CSS and JavaScript. It has no build step or app backend. GSAP adds optional scroll motion; the writing tools work in the browser. Your words and selected photos are not sent to an Inkback server.

## Run it

1. Open a terminal in this folder and run `python -m http.server 8000` (or use another static file server).
2. Visit `http://localhost:8000` in a modern browser. A local server avoids browser restrictions on the OCR worker; press Ctrl+C in the terminal to stop it.
3. An internet connection is needed for Google Fonts and GSAP scroll animations. The OCR tool loads Tesseract.js from jsDelivr only when you choose an image to read. The selected image is recognized in your browser; the OCR library and its language data are downloaded separately.
4. Type in the handwriting studio, edit the sample letter, or create and download a template PNG.

There is no npm install, build command, app server, account, or API key.

## Browser privacy

Inkback has no backend or analytics. Typed text and selected photos stay in the open page. Google Fonts, GSAP, and the optional Tesseract.js OCR library are third-party downloads; those providers may receive normal network request information when the page loads fonts or motion scripts, or when OCR is started. The text and photos themselves are not sent to those services. To work fully offline, download and self-host these libraries, fonts, and Tesseract.js worker/language files, then update their URLs in `index.html` and `script.js`.

The OCR reader works best with clear printed text and may misread handwriting. Check the extracted text before using it.

## Files

- `index.html` — page sections and controls.
- `styles.css` — the high-contrast visual design and responsive layout.
- `script.js` — handwriting previews, letter editing, browser OCR, PNG downloads, and scroll effects.
