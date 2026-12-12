# Subtitle Studio · Open-source WebVTT subtitle editor

Fix a caption that appears too early or too late while watching a local video. Edit words, move one line or shift the whole track by the same amount. Download a separate UTF-8 **.vtt** file for your player. The editor runs in your browser on desktop or phone, with no account or upload.

**[Try the 12-second example](https://susuky.github.io/productive-ui/apps/subtitle-studio/?demo=sundown)** · [Open your files](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [Compare the captions in a player](https://susuky.github.io/productive-ui/apps/subtitle-studio/timing.html#playback) · [MIT](../../../LICENSE)

> 我想在瀏覽器把自己的影片字幕時間調準，能直接用鍵盤和手機改，最後下載字幕給別的播放器用。

[![Subtitle Studio showing the video, four timed captions and the selected cue](preview.jpg)](https://susuky.github.io/productive-ui/apps/subtitle-studio/?demo=sundown)

[Phone layout](phone.jpg) · [Short screen](short.jpg) · [Playback checks](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio)

## Try a 100 ms delay on one caption

1. Choose **Try Sundown**. The sample opens on cue 02 at the second bell. The original line reads “A higher note follows.” from 3.100 to 5.600 seconds.
2. Keep **Move cue** selected. Tap **+100 ms** once or press **]** outside a text field. Both times move later, to **3.200–5.700 s**. The other three lines stay put.
3. Add **聽到第二聲。** above the English text on its own line. Scrub back to 2.800 seconds and play through the change.
4. Choose **Download VTT** (**VTT ↓** on a phone). Follow **Play your downloaded VTT with Sundown**, then use **Open .vtt** to replay your downloaded **Sundown-timed.vtt**. Compare **Original** and **Edited** at the second bell.

Use the same [video](sundown.webm), [original captions](sundown.vtt) and [edited captions](timed.vtt) in another WebVTT player. At 3.150 s only the original shows cue 02. At 5.650 s only the edited version shows it.

## Fix subtitles that are out of sync

Use **Open video** with a file your browser plays, then **Import VTT** with your UTF-8 WebVTT track. You can also import captions alone or write a new one with **+ Cue**. Check one line near the start and one near the end to choose the correction.

| What you see | What to change |
| --- | --- |
| One line appears early | Select the line, choose **Move cue** and press **+100 ms** to delay it. |
| Every caption is 300 ms late | Choose **All cues** and press **−100 ms** three times. Keep the first start at or above zero. |
| One caption disappears too soon | Pause at the intended end. Choose **Set here** beside **End** or type a time such as `00:05.700`. |
| The gap grows through the video | Correct individual lines, or use a two-point sync tool for a gradual change of speed. |
| A word is wrong | Select its transcript row and type in the caption box. **Undo** restores your previous edit. |

The active captions appear over the video. The selected row is the line you are editing. Look below the text box for overlaps or an end time past the video. The end must follow the start. Load the downloaded VTT with the original video to check sync in your destination player.

## Keyboard controls

| Outside a text field | Action |
| --- | --- |
| K | Play or pause |
| [ or ] | Earlier or later by 100 ms |
| Shift with [ or ] | Earlier or later by 10 ms |
| I or O | Set start or end at the playhead |
| P or N | Previous or next caption |
| Ctrl or Command + Z | Undo |

## Files and offline editing

The last project and up to 25 undo steps live in this browser. IndexedDB stores the local video and localStorage stores the track. Load the app over HTTPS or localhost once to reopen offline. Use **Files → Download project JSON** for transfer. On the other device restore that JSON, then reopen the original video.

Subtitle Studio reads and writes WebVTT. For an SRT source, convert to WebVTT first. The editor previews plain text. Export keeps cue identifiers, inline markup, cue settings and header data. NOTE, STYLE and REGION blocks are grouped before the time-sorted cues. Inspect positioning and styling in the destination player.

## Run the editor locally

From the productive-ui repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs`. Open [the editor on localhost](http://127.0.0.1:8000/apps/subtitle-studio/) or [the timing guide](http://127.0.0.1:8000/apps/subtitle-studio/timing.html). The static files need no build step.

The short film, bell tones and captions were made for this example. The app and sample use the repository's [MIT license](../../../LICENSE). [Manrope](https://susuky.github.io/productive-ui/assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.
