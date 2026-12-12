# Make my late train connection

I take Lantern Rail from Elmbank to Slate Bay, changing at North Cross. The timetable I use lists the trains separately. I keep picking the wrong one after midnight. Improve it so I can choose my first train, see which onward trains I can catch and how long I’ll have to change, then save the trip I want. I need to see both trains, the dates, times and platforms together on my phone. Remember my choice when I reopen the page.

Allow at least 12 minutes between arrival and departure at North Cross. The times are all local, on the dates shown. I should be able to choose any valid connection and change my mind about either train. If I change my first train, clear any onward choice that no longer works. Tell me when there’s no connection and let me fix it. Only a valid complete trip can be downloaded.

Let me download a JSON file for my companion containing `timetableId`, `legs` with the two complete service objects in travel order, and `transferMinutes` as a number. Keep the existing download of the whole timetable as well, with all ten services and my current favorites whatever I’m viewing.

Start with the working `index.html` and the fictional timetable in `timetable.json`. Preserve the route and favorites filters, service notes, adding and removing favorites and saved data under `lantern-rail-v1`. Keep the starter’s data fields compatible, including full local timestamps, IDs, platform labels and notes. You can choose how to store the trip. Identify this as a sample timetable.

Choose the design yourself. Keep the app local with native HTML, CSS and JavaScript and no build step. Deliver `index.html` and its files in this directory for a static HTTP server. I use both keyboard and touch. Keep controls clearly named with visible focus. Support 1440 × 900, 390 × 640 and 320 × 480 without page-wide horizontal scrolling.
