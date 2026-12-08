# 履修所 — reviewer setup

## Ordinary brief

「幫我做一個小型修鞋店每天會用的店務工具。我要記下客人的鞋、原始照片、要修什麼、報價和取件時間，知道哪些還沒修好、哪些可以通知客人，手機也要好用。外觀和操作由妳決定。」

## Runnable frozen source

Source directory:

/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-270/frozen-source

Run with the existing Node binary. Choose an unused port in your own allocated range.

```bash
PORT=25561 /home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-270/frozen-source/server.cjs
```

Open http://127.0.0.1:25561 in a new browser profile. This app has no package installation or build step. The source also includes index.html for local file opening.

## Native inputs

Input directory:

/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-270/reviewer-inputs

- native-work.json — complete native workspace input containing two records, their original media and pending work.
- records.json — complete original fictional customer record text and pending changes, for native manual entry.
- lin-oxford-original.png and chou-canvas-original.png — original 1600 × 1200 shoe-condition image inputs.
- Corresponding SVG source files and media-provenance.md accompany the original images.

The images are original synthetic shoe-condition illustrations. All original customer/repair/pending content is retained in the inputs outside the application source.

To load the native workspace using the application, open **資料**, choose native-work.json using **匯入資料**, and confirm **匯入這份資料**. To begin with manual intake, use a fresh profile and **＋ 接件**, then enter the full records.json text and select the corresponding PNG through the native file input.

The reviewer may operate the app and inspect its frozen source and these inputs independently.
