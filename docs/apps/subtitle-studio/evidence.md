# Subtitle Studio playback check

[Try the exercise](https://susuky.github.io/productive-ui/apps/subtitle-studio/#practice) · [Video](sundown.webm) · [Early SRT](early.srt) · [Fixed SRT](synced.srt) · [Original VTT](sundown.vtt) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio)

## The early second bell

On 2026-12-12 the SRT-enabled local preview was exercised in headless Chromium 159.0.8154.6. The practice file derives from the four original captions by moving cue 02 earlier by 100 ms. Its target is the original cue time. FFmpeg silence detection on the supplied clip at −35 dB with a 0.1 s minimum silence placed the second onset at 3.10821 s.

**Open early cue → Move cue → +100 ms** moved both boundaries. The browser's downloaded SRT matched the linked fixed file. FFprobe read the SRT timestamps and durations. A separate clean page loaded the same video and the downloaded WebVTT in native video and track elements.

| Cue | Practice SRT (s) | Downloaded SRT (s) | Native WebVTT (s) |
| --- | --- | --- | --- |
| 01 | 0.600–2.800 | 0.600–2.800 | 0.600–2.800 |
| 02 | 3.000–5.500 | 3.100–5.600 | 3.100–5.600 |
| 03 | 6.000–8.300 | 6.000–8.300 | 6.000–8.300 |
| 04 | 8.800–11.700 | 8.800–11.700 | 8.800–11.700 |

Seeking the independent player to 3.050, 3.150, 5.550 and 5.650 seconds showed cue 02 only at the two middle positions. The offline reload and a fresh project JSON restore returned the same corrected SRT. A rejected import with an inverted time range left the prior bilingual track intact.

To reproduce the audio and SRT checks from this directory, run the commands below with FFmpeg installed. Replace synced.srt with your download to inspect your own export. The second packet should start at 3.100 s and last 2.500 s.

```sh
ffmpeg -hide_banner -i sundown.webm -af silencedetect=noise=-35dB:duration=0.1 -vn -f null -
ffprobe -v error -show_entries packet=pts_time,duration_time -of csv synced.srt
```

## Original bilingual WebVTT example

**Try Sundown** opens the original track. This separate example delays the already aligned second cue and adds a line in Traditional Chinese.

Use [Sundown](sundown.webm) with the [initial subtitles](sundown.vtt) and [downloaded correction](timed.vtt). These observations come from the builder's headless Chromium run on localhost.

| Cue | Initial start–end (s) | Independent player start–end (s) |
| --- | --- | --- |
| 01 | 0.600–2.800 | 0.600–2.800 |
| 02 | 3.100–5.600 | 3.200–5.700 |
| 03 | 6.000–8.300 | 6.000–8.300 |
| 04 | 8.800–11.700 | 8.800–11.700 |

From an empty project, open the two initial files, select cue 02, press **]**, undo, tap **+100 ms** and add “聽到第二聲。” above the English line. Reload offline and download both VTT and project JSON. In a fresh browser context, restoring JSON and reopening the same video preserved the edit. Two undos restored the original text and time. Adding and removing a cue, shifting all cues and importing a malformed file left the previous four cues recoverable.

A separate HTML page loaded the original WebM and downloaded VTT through native video and track elements. Chromium parsed all four cues with the times above. During playback, the bilingual cue's entry and exit events were observed at 3.214 s and 5.702 s. These event times include browser scheduling. The player's parsed start and end are the stored values.

## Original screen checks

[Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

A transcript-first arrangement pushed timing corrections off the short phone screen. Keeping the clock, target and step buttons beside the preview let the user move a cue without leaving the scene. The editor uses the linked time and transcript selection familiar from [Aegisub](https://aegisub.org/docs/latest/editing_subtitles/).

The first enlarged mobile rendering overflowed by up to 85 px. Wrapping the toolbar and resizing the opening title removed horizontal overflow at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568 with native text and both 200% enlargement modes. The bundled rendered audit and axe reported zero findings on the welcome and editor views. The workspace meter used #editor, .row and time. At 1440 × 900 all four rows were fully visible.

## Import, timing and recovery checks on 15 December 2026

The local Chrome check uses real imports, downloads and native video text tracks at 1440 × 900, 390 × 844 and 320 × 568. The maintained [caption regression](https://github.com/susuky/productive-ui/blob/main/scripts/work-products/caption-text-test.mjs) includes these previously failing cases:

| Original failure | Observed result after the correction |
| --- | --- |
| An early JSON project displayed a raw arrow correctly but downloaded an empty native cue. | Retained cue payloads escape the arrow during VTT export; native playback preserves the saved text and literal less-than sign. |
| A caption containing `File --> Open` could not be imported from SRT or exported. | The same readable text survives SRT, VTT, reimport and native playback. Literal `--&gt;` also remains literal. |
| Moving a karaoke cue changed its boundaries but left its embedded word timestamps behind. | A 300 ms shift moves a 3.200–5.700 s cue to 3.500–6.000 s and word times 3.400/4.000 s to 3.700/4.300 s. Reload, JSON transfer and Undo retain the same relative timing. |
| Cues named STYLE, REGION or NOTE were stored as metadata and disappeared from the editable transcript. | Six timed identifier variants remain editable and shift with the other cues; real metadata remains separate. |
| Saved projects retained those hidden cues in metadata. | Restoring the old structure recovers the cues, selected caption and Undo history while retaining later text edits. |
| An ordinary NOTE containing an arrow was mistaken for a time line. | Notes containing menu instructions or a quoted old interval import and export alongside the actual cues. |
| SRT italic, bold and underline tags became visible subtitle text after VTT export. | Import produces readable editor text, timing edits retain the tags in VTT, and SRT export uses the readable plain text. Literal ampersands and less-than text remain intact. |

Separate browser contexts perform the arrow, word-timing, identifier/recovery and SRT-format journeys. A native text track reads the actual downloads; the assertions compare cue text, boundaries and embedded timestamps. An independent three-viewport review also exercised local video, overlapping captions during real playback, offline reload, transfer, cancellation and Undo. Its additional NOTE and SRT findings were reproduced through **Files → Import VTT / SRT** before correction.

Run the maintained check from the repository root:

```sh
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/subtitle-check node scripts/work-products/caption-text-test.mjs
```

[Independent recovery reports and original outputs](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/pro-support-c) include the original failures, fixes, native files and exact review scope.

[Latest independent playback and native-file review](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/subtitle-export-recheck) confirms all three viewports, clean project handoff, undo history and actual native WebVTT playback. Original and continued exports were played across their cue boundaries. The evidence also retains SRT consumer behavior and a separately reproduced FFmpeg conversion failure.
