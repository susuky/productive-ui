# Court Score release notes

The public Work collection and sitemap returned 200 on 12 December 2026. Neither listed Court Score. The app and source directory both returned 404. The files here are insertion fragments for the joint release.

1. Publish the contents of `site/productive-ui/apps/court-score/` together under `docs/apps/court-score/`. Keep the trailing slash in the public URL and serve JavaScript modules over HTTPS.
2. Add [the card](work-card.html) to the Work collection's project data or its rendered `#projects` list. Regenerate the displayed counts and the corresponding CollectionPage ItemList from the final order. Use the canonical URL below for that entry. The card follows the existing browser / tools filter and includes common English and Traditional Chinese search terms.
3. Include [the canonical location](sitemap-entry.xml) once in the existing Productive UI sitemap. Link the same URL from the repository's examples list using the line below.
4. On release, search Work for “ping pong”, open the card, verify the GitHub source link, then follow the two-phone drill in the [app README](../site/productive-ui/apps/court-score/README.md). Repeat on a physical phone with the network off after the first visit. Check the live app, JSON examples and preview each return 200 before circulating the link.

## Repository entry

[Court Score — table tennis scoreboard](https://susuky.github.io/productive-ui/apps/court-score/) · [Try 10–10](https://susuky.github.io/productive-ui/apps/court-score/?practice=deuce) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score)

## Volunteer message for club night

[Try the deciding game on your phone](https://susuky.github.io/productive-ui/apps/court-score/?practice=deuce). At 10–10 tap Maya twice, then undo the last point. When you change shifts, save the JSON and send it to the next scorer. They can undo a rally on their own phone.
