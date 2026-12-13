# Sabura P/L — Version 2

A simple offline-first **purchase, sales and reports** app. Version 2 replaces the old dashboard with a new layout, picture-based item selection, editable records, a numeric PIN keypad and automatic day/night mode. There are **no batch/stock-period controls** in the app or PDF reports.

## Everyday use

1. Open **My items**. Add the things you buy and the products you sell. Choose a built-in picture icon or upload a photo. Enter the usual price and, for buying items, the category and unit.
2. Tap **I bought something** or **I sold something**. Tap an item picture, enter a quantity, check the price/date/total and save with your PIN.
3. Open **Purchases**, **Sales** or **Reports**. Tap any record to change its item, quantity, unit price or date, or delete it. Save/delete operations require the PIN.

**PIN: `5555`**, exactly four numeric digits. The on-screen keypad also accepts keyboard digits. The PIN is requested for each save, edit, delete, stock correction, item hiding/restoration, workspace restore and data clearing. An incorrect PIN or cancelling leaves saved records unchanged.

> This fixed, client-side PIN is a guard against casual changes, **not encryption or strong authentication**. Anyone with browser/developer access or the app source can bypass it. Backups are not encrypted. Do not use this as a security boundary for sensitive data.

## Reports: purchases and sales only

- **Money spent** = total purchase amounts.
- **Money received** = total sale amounts.
- **Money left** = sales minus purchases.
- Use **All dates** or **Today** to choose the reporting range.
- Waste is not subtracted a second time; its purchase cost was already counted.

This is a cash-style purchase/sales difference, not inventory-valued accrual profit. Unsold stock can make it different from final profit. Existing old batch references are retained **only as internal compatibility metadata** so previous backups and records remain readable. They are not used to calculate or filter the new reports, and completing a batch is no longer required to edit a record.

## Editing, stock and mistakes

- **My items → Change** edits item names, categories (including a custom category), prices and product ingredients. Historical bills are not rewritten by changing item defaults.
- **Remove from list** hides a reusable item; saved records, stock and recipe links remain. Use **Bring back** to restore it.
- Tapping a report record edits that specific transaction. New records store their exact ingredient/stock movements; editing reverses the old movement and applies the new one. Deleting reverses the known stock movement.
- Removing or reducing a purchase is blocked if doing so would make stock negative. Check physical stock under **Stock & waste → Correct**, or fix the relevant sales/waste entry first. Stock corrections are PIN-protected and change stock only, not money reports.
- Some older sales did not store their original recipe movements. The app displays a warning: editing/deleting these legacy sales changes the money report only and does not guess or replay ingredients. Check physical stock separately. Repeated edits keep this behavior.
- Ingredient deductions for selling items are **optional**. Leave recipe quantities at zero to track money only.
- Item units are kept unchanged once saved, to avoid silently reinterpreting existing stock and recipes. Create a separate item for a different unit.

## Temporary Clear data tool

Open **Reports → Clear data (temporary)**, or **Menu → Clear data (temporary)**.

- Download a backup first using the supplied button.
- By default this clears all purchase/sale/waste records and sets stock to zero, while keeping saved buying/selling items and recipes.
- Tick **Also remove all saved items and products** to start completely fresh.
- Enter `5555` to confirm. Nothing is cleared before the correct PIN.
- The app requires a **Before clearing data** local recovery copy before committing the reset. Restore it from Backup & restore if needed. If recovery storage fails, clearing stops.

The tool remains available until removed in a later release; it does not expire automatically.

## Pictures, icons and appearance

All sections and main actions have **bundled local SVG icons**—no emoji font, external font, icon CDN or network connection is required. Each saved item can have a selectable picture icon or its own photo. Uploaded photos are resized locally to at most 256 × 256 pixels and stored in the workspace; choose JPG/PNG/WebP images under 8 MB. They travel inside PDF/JSON backup data. The readable PDF uses standard Latin text; unsupported scripts appear as `?` in its text preview, while embedded restore data stays Unicode-lossless. PDF thumbnail printing is not implemented.

**Automatic appearance** uses the device's local timezone: Day from **07:00 to 18:59**, Night from **19:00 to 06:59**. It refreshes every minute and when returning to the app. Correct the device clock/timezone if it looks wrong. The sun/moon button also offers **Automatic / Day / Night** overrides, saved on that browser.

## Offline use and backups

Open the production app once online and wait for **Offline app ready**. After that the same bookmarked URL works offline. Service workers require HTTPS (or localhost); plain HTTP LAN addresses do not install the offline app. Development mode does not install a service worker.

All data lives in this browser's localStorage. There is **no backend/cloud sync**. Online status does not imply server backup. Clearing browser data, private-mode cleanup, changing browsers/URLs or losing the device can lose local data. **Keep external backups.**

**Backup & restore** provides:
- A readable PDF report containing embedded full-workspace restore data.
- JSON backup as an alternative; original Version 1 JSON/PDF backups remain accepted.
- Upload/restore with a review screen and PIN confirmation before replacing current data.
- Up to 10 local safety copies, including daily snapshots, pre-change/pre-clear/pre-restore copies and pre-update copies.

Keep the **original** downloaded PDF. Editing, scanning or print-to-PDF may remove its restore payload. Invalid files are rejected without replacing current records. If storage is blocked/full, the app stops saving/clearing rather than claiming success. Local safety copies cannot protect against device loss.

When moving from the Arena preview to GitHub Pages, export a backup and restore it at the new URL. Each browser/origin has independent storage. Avoid simultaneous editing in multiple tabs; another tab changing the workspace marks this tab stale and blocks writes until reloaded.

## Same-link updates

Keep using **https://arsath62.github.io/sabura-P-L/**.

After a release is deployed, save your work in all tabs and select **Check for updates**. The app downloads the complete new shell, requires a local recovery copy, activates the new build and reloads **at the same address without clearing records**. It shows latest/offline/error states when appropriate. Other open tabs must reload before writing again.

To reach Version 2 from an old app, use its existing **Check for updates** button. If that button is absent, reopen online, close all Sabura tabs and reopen the same address again. Check the installed build in the Updates screen; Version 2 starts with `2.0.0-`. Future releases must continue to validate/migrate existing data; the update mechanism is not a substitute for compatible data migrations.

## Run locally

Requires Node.js 22+ and npm:

```sh
git clone https://github.com/Arsath62/sabura-P-L.git
cd sabura-P-L
npm ci
npm start
```

For production/offline testing:

```sh
npm run build
npm run preview
```

Open `http://localhost:4173`. The port is local only; GitHub Pages does not use a port number.

## GitHub Pages

The repository includes checks and a deployment workflow. Select **Repository Settings → Pages → Build and deployment → Source → GitHub Actions**. Merging a release into `main` triggers **Deploy Sabura to GitHub Pages**. If Pages was enabled afterward, rerun the workflow from Actions. Relative assets and scope-relative service-worker caches support repository subpaths and custom domains.

The service worker precaches each complete production build and serves its matching shell/assets offline. Cached app files are separate from business localStorage. Cache versioning includes the generated HTML and worker source.

## Tests

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit coverage includes accounting, PIN validation, theme boundaries, exact stock reversal, record editing/deletion, legacy-sale safeguards, backward-compatible PDF/JSON restore, validation, snapshots and storage failures. Browser coverage runs on desktop and mobile: PIN failures/cancellation, item/picture setup, report edits, delete guards, offline purchase/sale/PDF restore, local recovery after clearing, photos, day/night selection and installing an update at the same URL with saved data preserved.

CI runs unit tests, a production build and Chromium tests on pushes/PRs. Build outputs, browser binaries, dependencies and test artifacts are excluded from Git.
