# Replay notes

The first before run captured the HRV trend and empty destination, then the replay used Python page.url as a method. Corrected to its string property and repeated the unchanged live baseline. This was a replay error.

The first after run matched the previous trend’s 71.3 before client-side navigation finished; the screenshot retained that prior page. Added an explicit destination URL and removal-of-prior-view wait, then repeated the unchanged build.

A second harness attempt matched a class shared by the source and destination pages, so waiting for its absence timed out after navigation. The final replay waits for the actual destination .body-page-vitals instead; no application code changed for either harness correction.
