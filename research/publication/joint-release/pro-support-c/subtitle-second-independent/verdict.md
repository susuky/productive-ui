# Subtitle Studio — second independent review

## Verdict

**Pass for the requested workflow. No actionable product defect found. The review freeze may be released.**

The review began from `AGENTS.md`, `docs/apps/subtitle-studio/README.md`, and product source. No author/reviewer reports or pre-existing support-c evidence were read. No product files were edited, committed, or pushed. Every fixture, script, downloaded subtitle, decoder output, screenshot and report is confined to this directory.

## What was exercised

Real Files menu file choosers imported the local Sundown video, newly authored SRT/VTT fixtures, a downloaded current project, and an early JSON fixture whose cues and undo-history cues have no `payload` property. The editor ran at 1440×900 and a fresh touch/mobile browser context at 390×568. Only one Chrome process ran at a time.

| Workflow | Observed result | Evidence |
| --- | --- | --- |
| Formatted SRT import | Italic, uppercase bold, underline, nested italic/bold, line breaks, ampersand, and `Tickets < $5` produced the intended readable text. | `formatted-input.srt`, `results.json → srtImportedUI` |
| SRT time fix and export | Move cue changed 3.000–5.500 to 3.100–5.600. FFmpeg decoded the original and exported SRT into the same readable lines. Exported SRT is plain text as documented. | `formatted-timed.srt`, `srt-original-decoded.ass`, `srt-export-decoded.ass` |
| SRT → VTT formatting | The native browser parser retained italic/bold/underline markup and decoded the readable text correctly. | `formatted-timed.vtt`, `results.json → srtToVttNative` |
| Local reload and keyboard Undo | The local video reopened from stored media; cue timing persisted. Ctrl+Z outside a field restored the original 3.000–5.500 interval. | `results.json → srtReopenedUI / srtUndoAfterReloadUI` |
| Conforming VTT NOTE | A multi-line production note remained metadata. The editor and original/exported native tracks each contained three actual cues. The entire NOTE text remained in exported VTT and was absent from decoded SRT dialogue. | `valid-notes-input.vtt`, `valid-notes-moved.vtt`, `valid-notes-srt.ass`, `focused-results.json` |
| Cue identifiers and inline times | `NOTEbook-02` survived export. Move cue +100 ms moved the cue to 3.100–5.600 and its embedded word timestamp from 3.900 to 4.000. Native `getCueAsHTML()` produced an actual timestamp node for 4.000. | `editorial-moved.vtt`, `valid-notes-moved.vtt`, native cue records |
| All cues and boundary edits | All cues +100 ms also shifted embedded timestamps; the selected cue reached 3.200–5.700 with word timestamp 4.100. Undo after reload restored the previous payload and boundaries. A Start-only +100 ms edit changed start to 3.200 while end stayed 5.600 and embedded word time stayed 4.000. | `editorial-all-moved.vtt`, `editorial-undo.vtt`, `editorial-start-only.vtt`, `results.json` |
| Rewritten literal text | Native decoding preserved exactly `Tickets < $5 & literal &lt;` and the next line `File --> Open`. | `literal-rewrite.vtt`, `results.json → literalNative` |
| Current project transfer | A fresh browser context restored the downloaded JSON with the exact rewritten text and 3.100–5.600 timing. Reopening the original video worked. | `current-transfer.json`, `results.json → phoneRestoredUI` |
| Short phone field focus | Typing `]` in the caption field inserted text and left timing unchanged. Text-field Ctrl+Z restored text. Typing 00:03.200 in Start committed that boundary; the product Undo restored 00:03.100. | `phone-input-focus.jpg`, `results.json → phoneCaptionShortcutUI / phoneNativeUndoUI / phoneTimeFieldUI / phoneUndoUI` |
| Legacy JSON transfer | Cues and history without `payload` restored readable text, a literal less-than sign, markup, cue IDs, and embedded word timestamps. Reopening and product Undo restored 3.000–5.500 with word time 3.900. | `legacy-input.json`, `legacy-restored.vtt`, `legacy-undo.vtt`, both result JSON files |

## Independent consumer and actual playback evidence

The consumer did not use the editor model. WebVTT was loaded through a native HTML video `track`; cue text was obtained from native `getCueAsHTML()`, including native timestamp nodes. SRT was decoded by the installed FFmpeg subtitle decoder into ASS; both raw decoder output and command status were retained.

The focused native video used a fully loaded Blob of the original local movie. It reported duration 12.008 s, readyState 4, and a seekable range of 0–12.008 s. Its actual playhead matched every requested sample:

| Actual time | Active exported cue |
| --- | --- |
| 3.050 s | none |
| 3.110 s | Second bell |
| 3.950 s | Second bell |
| 4.050 s | Second bell |
| 5.590 s | Second bell |
| 5.610 s | none |

The original old-project export and its Undo export were also loaded into this consumer and displayed “Second bell” at actual 3.950 s. Native timestamp nodes recorded 4.000 before Undo and 3.900 after Undo.

Directly inspected images:

- `native-playback-before-word.jpg`: real native subtitle rendering at 3.950 s.
- `native-playback-after-word.jpg`: real native subtitle rendering at 4.050 s.
- `phone-input-focus.jpg`: the 390×568 caption-focus state.
- The earlier `native-vtt-move.jpg` was also inspected; its 0.000 s playhead exposed the first consumer harness's seeking problem.

The word-time conclusion is supported by the native timestamp nodes and exact exported times. The screenshots show the full caption at the sampled playheads; no claim is made that the screenshots demonstrate a distinct word-color transition.

## Retained original failures and corrected test assumptions

The first run is retained exactly in `results.json` and its original artifacts.

1. **Wrong NOTE fixture expectation.** `editorial-input.vtt` contains a NOTE-looking line immediately followed by a valid timing line with `-->`. I initially expected it to be an ordinary comment. Chrome and the product both parsed it as a timed cue. The W3C WebVTT comment-block syntax excludes `-->` from the entire block; therefore this failed assertion does not establish a product defect. The conforming production NOTE fixture in `valid-notes-input.vtt` was tested through Files, export, native decoding, and FFmpeg with the expected three cues.
2. **One invalid first-run SRT assertion.** The first-run “VTT → SRT excludes production notes” check used ASS lines retaining a trailing carriage return. Its `includes` check was a false positive and is not accepted as evidence. The focused run split ASS lines with `/\\r?\\n/`, compared complete decoded readable captions, and passed with exactly three cues.
3. **First native video remained at zero.** The first consumer successfully decoded cue data but its direct HTTP media seek stayed at 0.000 s. That first screenshot is not counted as playback timing evidence. The focused run loaded the video as a Blob, checked the actual requested playhead, and verified active cues at both boundaries. No product change was made between runs.

Reference used to resolve the NOTE expectation: [W3C WebVTT, comment blocks and parsing](https://www.w3.org/TR/webvtt/#webvtt-comment-block). The entire comment block must exclude the `-->` substring.

## Processes and cleanup

| Command | Process ID | Exit | Recorded result |
| --- | --- | --- | --- |
| `node --check .artifacts/support-c/subtitle-second-independent/review.mjs` | `e9ff0218149449108d211834d791d2b2` | 0 | Syntax passed |
| `node .artifacts/support-c/subtitle-second-independent/review.mjs` | `525b814f92dc489e8a020324e346c0a0` | 1 | Raw 22 pass / 1 failed expectation; 0 runtime errors |
| `node .artifacts/support-c/subtitle-second-independent/focused-followup.mjs` | `67d7661b6f9b4e1097edd29bfa1b7b0c` | 0 | 9 pass / 0 fail; 0 runtime errors |

Both scripts closed their own browser and server in `finally`. Both result files record `browserClosed: true` and `serverClosed: true`. FFmpeg invocations returned exit 0 and left no background process.

The original failed expectation and the invalid first-run SRT assertion were retired explicitly. The remaining original assertions and the nine focused assertions form the acceptance evidence. No maintenance suite was used as a substitute for this workflow.
