# Rehearsal cue desk

Build a local rehearsal cue desk that helps me call the next lighting, sound or fly cue, correct the sheet during rehearsal, and hand it to another stage manager to continue.

Use the complete show.json. The cue array is the running order. IDs identify cues; department and number are display labels, so LX 12 and SND 12 are different cues and 12.5 must stay intact. Show enough of the next cue and what follows to call it without memorizing the sheet.

GO records the selected next cue as called and advances to the following cue in running order. Undo the latest action without changing unrelated cues. Let me choose a different next cue for rehearsal without marking skipped cues as called, change a cue's trigger/action/note (notes can contain multiple lines), and move a cue within the running order while keeping its ID and current calling position. Search or filter the sheet without dropping hidden work or changing the running order.

Save my current position, called cues, corrections and usable Undo history locally. Close and reopen the page to continue. Download the whole editable show as JSON, open it in another browser, undo the last call and continue the rehearsal. Export the full ordered cue sheet as CSV including cue ID, scene, department, number, trigger, action and note; filters do not limit exports.

Support keyboard calling, including a discoverable shortcut that works when I am calling and does not fire cues while I type into a field. Make calling and correcting comfortable by touch at 390 px and 320 px. Choose the layout and visual identity. Work entirely locally without accounts, outside services or runtime network dependencies.
