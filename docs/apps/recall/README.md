# Recall

Build flashcard decks, review due cards on your phone and take your place with you when you change devices. Recall works in English and Traditional Chinese.

[Open Recall](https://susuky.github.io/productive-ui/apps/recall/) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/recall) · [MIT license](../../../LICENSE)

## Original request

> 我想自己做一疊單字或問答卡，在手機每天複習。能按主題做幾副牌、把 CSV 貼進來或整批匯入、點開看答案，記不住的要在這回再考我、記住的排到下次。能改錯字、復原手滑、關掉再繼續、匯出所有資料帶去另一台電腦。

## Correct an existing deck

Review **le sentier** in [the sample](french.csv), then open the deck name and choose **Import CSV**. Importing that file again shows two identical cards and leaves the deck at two. Change the first answer in the CSV, preview it and select **Use CSV** to replace that answer. **Keep current** leaves an answer alone. Expand the lists to check additions and skipped rows.

Recall matches questions in this deck after trimming outside spaces and normalizing Unicode. Accents and case matter. If several saved cards have the same question, choose the card to change. Corrections keep the schedule and review order. **Undo** reverses the last rating and keeps your corrected answer.

## Make a deck

For a first deck, choose **Import CSV**, name the deck and try [two French flashcards with Traditional Chinese answers](french.csv). Select **Preview**, then **Import**. Your draft survives a reload.

To start by hand, choose **Create a deck** or try the three sample decks. Add cards one at a time, or choose **Import CSV** from the deck name menu. Paste two columns or select a UTF-8 file. Check the header option and preview the first few cards before importing.

```csv
question,answer
le sentier,the trail
la clairière,"a clearing, often in a forest"
```

On a phone, **Decks** opens your collection. The stacked layers beside the deck name open **All cards** to search and edit either side.

## Review

Tap the question or press Space. **Again** (1) puts it at the back of the current queue. **Got it** (2) schedules the card for tomorrow, then 3, 7, 14, 30 and 60 days after successive correct answers. It stays at 60 days until an **Again** resets the interval. Dates follow the device’s calendar.

Use the pencil to fix a typo. **Undo** (Ctrl or Command + Z) reverses the last rating in the deck and keeps text edits. The next time you open Recall, each deck retains its queue and any revealed answer.

## Save and transfer

Recall stores decks, review schedules and the current draft in this browser’s `localStorage` under `recall.workspace.v1`. After a complete first load over HTTPS or localhost, the app can reopen offline.

If two tabs save at once, Recall keeps the conflicting version in its own tab. Choose **Export JSON** there before closing it. Confirming **Open saved decks** discards that tab’s edits. In browsers without Web Locks, use a single tab for edits.

Choose **Backup → Export all decks as JSON**. On another device, choose **Import backup** and confirm the deck and card counts. A clean browser restores the entire workspace, including language. If decks already exist, the imported decks are added as separate copies. The picker numbers identical names so you can tell copies apart without renaming the originals. Export before clearing browser data.
