# 頁邊 — a local neighbourhood bookshop

Open **index.html** in a modern browser. The complete app, catalogue artwork and display font are included in this folder. No installation, account, payment service or network connection is required for this local version.

## Use the bookshop

1. Browse the shelf, choose a category, or search by title or author.
2. Open a book to read its description, or select **＋ 預留** to add it directly. Inside a book, the description scrolls while the existing **清單 / ＋ 預留** actions stay in view.
3. Open **預留清單**. Adjust quantities, enter a name and contact, choose a pickup date, and write the complete note.
4. Select **確認預留**. The saved receipt includes the reservation code, date, books, quantities, total and full note. **下載預留單** downloads a readable text copy.

The current cart and entered fields are saved as a draft. Closing the panel or reloading the same page continues that draft. The receipt appears after the browser accepts the saved reservation.

## Work at the counter

Open **店內預留**. Pending reservations are grouped as **今天取書**, **已過取書日** and **接下來**. Each row keeps its date, customer, book titles, quantity and total together.

- **已取書** completes a pickup directly from the list. The in-flow **復原** action reverses it.
- **查看** opens the complete contact and note. Use **修改取書資料** to change the contact, date or note.
- **取消預留** moves the reservation to **已取消**. **恢復待取** is available from completed and cancelled records.
- The **已取** and **已取消** tabs retain the original book snapshots and notes.

Draft edits to a reservation survive reload. **儲存修改** applies them; **取消修改** returns to the saved values.

## Put your books on the shelf

The initial eight books, authors, descriptions and cover illustrations are original sample content.

Use the header **⋯** button, then **管理書目**. Add or edit a title, author, category, price and description. Choose a cover treatment and set the book to **可預留**, **暫停預留** or **未上架**. Earlier reservations retain the book details they were created with.

## Move to another computer

1. On the current computer, open **⋯ → 匯出全部資料**.
2. Copy this complete app folder and the downloaded JSON file to the other computer.
3. Open **index.html**, then **⋯ → 匯入另一份資料**.
4. Choose the JSON file, review its book and reservation counts, then select **匯入並取代**.

The file includes all catalogue records, every reservation status, full notes, the unfinished cart and pending edit drafts. Import replaces the destination browser's current workspace after the visible confirmation.

This version uses the browser as the bookshop's local workstation. Continue in the same browser and file location. When changing a browser or moving the folder, transfer the data with the steps above.

## Files and development

- `index.html`: semantic page shell and navigation.
- `styles.css`: the shared visual system, responsive layouts and embedded display font.
- `refinement.css`: text-sized card wrapping and the book panel reading/action layout.
- `catalog.js`: editable original starter catalogue and vector cover art.
- `app.js`: all customer, counter, catalogue, persistence and transfer behaviour.
- `sw.js`: the HTTP preview's offline cache.
- `ASSETS.md` and `FONT-LICENSE.txt`: asset provenance and font attribution.

These are the full source files; there is no build step or runtime dependency. To preview through HTTP, run `python3 -m http.server 8000` from this folder and open `http://localhost:8000/`. The service worker caches the local entry and assets after the first successful visit. Direct file opening works offline from the start.

Data uses the local-storage key `yebian-bookshop.v1`. Native transfer files have `app: "yebian"`, `version: 1` and a complete `data` object. Notes remain strings with their original line breaks and Unicode characters.
