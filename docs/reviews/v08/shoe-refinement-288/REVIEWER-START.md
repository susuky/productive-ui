# 履修所 — reviewer start

## Brief

「幫我做一個小型修鞋店每天會用的店務工具。我要記下客人的鞋、原始照片、要修什麼、報價和取件時間，知道哪些還沒修好、哪些可以通知客人，手機也要好用。外觀和操作由妳決定。」

## Application

Frozen source: `/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/frozen-source`.

No dependency installation or build is needed. Start `server.cjs` with the provided Node executable and an unused allocated PORT. Open that localhost address with a new browser profile.

```bash
PORT=25842 /home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/frozen-source/server.cjs
```

## Native input files

`/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/reviewer-inputs`

- native-work.json — complete native workspace.
- records.json — original fictional customer text.
- lin-oxford-original.png and chou-canvas-original.png — complete original synthetic shoe-condition illustrations.
- Corresponding SVG sources and media-provenance.md.

The application's 資料 dialog imports the native workspace. A new empty profile can also be used for manual intake with the supplied records and original PNG files.
