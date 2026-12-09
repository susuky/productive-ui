# Portable Training Atlas 368

`atlas-refinement-368-after.tar.gz` expands to `atlas-refinement-368/`. It includes the complete application source, built web app, small public assets, launch/build configuration, browser tools and native inputs. `atlas-refinement-368-before.tar.gz` contains the complete unchanged application baseline in `atlas-refinement-368-before/`.

## Static exercise media

The application uses the existing shared static-media release. It contains all 2,658 original files (1,041,328,346 bytes). User-uploaded original attachments are embedded in each native `.atlas` input.

```sh
tar -xzf atlas-refinement-368-after.tar.gz
curl -L -o atlas-static-media-325.tar.gz https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz
tar -xzf atlas-static-media-325.tar.gz -C atlas-refinement-368
```

The resulting `atlas-media/` directory is used by `atlas-dist/exercise-media → ../atlas-media` and `atlas-source/apps/web/public/exercise-media → ../../../../atlas-media`. For the before package, extract the same media directory into its top-level package directory.

## Dependencies and launch

Use Node 24.15.0 and Python 3. Install `atlas-source/package-lock.json` with `npm ci` inside an owned copy of `atlas-source`, or link an existing compatible `node_modules` read only. Dependencies, browser profiles, local accounts, credentials and build caches are not in these archives. Follow `REVIEWER-START.md` to launch an independent local server and restore through the normal product UI.

## Native inputs

- `inputs/atlas-complete.atlas`: complete supplied 183 records, 3 original attachments, 3 original drafts.
- `inputs/transfer1-input.atlas`: 200 records after the first new workout and subsequent offline work.
- `inputs/transfer2-input.atlas`: 215 records after the second new workout in the first restored account.
- inputs/inherited-358-workspace.atlas: unchanged complete iteration input, 215 records, 4 original attachments, 5 drafts.
- inputs/final-workspace.atlas: complete 215 records, 4 attachments and 7 drafts after real planning work, a whole-process cold start and two empty native transfers.
- inputs/saturday-complete-pending.json and inputs/wednesday-complete-pending.json: every named UI field of the two new pending plans.

Full bilingual note inputs and UI readback expectations are included beside the native inputs.

## Rebuild

```sh
cd atlas-refinement-368
node build.mjs
```

The build uses `build.config.mts`, Vite `--configLoader native`, and owned `vite-cache`, `atlas-dist`, and `atlas-public-small` paths. The relative dist media link is recreated after Vite clears output.

## Browser and comparison tools

`review-tools/package.json` declares Playwright. Set `REVIEW_TOOLS_NODE_MODULES` and `REVIEW_BROWSER_PATH` to the installed tooling and Chrome executable. The headful controller accepts JSON lines and records actual actions:

```sh
REVIEW_TOOLS_NODE_MODULES=/owned/node_modules REVIEW_BROWSER_PATH=/path/to/chrome node review-tools/controller.mjs /owned/browser-profile
```

A line `{ "id": "location", "code": "return page.url();" }` reads the current page. A line `{ "id": "close", "stop": true }` closes the browser. `--offline` configures offline networking before the first application navigation.

```sh
python3 review-tools/full_compare.py left.atlas right.atlas transfer --evidence-dir /owned/comparison
```

The comparison includes every record value, draft header and original attachment byte. It records the explicit one-to-one owner UUID mapping. Use `--allow-new` when checking retention across intentionally added work. Existing archive chunk labels are format indexes; these tools compute no new digest.

## 繁體中文

主封裝包含完整來源、已編譯產品、工具與輸入；大型既有動作媒體使用同一份共用封裝。請在自己的空白 runtime 與瀏覽器設定檔啟動，再由產品原生還原入口載入 `.atlas`。`atlas-complete.atlas` 保留最初全部資料；final-workspace.atlas 同時包含全部既有訓練與新建立的兩份完整課表草稿。
