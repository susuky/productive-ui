# Working brief

Person and goal: a solo pottery teacher replacing a spreadsheet with a quick class register.
First useful action: select today's class and recognize available places, enrolled students and the waiting order.
Completed result: add a named student to a place or a waitlist; cancel a registration; offer the freed place to the first waiting student; see saved state after reload.
Devices: desktop 1440 × 900 and phone 390 × 844, plus 320 px and a short 360 × 640 viewport.
Must survive: class identity, enrollment order, cancellations, saved data, return position, keyboard and touch access.

## Visual thesis

The class and its roster dominate a paper-like working ledger. Oversized calendar numerals, quiet serif class titles and a deep mineral-green selection establish a pottery studio identity; a clay-colored “新增報名” action starts the useful task.

## Structures rendered before implementation

A: a chronological course rail beside a selected roster. The next course, its capacity and its waitlist stay available while adding and canceling attendees.
B: a week strip above a full-width selected roster. More dates can be compared together, at the cost of roster height and weaker phone adaptation.

## External reference

Official Acuity screenshot: https://help.acuityscheduling.com/hc/article_attachments/29759290673549
Source page: https://help.acuityscheduling.com/hc/en-us/articles/29338604120717-Setting-up-appointments-and-classes
Observed: the count shares a heading, date controls and view controls occupy one toolbar, and an active menu uses generous readable targets.
Craft standard: compact orientation with clear active controls.
Task advantage pursued here: make occupancy and waiting students visible alongside each class, and place cancellation and the next waitlisted person in the same working surface.
The screenshot is a reference input only; no external artwork is used in the app.

## Implementation scope

Static HTML, CSS and JavaScript, using native controls and browser storage. Original fixture data. Create/edit classes; add/edit/cancel registrations; ordered manual promotion with Undo; search/filter/month navigation; CSV roster export and JSON data transfer. App UI is Traditional Chinese.

## Selected direction after rendered inspection

Choose A. At 1440 × 900 all six registered students and both waiting students are visible together. B pushes the waitlist below the first frame, consumes working height for date comparison and is less direct for repeated register/cancel work. Keep A’s large dates, mineral-green selection, warm sheet and clay action color. Refine the text to a legible sans-serif for routine rows while keeping the class title and dates expressive. Both previews were opened in Chromium and their class selection and registration entry activated through visible controls.
