# Atlas: complete interface messages across three locales

## Result

The actual backup UI was replayed before and after in Traditional Chinese, English and Japanese at 320 CSS pixels. The candidate shows a localized invalid-file message, complete preview counts and a complete restoration sentence in all three languages. Each full restoration contains 91 records and three original media files.

| Observation | Before | Candidate |
|---|---|---|
| English invalid native-file message | Chinese fallback | English recovery instruction |
| Japanese invalid native-file message | Chinese fallback | Japanese recovery instruction |
| Japanese restoration sentence | Record sentence followed by an appended attachment fragment | One complete sentence with both counts |
| English singular count in the actual formatter | Unconditional plural in download and preview fragments | Singular or plural selected with Intl.PluralRules |
| 320px completion layout | Full message visible | Full message visible; no horizontal overflow |
| Browser page errors | None | None |

## Implementation

The three frontend files are BackupBundles.tsx, lib/backup-copy.ts, and lib/translations/runtime.ts. Counts use the existing locale number formatter. Download, preview and restoration messages are authored as complete sentences. The existing invalid-file error now maps to the selected interface language. The earlier completed-restore durability fix remains present.

Productive UI's interaction reference now includes a compact workflow for inventorying the touched journey's messages, maintaining consistent names and actions, using complete messages and named values, choosing locale-aware plural rules and formats, and observing supported languages in actual empty, error, busy and completed states.

## Runtime evidence

The original 91-record native input remains unchanged. For Chinese and Japanese completion journeys, the runner first restores the original file, changes the language through the normal Preferences form, then creates a new native backup through the normal UI. Those complete native files are retained and supplied unchanged to both compared sources. No application state is injected.

- [Actual UI results](../../../../evidence/v08/locale-copy-230/ui/normal-1/result.json)
- [Actual formatter and invalid-file error values](../../../../evidence/v08/locale-copy-230/actual-message-values.json)
- [UI replay](ui-replay.py)
- [Actual message observation](observe-messages.mjs)
- [Build](../../../../evidence/v08/locale-copy-230/build-2.log)

There are six comparison journeys and two UI-authored locale input preparations. Every owned Chrome process and private runtime is closed. The runtime record includes empty, invalid-file, full preview and completed screenshots, displayed text and observed HTML for every locale/source pair.

The actual formatter also records zero, one, two, 91 and 1,234 records with zero, one and three attachments in each language. These are formatter observations; the physical native UI restoration uses the full 91-record workspace.

The initial message-only pass and pre-translation build are retained. They exposed the untranslated invalid-file error, which the second build and all three real candidate UI journeys resolve. The shipped source receives a new independent review separately.
