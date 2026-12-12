# Subtitle Studio

[Open the editor](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [Video](sundown.webm) · [WebVTT](sundown.vtt) · [Edited track](timed.vtt) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio) · [MIT](../../../LICENSE)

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

The editor shows a plain-text preview. The saved VTT retains cue identifiers, inline markup, cue settings and header data. NOTE, STYLE and REGION blocks are grouped before the time-sorted cues. For positioning and styled text, inspect the export in the destination player.

The short film, bell tones and captions were made for this example. The app and sample use the repository's MIT license. [Manrope](../../assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.
