# Deploy Inkback

This guide is for publishing Inkback as a static website. The project uses plain HTML, CSS, and JavaScript, so it has no build step, backend, account system, environment variables, or API key to configure.

## Recommended host: GitHub Pages

The repository is [`priyanshubishtme/inkback`](https://github.com/priyanshubishtme/inkback). Its expected GitHub Pages project URL is:

**<https://priyanshubishtme.github.io/inkback/>**

This is the expected address, not a confirmation that Pages is enabled. GitHub displays the actual published URL in the repository's Pages settings after the first successful deployment. GitHub Pages is available for public repositories on its free plan; if your repository or account plan does not allow Pages, see [Other static hosts](#other-static-hosts).

### How publishing works

```mermaid
flowchart LR
    local["Local project changes"] -->|Commit and push to master| repo["GitHub repository"]
    repo -->|Pages serves root files| pages["GitHub Pages"]
    pages --> site["Published Inkback site"]
    site --> browser["Visitor's browser"]
```

There is no compilation step between the repository and the browser. GitHub Pages serves the site's HTML, CSS, and JavaScript files directly.

## Enable GitHub Pages

1. Sign in to GitHub and open the [Inkback repository](https://github.com/priyanshubishtme/inkback).
2. Select **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **`master`** and folder **`/(root)`**, then select **Save**.
5. Open the repository's **Actions** tab and wait for the Pages deployment to finish successfully. The first run can take a few minutes.
6. Return to **Settings** → **Pages** and open the site URL GitHub shows there. The expected project URL is <https://priyanshubishtme.github.io/inkback/>.
7. Once the certificate is ready, enable **Enforce HTTPS** in Pages settings.

Choose `/(root)` because `index.html` is at the repository root. Active feature pages are in `write/`, `journey/`, `workbooks/`, and `scan/`; their relative links support the `/inkback/` project-site path. The old `/templates/` address redirects to Workbooks.

## Check the published site

After the Pages workflow succeeds, check the actual URL shown in GitHub settings:

- Home loads and the navigation opens Home, Write, Journey, Workbooks, and Scan.
- The four tool pages work at desktop and mobile widths.
- A Journey entry survives a refresh, and the backup panel can export and import data.
- A workbook opens a useful print preview, including the personal workbook maker.
- In Write, adjust a page and test print/download actions.
- In Scan, image cleanup works; OCR can load its external library and language data.
- The retired `/templates/` address opens Workbooks.

Google Fonts and the optional Home animation and Scan OCR resources are loaded from third-party CDNs, so those features need an internet connection. The rest of the site is served as static files.

## Publish future changes

Once Pages is configured, pushing a commit to `master` triggers a new deployment:

1. Run and check the project locally. From the repository root, start a preview with:

   ```sh
   python -m http.server 8000
   ```

   Open <http://localhost:8000> and stop the server with `Ctrl+C` when finished.
2. Commit and push your changes to `master`.
3. Check the Pages deployment in the repository's **Actions** tab.
4. After it succeeds, refresh the published site. If needed, hard-refresh or use a private window to avoid a cached copy.

No `npm install`, build command, backend, or API key is required for the current project.

## Move local progress to the published site

Journey notes, progress, self-checks, workbook settings, and compressed Journey photos are stored in the current browser. Browser storage is separated by website origin, so data saved on `localhost` will not appear automatically on GitHub Pages.

Before switching:

1. Open the local site and use **Your data & backup** → **Export backup**.
2. Open the published site in the browser where you want to use it.
3. Choose **Import a backup**, select the JSON file, and confirm.

Backup files are not encrypted and may contain personal notes and photos. Store them privately. Inkback does not sync data between devices; export and import a backup when you choose to move it.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| The site shows a 404 | In **Settings** → **Pages**, confirm the source is `master` and `/(root)`. Confirm root `index.html` is committed, and inspect the latest Pages run in **Actions**. |
| A page or asset is missing | Check that its feature folder is committed and use the link from the site's navigation. Wait for the latest deployment to complete. |
| The old version still appears | Check the Pages workflow status, then hard-refresh the page or try a private window. |
| Fonts, animation, or OCR do not load | Check the internet connection and browser console; these resources use external CDNs. |
| Progress is missing on the published site | Import a backup from the browser/origin where the progress was saved. `localhost`, GitHub Pages, and other domains have separate browser storage. |
| Print layout looks different | Use the browser print preview, choose A4 where relevant, and review scale and margins before printing. |

## Other static hosts

Netlify or another static host can also serve this project. Connect the GitHub repository, leave the build command empty, and publish the repository root (`.`). The host must serve `index.html` at the site root and preserve the active feature folders. Hosting on a different domain does not transfer browser progress; use the backup export/import workflow.
