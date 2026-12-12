# Subtitle Studio playback check

Use [Sundown](sundown.webm) with the [initial subtitles](sundown.vtt) and [downloaded correction](timed.vtt). These observations come from the builder's headless Chromium run on localhost.

| Cue | Initial start–end (s) | Independent player start–end (s) |
| --- | --- | --- |
| 01 | 0.600–2.800 | 0.600–2.800 |
| 02 | 3.100–5.600 | 3.200–5.700 |
| 03 | 6.000–8.300 | 6.000–8.300 |
| 04 | 8.800–11.700 | 8.800–11.700 |

From an empty project, open the two initial files, select cue 02, press **]**, undo, tap **+100 ms** and add “聽到第二聲。” above the English line. Reload offline and download both VTT and project JSON. In a fresh browser context, restoring JSON and reopening the same video preserved the edit. Two undos restored the original text and time. Adding and removing a cue, shifting all cues and importing a malformed file left the previous four cues recoverable.

A separate HTML page loaded the original WebM and downloaded VTT through native video and track elements. Chromium parsed all four cues with the times above. During playback, the bilingual cue's entry and exit events were observed at 3.214 s and 5.702 s. These event times include browser scheduling. The player's parsed start and end are the stored values.

## Screen checks

[Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

A transcript-first arrangement pushed timing corrections off the short phone screen. Keeping the clock, target and step buttons beside the preview let the user move a cue without leaving the scene. The editor uses the linked time and transcript selection familiar from [Aegisub](https://aegisub.org/docs/latest/editing_subtitles/).

The first enlarged mobile rendering overflowed by up to 85 px. Wrapping the toolbar and resizing the opening title removed horizontal overflow at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568 with native text and both 200% enlargement modes. The bundled rendered audit and axe reported zero findings on the welcome and editor views. The workspace meter used #editor, .row and time. At 1440 × 900 all four rows were fully visible.

## Reproduce the playback check

[Open the timing guide](https://susuky.github.io/productive-ui/apps/subtitle-studio/timing.html#playback) to compare captions in the browser's native video player. Select **Original**, **Edited** or **Open .vtt** with the file you downloaded after the 100 ms edit. These controls load a WebVTT text track separately from the editor's preview.

On 2026-12-12, local Chromium 159 parsed all four captions from a fresh download at each of the three screen sizes above. A separate native player showed cue 02 at 3.250 and 5.650 s, with no active cue at 3.150 and 5.750 s. The guide also replayed the downloaded bilingual line after an offline reload. For a whole-track correction, opening the sample as local files and moving **All cues** 300 ms earlier produced starts of 0.300, 2.800, 5.700 and 8.500 s.

An additional import used a header, STYLE, REGION and NOTE blocks, a named cue with line and alignment settings, and italic text. Shift + ] moved both boundaries by 10 ms and kept the rest of that fixture intact.
