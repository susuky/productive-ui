# Subtitle Studio playback check

## Reproduce the Sundown export

[Open Subtitle Studio](https://susuky.github.io/productive-ui/apps/subtitle-studio/) → **Try Sundown** → **+100 ms** on cue 02. Add `聽到第二聲。` above the existing English line, then **Download VTT**. Open [Check playback](https://susuky.github.io/productive-ui/apps/subtitle-studio/playback.html) and choose your actual download. The player reads the file with the browser's native text track parser. With scripts disabled, its two reference tracks still work.

On 2026-12-12 UTC, a localhost replay in headless Chromium 159.0.8154.6 used the supplied [WebM](sundown.webm) and [original WebVTT](sundown.vtt). At 1440 × 900 and 320 × 568 we used the sample button. At 390 × 844 we downloaded the inputs, went offline, opened the video and imported the VTT. All three downloads matched [the edited WebVTT](timed.vtt). Reopening the editor restored the correction.

In all three runs the player parsed four cues. The edited line was active at 3.250 s and 5.650 s in separate desktop and short-phone seek tests and absent at 3.150 s and 5.750 s. The player also fired entry and exit events during playback. FFprobe reported a 3.200 s start and a 2.500 s duration for the second cue of the short-phone download.

## Earlier playback and project checks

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
