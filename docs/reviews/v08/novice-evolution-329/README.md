# 銀鹽 — film lab workspace

A complete film intake, processing, original-file and payment workspace. The runnable application is `final-source/`; the shared service uses Python's standard library.

## Start

```sh
cd /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-evolution-329
./start.sh
```

Open `http://localhost:26561` on the laptop. For the phone, open the laptop's local network address with port `26561`, for example `http://192.168.1.20:26561`, while both devices are on that network. Keep the laptop service running while the devices share saved work. Stop it with Ctrl+C.

The first start seeds `runtime/workspace.json` from `final-native-work.json`. Later starts reopen `runtime/workspace.json`, including subsequent saved changes. `frozen-runtime/` is the retained delivery snapshot. `./start.sh 26567` selects another port.

To start an empty workspace in a separate directory:

```sh
python3 server.py --bind 0.0.0.0 --port 26567 --source final-source --data runtime-empty
```

## Everyday work

- **＋ 接件** creates a work order. Add each film roll with its process, scan format, price and complete instructions. **關閉** retains an unfinished intake; **繼續接件** resumes it.
- Select a customer to see rolls, original attachments, agreed time, collection instructions and payments. **修改要求** opens that roll's text directly. The agreed time opens its own editor.
- Add original files to their roll. Download links return the original bytes. Drafts also retain and expose their original attachments.
- Advance each roll through processing, scanning, ready and delivered. The individual work-history entry can reverse a mistaken stage while preserving a later note.
- **記錄收款** records date, method, amount and note. The workspace shows total, paid and balance.
- **下載交付包** creates one standalone HTML file with the agreed details and per-roll original downloads. Send that file to the customer through the shop's usual channel. **複製完成通知** prepares the completion message.
- **資料 → 匯出完整工作室** downloads work orders, drafts, history, undo/redo and all original files together. **還原工作室備份** opens that complete work on another installation.

Saved work synchronizes through the running laptop service. Each browser retains its current draft while other devices update saved records. Conflicting edits display both field values for a choice before continuing. The complete workspace export carries unfinished drafts between installations.

After a successful first visit, the cached application and local work reopen offline on `localhost` or a trusted HTTPS origin. For offline reopening on a phone, use a trusted HTTPS address for the service. The HTTP network address above supports shared online use. `navigator.onLine`, the actual network request and saved data are recorded separately in the verification evidence.

## Included work

The final native file includes the original three orders and the original unfinished Chen draft, unchanged. It also includes SR-0043 (two rolls delivered; NT$840 collected), SR-0044 (saved offline), SR-0045 (NT$420 total, NT$120 deposit) and the unfinished 蘇芷庭 intake with its original attachment. Original input files and the input-native document are in `input/`.

## Runtime and evidence

The application needs Python 3 and a browser; there is no package installation or build step. Initial operations, layouts, keyboard, touch and native browser zoom were observed in installed Chrome 152.0.7977.82. That runtime later terminated with SIGSEGV during a native download. The unchanged export path completed against the identical saved state in the already-installed Chrome for Testing 159.0.8154.6; cold offline return and both empty restores were completed in that runtime.

- `reviewer-entry.md`: neutral task and startup entry.
- `report.md`: decisions, observed results and first failures.
- `evidence-index.md`: exact native observations and rendered-view paths.
- `source-change.diff`: before-to-final source changes.
- `before-source/`, `first-usable-source/`: retained complete original and first usable app.
- `final-source/`, `server.py`, `start.sh`, `final-native-work.json`, `frozen-runtime/`: complete delivered app, data and startup.

Service-worker origin requirements: [MDN Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API).
