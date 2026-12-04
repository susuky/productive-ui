# Homepage, Margin and Afterimage — first artifact judgments

Recorded before the rubric, skill source, implementation reports and run provenance. Native browser screenshots were actually viewed; these judgments precede any score.

## Homepage

The cream/green/terracotta identity, emphatic sans-and-italic-serif headline and tangible book artwork form the most convincingly art-directed entry in this sample. At 390×640, a clear installation command and the working example are both discoverable. Clicking Copy installation command put `npx skills add susuky/productive-ui --skill productive-ui` on the actual browser clipboard. Keyboard focus and Enter switched the featured choice. A screenshot taken immediately after switching to Afterimage retained the book image while its caption had changed; this requires a settled-state check before judging it as a defect. The actual accessible example link opened working Margin. No linked review/test claims were used as evidence.

## Margin

The illustrated book covers and restrained cream/green/terracotta typography make a coherent bookshop rather than a generic card grid. Search Mara with Essays reduced the catalog to The Shape of a Quiet Day. Details provide useful synopsis and editorial voice, a stable save footer, and a readable compact cover/title arrangement on phone. At 320×568, the detail body scrolls behind a reachable footer and keyboard focus is visible. The catalogue's large hero remains after filtering, so search results pay an unnecessary vertical cost. The dedicated reading-list view removes that hero and makes the saved collection more efficient.

Save → reload retained the selected book and query/category/detail route. Reading list → remove produced an honest empty state and Undo. Undo → reload restored the saved book. Keyboard Enter opened the book and Escape closed details. Native screenshots include margin-entry-desktop/phone, margin-detail-desktop/phone-settled, margin-reading-list-phone, margin-removed-phone and margin-detail-320. A visible-caption locator failed because the actual link had a more descriptive aria-label; the observed accessible name worked. Early detail screenshots caught the opening transition and were replaced by settled captures for visual judgment.

## Afterimage

The orange-and-black festival masthead, oversize typographic wordmark and film-specific artwork create an unusually distinct programme. Desktop balances the featured film against a compact list of the other screenings. At 390×640 the featured film fills the first content screen; its primary action is at the lower edge, and later films need scrolling. The detail sheet preserves art, clear time/room information and a fixed Add action, while the long synopsis needs body scrolling.

Adding The Shape of Everyday (11:00–12:10) and Letters in Motion (11:40–12:35) immediately exposed the overlap on both programme cards. My day is the stronger operational screen: it removes the large masthead and offers explicit Keep buttons for the actual 30-minute overlap before the compact chronological list. Reload retained both films and the conflict. Keyboard Enter on Keep The Shape of Everyday removed Letters, updated the count/duration, removed the conflict and offered Undo. The screenshot shows focus moved to the retained film title. Undo was clicked, then the supplied static server stopped responding and the immediate reload returned net::ERR_CONNECTION_REFUSED. That environment interruption is preserved in failures.log. The same browser context is retained to finish the reload after the server returns; no final persistence judgment is assigned to that boundary yet.
