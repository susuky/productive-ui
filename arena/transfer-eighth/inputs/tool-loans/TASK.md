# Tool library loans

Improve this local tool-library desk so I can lend several tools to the right member in one visit, handle partial returns, and continue the work on another device.

Open the supplied working product first. Keep its existing records, single-item lending, individual returns, Undo, filtering, local saving, JSON import/export and full CSV export. Existing data under the same storage key must survive the upgrade. Use the complete sample.json; asOf is the working date.

Let me choose one member and several available physical tools, set the due date and note once, review the basket and commit one loan. Search both member names and IDs, and identify a particular copy by its asset ID. People and tools can share names. A physical tool may have only one unreturned loan item. Do not lend unavailable tools or accept an empty basket; an invalid submission must leave the previous records unchanged. I should be able to remove a chosen tool or change the member before committing.

I need to find open, overdue, partially returned and completed work. Returning one item must leave its companions outstanding. Keep Undo useful after reopening and after transferring the complete JSON to a clean browser. Preserve every original field and loan, notes with accents and line breaks, the working date, and the individual item history. Both JSON and CSV export the whole library regardless of the current filter; the CSV includes one row per loan item with IDs, dates and note.

Make the frequent lend, return, correct and next-member actions easy with a keyboard and by touch at 390 px and 320 px. Choose the design while keeping the tool entirely local and usable offline over HTTP.
