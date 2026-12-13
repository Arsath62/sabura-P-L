# Sabura P/L

An offline-first expense, sales, inventory and batch profit tracker for small businesses. No login or backend is required. Built with Vite, vanilla JavaScript and pdf-lib, with all runtime assets served locally.

## Run on your computer

Requires **Node.js 22+** and npm.

```sh
git clone https://github.com/Arsath62/sabura-P-L.git
cd sabura-P-L
npm ci
npm start
```

`npm start` runs the development app. To test **real offline support**, use the production build instead:

```sh
npm run build
npm run preview
```

Open `http://localhost:4173`. For a phone or another device, deploy using HTTPS as described below. Service workers require HTTPS (or localhost); a plain HTTP LAN address does not support offline installation.

## Run from GitHub Pages

The repository includes automated checks and a GitHub Pages deployment workflow. To publish:

1. Merge the app pull request into `main`.
2. Open the repository **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. The **Deploy Sabura to GitHub Pages** workflow runs on pushes to `main`. If it ran before Pages was enabled, rerun it from **Actions** (or use **Run workflow**).
4. Open the URL shown by the deployment, normally `https://arsath62.github.io/sabura-P-L/`.
5. Open the app once online and wait for **Offline app ready** at the bottom. Bookmark that same URL. You can now reload and enter data without internet.

Relative assets and scope-relative service-worker caching support both repository subpaths and custom root domains. Every build gets a content-versioned app cache. Updates download online without interrupting entry. Use **Check for updates** in the sidebar (or **Updates** on mobile) to install a published update and reload at the same address. Finish saving in every tab first. The button creates a local **Before app update** recovery copy, activates the new cached build, and reloads without clearing business data. It stops on save/recovery/storage errors. Other open tabs block further saves until reloaded. If no update is available or the device is offline, a clear status is shown. Closing all Sabura tabs and reopening online also applies waiting updates. Business data is separate from the app cache.

**Each URL/browser has separate storage.** Moving from a preview URL to GitHub Pages does not transfer data automatically: export a backup first, then restore it at the new URL.

## First-time setup

New workspaces open completely empty: no sample logs, inventory or products. If this browser has older sample data, choose **Start completely fresh** and confirm. A recovery copy is saved before clearing.

1. Choose **Set up my business** (or **Settings** on mobile).
2. Set your business name and save it.
3. Add reusable expense items with unit prices.
4. Add products with selling prices and ingredient quantities used per sale.
5. Record expenses to add stock, then sales to deduct recipe ingredients.

Day-to-day entry uses buttons and dropdowns. Fractional expense/wastage quantities are supported with selectable increments. Inventory, settings, and backups are accessible on phones as well as desktops. Sales that exceed available ingredient stock are rejected without partial deduction.

## Easy backup and recovery

Choose **Export backup** or **Backup & restore**:

- **Download PDF backup:** a readable P/L report with entry history **and embedded full workspace data** (inventory, recipes, batches, expenses, sales, wastage).
- **Download JSON backup:** a smaller alternative, compatible with the original app's JSON backups.
- **Restore:** choose or drag in the original Sabura PDF/JSON, review its business name and entry counts, then confirm. Restore replaces local data rather than merging and duplicating entries.
- **Recover from this device:** review automatic daily snapshots or the copy made before a previous restore. Up to 10 recovery points are retained. Restoration stops if it cannot save the pre-restore recovery copy.

Both exporting and importing work offline after the app is installed. Only **original Sabura-exported PDFs** can be restored: generic reports, scans and print-to-PDF copies do not contain the required data. Do not edit or print-to-PDF a backup. Full Unicode data is preserved in the embedded backup; the readable PDF uses standard Latin fonts, so unsupported characters appear as `?` in the report only.

The app reminds you to download a backup each day and shows the last download time. A browser cannot verify where you kept a downloaded file: keep it in a private external drive/cloud folder or another device. Backups contain unencrypted business data; share them carefully.

### Important data-safety limits

- Data is saved in **this browser's localStorage**. Online status does not mean cloud sync. **There is no backend or automatic off-device backup.**
- Local recovery points are additional browser copies, not protection against device loss, browser clearing, or private-mode cleanup. Download external backups regularly.
- If existing data is corrupt, it is not silently overwritten; the app opens recovery tools. Invalid uploads do not replace existing data.
- If browser storage is full or blocked, a visible warning replaces the saved status. Download a backup before closing the page, free storage and use **Try saving again**.
- Do not edit the same workspace in multiple tabs. The app warns and blocks further saves when another tab changes its main data; reload before continuing.

## Accounting model

Money is stored as integer paise. Each entry is assigned to the active stock cycle. Complete a batch only when its old stock is consumed. Adding new stock can optionally complete the old batch and start a fresh cycle. The app does not independently verify physical batch completion, allocate inventory FIFO, or reassign old entries.

Net profit = sales minus stock purchases and operating expenses. Open-batch purchase-based profit is **provisional** until the cycle is complete; this is not an accrual/COGS report. Wastage reduces inventory but does not subtract purchase costs twice. The sample inventory is illustrative, not a reconciled historical stock audit.

## Tests and production build

```sh
npm test                         # accounting, validation, PDF/JSON and recovery tests
npm run build                    # build and stamp offline cache version
npx playwright install chromium # one-time browser install
npm run test:e2e                  # desktop + mobile browser tests
```

Browser tests exercise fractional expenses, offline reload and continued entry, PDF download and restoration while offline, invalid uploads, and mobile settings access. GitHub Actions runs the unit tests, production build and Chromium browser tests on pushes and pull requests. The production bundle is also uploaded as a workflow artifact. `dist/`, dependencies and test artifacts are excluded from Git.

## Publishing future updates

Deploy new releases to the **same GitHub Pages address**. Users do not need another URL, another account, or a reinstallation. After deployment they select **Check for updates**. This checks the server, downloads the complete app shell, creates a local recovery copy, and reloads once the new worker controls the page. Failed downloads leave the current cached build available. Updating never clears localStorage, resets a workspace, or changes saved inventory/entries. Always maintain external PDF/JSON backups as well; local recovery copies do not protect against device loss.

The first release containing this button must reach existing users once through the previous close-all-tabs/reopen-online update flow. Later published releases can use the button. Schema changes in future code must continue to preserve or explicitly migrate existing saved data; this updater is not a substitute for backward-compatible data migrations.

## Simple daily workflow

The home page has three large actions: **I bought something**, **I sold something**, and **Something was wasted**. New users get a four-step checklist with one **Start here** button at a time. Setup separates **Items I buy** from **Products I sell**; empty entry screens link directly to the missing setup step. Quantity shortcuts (1, 2, 5, 10) reduce repeated taps.

The totals use plain language: **Money spent**, **Money received**, and **Money left**. These use the same purchase-based accounting as before; the **How to use** guide explains that open-stock-period profit is provisional. Optional stock-period details are collapsed by default. No migration, reset or change to saved records is required for this interface update.

## Change and remove items safely

Use the large **My buying items** and **My selling items** buttons on the home page. They are also reachable from setup and the buying/stock screens.

- **Change a buying item:** update its name, category (including an optional custom category) or usual unit price. This changes future defaults only. Historical bills, stock quantities, recipe links and units are not rewritten.
- **Remove a buying item:** an unused zero-stock item with no history or recipe links is deleted. Otherwise it is hidden from future buying selections (`archived: true`) while keeping stock, recipes and past bills. **Removed items → Bring back** restores it. Wastage can still be logged against its remaining stock. Selling products continue to deduct linked ingredient stock.
- **Change a selling item:** update its name, selling price or per-sale ingredients. Historical sales and past deductions are unchanged. Removing a selling item hides it from future sales; it can be brought back.
- **Change one purchase bill:** use **Change / remove** next to the amount in the expense list. Its category can be corrected independently of item defaults. Deleting a mistaken bill reverses both its expense and purchased stock, and is blocked for completed stock periods or insufficient remaining stock.
- Management operations validate the candidate state and save a **before-change recovery copy** before committing. If recovery storage is blocked/full, the operation stops instead of silently changing records.

Large category-icon item tiles show names and prices for selection. The normal dropdown remains available. Main daily buttons include Tamil hints, and optional stock-period controls are tucked away. These are aids to clarity, not a claim of tested literacy accessibility; user feedback should continue to guide improvements.
