# Lantern Rail

Choose an Elmbank service to see eligible onward trains and the exact minutes to change. Unavailable departures expand separately. Choose an onward train to review the two legs, use Change for either leg, then Save trip. Reopening restores the last explicit save. Edits stay in memory until saved. Download trip exports the current complete pair. Timetable retains route and favorites filters, service notes and the full export.

I drew a moonlit viaduct for the route header and used aligned departure boards with a compact ticket for travel. The mobile ticket drops the illustration to keep both legs visible together. I adjusted the desktop row spacing after inspecting Chrome screenshots to fit all ten services.

## Checks

- Headless Chrome via Playwright, mouse at 1440 × 900 and touch at 390 × 640 and 320 × 480. No page-width overflow in the checked planner, ticket, saved, missed-connection or timetable views.
- Selected and downloaded all ten valid combinations by touch. Compared both complete leg objects and numeric gaps. Checked the two 12-minute boundaries, the 72-minute wait, changing both legs, removing an invalid selection and recovering from M47.
- Reloaded saved trips and favorites, applied both filters, added and removed favorites and compared the full filtered-view export with all ten original objects and updated favorites.
- Tab, Enter and Space completed selection, saving and download with visible focus. Reviewed desktop and mobile screenshots including the reopened ticket at 320 × 480.

No unresolved issue observed in those checks. Touch used Chrome mobile emulation.
