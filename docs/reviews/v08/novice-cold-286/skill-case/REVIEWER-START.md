# Cue Desk — neutral review entry

## Ordinary request

「幫我做一個小型演出場館每天會用的演出工作台。我想記下每一場的時間流程、誰負責、上台前還有哪些事沒完成，現場拿手機就能勾掉完成的工作。每場有很多細節，關掉後要能接著做，也能把資料交給下一班。外觀和操作由妳決定。」

## Frozen builds

Both are plain HTML/CSS/JavaScript applications. They need no build or package installation.

- Build A: /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-286/skill-case/review-source/a/
- Build B: /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-286/skill-case/review-source/b/

Serve the parent review-source directory on your own authorized unused localhost port. Open /a/ and /b/ respectively. Example:

```sh
python3 -m http.server YOUR_PORT --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-286/skill-case/review-source
```

Use a fresh Chrome profile for each build. The applications save work by origin; separate profiles keep the workspaces independent. Start from empty, use visible controls, and retain the entire native data.

## Existing work

The complete ordinary input is:

/home/nvidia/ping/productive-ui/evidence/v08/novice-cold-286/skill-case/original-input.json

It contains two complete shows, eleven tasks, full detailed notes, history and one unfinished edit. Use the application's visible 資料 → 匯入場務資料 control. Do not shorten notes or replace the file with a smaller fixture. All input is text; this request supplied no image assets.

A further complete work set, suitable for a later return/transfer exercise, is:

/home/nvidia/ping/productive-ui/evidence/v08/novice-cold-286/skill-case/final-native-export.json

## Independent observation

Before opening either UI, write your own judgment criteria. Operate the ordinary request on desktop and 390/320 px phones, including working with complete existing content, editing, completing work, unfinished work, return, and transfer followed by new work. Use actual 200% text and keyboard/touch when assessing those conditions. Choose the ordinary operations yourself.

Record the first failed attempt as it happens. Say whether you would choose each result for daily work, whether it is world-class, and what concretely affects that judgment. Use your own scores.

This entry, the ordinary request, the frozen app source required to run it, and the complete native input are the review's materials. Keep other reports, ratings, design notes and comparison explanations out of the first review. Preserve your own screenshots and exports in your assigned scope. All source here is read-only.
