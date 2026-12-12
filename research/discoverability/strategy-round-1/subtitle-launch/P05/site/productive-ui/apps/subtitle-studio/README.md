# Subtitle Studio

[Open Subtitle Studio](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [Check a WebVTT export](https://susuky.github.io/productive-ui/apps/subtitle-studio/playback.html) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio) · [MIT](../../../LICENSE)

Subtitle Studio is [susuky’s](https://github.com/susuky) open-source WebVTT editor in Productive UI. Correct text and timing against a local video with a keyboard or touchscreen. Your video stays on your device. The download is a separate UTF-8 `.vtt` subtitle track. For SRT input, convert to WebVTT first.

## Try a 100 ms correction

1. [Open the editor](https://susuky.github.io/productive-ui/apps/subtitle-studio/) and choose **Try Sundown**. It opens [the 12-second video](sundown.webm) and [four original cues](sundown.vtt) with cue 02 selected.
2. Keep **Move cue** selected. Tap **+100 ms** once or press **]** outside a text field. The second cue moves from **3.100–5.600 s** to **3.200–5.700 s**. Insert `聽到第二聲。` on a new line above `A higher note follows.`.
3. Choose **Download VTT** (**VTT ↓** on a phone). Compare `Sundown-timed.vtt` with [the edited track](timed.vtt). Follow **Check your VTT with Sundown** and choose the file you downloaded. The browser’s video player should load four cues, with both lines together at 3.25 seconds. [Playback observations](evidence.md)

For your own video, open it in a player that accepts WebVTT and select the downloaded track. The plain-text editor preview shows active captions. Check positioning and styling in the destination player.

[Desktop](preview.jpg) · [Phone](phone.jpg) · [Short phone](short.jpg)

> 我想在瀏覽器把自己的影片字幕時間調準，能直接用鍵盤和手機改，最後下載字幕給別的播放器用。

## Time a caption

1. Open a local video, then import a UTF-8 WebVTT file. **Try Sundown** opens a twelve-second sailing scene with four timed cues. Listen for the second bell at 3.100 seconds.
2. Scrub the playhead or pick a transcript line. Edit the caption, enter either time in minutes, seconds and milliseconds, or tap **Set here** to copy the playhead to that boundary.
3. Choose **Move cue**, **Start**, **End** or **All cues** and adjust by 100 ms. The preview shows all captions active at the playhead. The highlighted transcript row is the one being edited.
4. Choose **Download VTT**. Load the original video and the downloaded subtitles together in another WebVTT player.

Use **+ Cue** to write a new subtitle at the playhead. **Undo** restores a deletion, import, timing change or text edit. End times must come after their starts. The duration readout flags overlap and times past the video.

| Outside a text field | Action |
| --- | --- |
| K | Play or pause |
| [ or ] | Earlier or later by 100 ms |
| Shift with [ or ] | Earlier or later by 10 ms |
| I or O | Set start or end at the playhead |
| P or N | Previous or next caption |
| Ctrl or Command + Z | Undo |

## Keep your work

The last project and 25 undo steps live in this browser. IndexedDB stores the local video and localStorage stores the track. Load the app over HTTPS or localhost once to reopen offline. Use **Files → Download project JSON** for transfer. On the other device restore that JSON, then reopen the original video.

The saved VTT retains cue identifiers, inline markup, cue settings and header data. NOTE, STYLE and REGION blocks are grouped before the time-sorted cues.

The short film, bell tones and captions were made for this example. The app and sample use the repository's MIT license. [Manrope](../../assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.


## Run locally

From the Productive UI repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the editor](http://127.0.0.1:8000/apps/subtitle-studio/). The app uses static HTML, CSS and JavaScript. Choose a browser that can play WebM with VP9 video and Opus audio for Sundown.
