# Deploy Inkback

## Recommended host: GitHub Pages

Inkback is plain HTML, CSS, and JavaScript. It has no build step, server, account system, or environment variables, so GitHub Pages can serve the repository directly. Since this project is already on GitHub, this is the simplest option.

The repository is `priyanshubishtme/handwrito`. The expected project-site address is:

**https://priyanshubishtme.github.io/handwrito/**

GitHub Pages is free for public repositories. If the repository is private and Pages is unavailable for your plan, use a static host such as Netlify instead.

## Publish with GitHub Pages

1. Sign in to GitHub and open [the Inkback repository](https://github.com/priyanshubishtme/handwrito).
2. Open **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch** as the source.
4. Select branch **`master`** and folder **`/(root)`**, then click **Save**.
5. Open the repository’s **Actions** tab and wait for the Pages deployment workflow to finish successfully. The first deployment can take a few minutes.
6. Visit **https://priyanshubishtme.github.io/handwrito/**. In **Settings** → **Pages**, GitHub also displays the published address.
7. After GitHub provisions the certificate, make sure **Enforce HTTPS** is enabled in the Pages settings.

The `/(root)` setting matters: the Home page is `index.html` at the root, and the feature pages live in folders such as `write/`, `journey/`, `workbooks/`, `templates/`, and `scan/`. Their links are relative, so they work under the `/handwrito/` project-site path.

## Check the live site

After the deployment succeeds, check these on the published HTTPS address:

- Home loads, and navigation opens each feature page.
- Write, Journey, Workbooks, Templates, and Scan work on desktop and mobile widths.
- A template can be selected, a photo can be added and cropped, and PNG/JPG or carousel ZIP exports work.
- Print preview opens for a workbook.
- Scan OCR can load its external library and language data.
- The backup panel can export a backup and import it again.

Google Fonts and the optional Scan OCR library/language files load from third-party CDNs, so those resources require an internet connection. The rest of the site is served as static files.

## Publish future changes

Once GitHub Pages is configured, pushing a commit to `master` automatically triggers another deployment:

1. Make and test the changes locally. For a local preview, run `python -m http.server 8000` from the repository root and open `http://localhost:8000`.
2. Commit and push the changes to `master`.
3. Wait for the Pages deployment workflow in **Actions** to finish, then refresh the live site.

There is no `npm install`, build command, backend, or API key required for the current project.

## Progress and privacy when moving to the live site

Journey notes, completion dates, workbook settings, template drafts, and practice photos are saved in the current browser. Browser storage is separated by website origin: data saved on `localhost` will not automatically appear at the GitHub Pages address. Before switching, export an Inkback backup from the local version, open the deployed version, and import that backup there. Backups are not encrypted, so keep the JSON file private. Clearing browser data can delete local progress if you have not exported a backup.

Inkback does not upload your writing, designs, or practice photos to its own server. External font and OCR resources are downloaded from their providers, and normal network request information may be visible to those providers.

## Troubleshooting

- **The site shows a 404:** In **Settings** → **Pages**, verify the source is `master` and the folder is `/(root)`. Confirm `index.html` is in the repository root and check the latest Pages run in **Actions**.
- **A page or image is missing:** Open the address with its feature folder, such as `/handwrito/journey/`, and check that the matching folder was committed. Wait for the latest deployment to complete.
- **The new version is not visible:** Check the Pages workflow status, then hard-refresh the browser or try a private window.
- **OCR or fonts are unavailable:** Check the internet connection and browser console; these resources use external CDNs.
- **Progress appears empty on the published site:** Import the backup you exported from the previous browser/origin. Browser storage does not sync between `localhost`, GitHub Pages, or other domains.

## Other hosting options

If you prefer a separate hosting dashboard or want preview deployments for branches, Netlify can also host this project as a static site. Connect the GitHub repository and leave the build command empty; publish the repository root (`.`). GitHub Pages remains the recommended first deployment because this repository needs no build configuration.
