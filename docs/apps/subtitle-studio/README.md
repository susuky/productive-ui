# Subtitle Studio — open-source SRT and WebVTT editor

[Open Subtitle Studio](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [Try a timing fix](https://susuky.github.io/productive-ui/apps/subtitle-studio/#practice) · [Playback results](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio) · [MIT](../../../LICENSE)

Subtitle Studio by **susuky** is a free browser editor for correcting subtitles against a local video. Import UTF-8 SRT or WebVTT, change the words or timing with a keyboard or touch, then download a separate subtitle file for another player. Video and captions stay in your browser. No account or build step is required.

> 我想在瀏覽器把自己的影片字幕時間調準，能直接用鍵盤和手機改，最後下載字幕給別的播放器用。

## Fix one early caption in 12 seconds of video

1. Choose **Open early cue** on the welcome screen or in **Files**. The [Sundown clip](sundown.webm) opens with the [practice SRT](early.srt). The second caption appears at 3.000 s, just before the second bell.
2. With **Move cue** selected, press **+100 ms** once. Cue 02 now runs from 3.100 to 5.600 s. Scrub back to 2.8 s and play through the bell. The other three cues keep their times.
3. Select **SRT ↓**. Compare your download with the [fixed SRT](synced.srt). Choose **Download VTT** for a browser text track. Compare its timing with the [original WebVTT](sundown.vtt). The practice file uses new cue numbers.
4. Open the video in your player and load the downloaded file as its subtitle track. [See how the exported cues were checked](evidence.md).

For a bilingual example, **Try Sundown** opens the original four cues at the second bell. Move cue 02 by +100 ms and add “聽到第二聲。” above the English line. The [edited WebVTT](timed.vtt) shows the result at 3.200–5.700 s.

## Fix your video

Choose **Open video** for a file your browser can play. Select **Import VTT / SRT**, or use **+ Cue** to write captions at the playhead. You can also edit the subtitle file on its own. SRT imports read italic, bold and underline tags as formatting. VTT downloads retain those tags until that caption is rewritten.

| Symptom | Action |
| --- | --- |
| One line appears early or late | Select its transcript row, choose **Move cue**, then press **+100 ms** for later or **−100 ms** for earlier. |
| Every caption is late by the same amount | Select **All cues** and move earlier. If the first cue would start before zero, reduce the shift. |
| The delay grows throughout the video | Check the first and last lines. Correct affected cues individually with **Start**, **End** or **Set here**. For frame-rate drift, use a tool with two-point resynchronization. |
| A caption cuts off early | Pause at the intended end, then use **Set here** under **End** or type a time such as `00:05.600`. |
| Two lines appear together | All active captions appear in the preview. The highlighted row is the cue being edited. The duration flags overlaps and times past the video. |

### Choose an export

**VTT ↓** keeps WebVTT cue identifiers, cue settings and header data. Timing edits retain the imported inline markup. **Move cue** and **All cues** also move embedded word timestamps; **Start** and **End** change only the cue boundary. The text field shows the readable caption; rewriting a caption exports that cue as plain text, with `&` and `<` escaped for playback. Text such as `Tickets < $5`, `File --> Open` or a literal `&lt;` stays exactly as typed. NOTE, STYLE and REGION blocks are grouped before the time-sorted cues. Check positioning and styled text in the destination player.

**SRT ↓** writes UTF-8 plain text in playback order, renumbered from 1 with comma milliseconds. It keeps caption line breaks and drops WebVTT styles, positioning and notes. Use standard SRT times such as `00:00:03,100 --> 00:00:05,600` and a blank line between captions. Both exports keep the original video untouched.

| Outside a text field | Action |
| --- | --- |
| K | Play or pause |
| [ or ] | Earlier or later by 100 ms |
| Shift with [ or ] | Earlier or later by 10 ms |
| I or O | Set start or end at the playhead |
| P or N | Previous or next caption |
| Ctrl or Command + Z | Undo |

## Keep your work

The last project and 25 undo steps live in this browser. IndexedDB stores the local video and localStorage stores the track. Open the app over HTTPS or localhost once to cache it for offline editing. Use **Files → Download project JSON** for transfer. On the other device restore that JSON, then reopen the original local video.

## Run locally

From this directory in a checkout of [susuky/productive-ui](https://github.com/susuky/productive-ui), serve the shared assets and app with Python 3.

```sh
python3 -m http.server 49384 --bind 127.0.0.1 --directory ../..
```

Open `http://127.0.0.1:49384/apps/subtitle-studio/` and select **Try Sundown**. Expect four captions with cue 02 selected. Inspect the [parser and export logic](model.js), [editor](app.js) and [offline cache](sw.js).

[Original desktop](preview.jpg) · [Original phone](phone.jpg) · [Short screen](short.jpg)

The short film, bell tones and captions were made for this example. The app and sample use the repository's MIT license. [Manrope](https://github.com/susuky/productive-ui/blob/main/docs/assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.

## Check a downloaded caption track

Open the [native video player](https://susuky.github.io/productive-ui/apps/subtitle-studio/playback.html), choose your downloaded Sundown WebVTT and press Play. The player replaces the sample tracks with that file and shows its cue count and second cue times. The bilingual example appears at 3.200 seconds and ends at 5.700 seconds.
