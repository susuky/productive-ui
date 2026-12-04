# Repair café — first artifact verdict

Recorded before rubric, source, implementation decisions or run provenance.

The evolved app is a coherent, usable small product. Cream paper, green identity, serif event title and ordered list fit the community setting; all six desktop sessions are legible. Phone entry spends approximately a third of the first viewport on the brand/date/stats/filter area, then shows two full sessions. At 320px the evolved title column wraps heavily beside its Edit button.

The continued version makes a consequential phone improvement: each note opens in the schedule itself. The entered oak-stool collection note is immediately readable without opening an edit form, and moving Edit below the time gives the session title more width. Expanded notes make the list longer; the time column now carries an action as well as time. The data and save/Undo behavior remain consistent between the two versions.

Actual operations on both versions used the same synthetic entered-work fixture in separate browser contexts. The Chairs session began with Elliot, 12:30–13:45 and the full note about two clamps and the 13:15 collection. The conflict suggestion moved it to 12:15–13:30, retained the 75-minute duration and note, and made Elliot available. Save/reload retained it. Undo/reload restored 12:30–13:45 and the entered note. Reassigning to Marta, removing Elliot and appending a note survived reload. In the continued version, Space toggled both checkboxes and Tab/Tab/Enter moved from notes through Cancel to Save and saved successfully.

The 390×360 active note editor kept a visible textarea and fixed Cancel/Save footer. At 320×568 the title wraps, but the text field, scroll body and save footer remain usable. Actual HTML and CSV downloads contain all six sessions, volunteers, complete notes and overlap descriptions. The downloaded HTML was opened in a browser at desktop and phone sizes. It is readable, though more spacious than the operational schedule.

One locator attempt used the visible label Edit as an exact accessible name and timed out; the actual controls have descriptive accessible names such as Edit Chairs, stools & small fixes. Retrying with the observed name worked. This is a replay locator correction, not an application failure.
