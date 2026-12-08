# 履修所 — reviewer start

## Brief

「幫我做一個小型修鞋店每天會用的店務工具。我要記下客人的鞋、原始照片、要修什麼、報價和取件時間，知道哪些還沒修好、哪些可以通知客人，手機也要好用。外觀和操作由妳決定。」

## Application

Frozen source:

`/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-281/frozen-source`

No dependency installation or build is needed. Use an unused port in your allocated range. Example:

```bash
PORT=25682 /home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-281/frozen-source/server.cjs
```

Open `http://127.0.0.1:25682` in a new private browser profile.

## Native input files

`/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-281/reviewer-inputs`

- native-work.json — native workspace file.
- records.json — complete original fictional customer input text.
- lin-oxford-original.png.
- chou-canvas-original.png.
- Corresponding SVG sources and media-provenance.md.

The image inputs are original synthetic shoe-condition illustrations. Their full files and all original text are supplied outside the application source.

The app's 資料 dialog accepts native-work.json through its file input. A new empty profile can also be used for manual intake with records.json and the PNG files.
