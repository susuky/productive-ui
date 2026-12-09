# Training Atlas 349 — Track

## Result

Candidate 349 is frozen in a runnable, complete source/dist/tools package. It uses the entire 343 native workspace and preserves the original records, attachments and unfinished work. The maintained formal application was read only.

The design places the active workout first, gives the training surface a recognizable lime-and-pine identity, and uses a condensed display face for workout names and numerical progress. Body copy uses Albert Sans. Both fonts are self-hosted with their licenses; exercise photographs use the existing static exercise library.

**Independent review of 349 is pending.** The earlier independent 343 review awarded candidate 338 92/100, accepted daily use and declined first-view wow/world-class. That score belongs to 338. This document records implementation and observed checks.

[Neutral reviewer entry](REVIEWER-START.md) · [Source patch](source-changes.patch) · [Matched comparison gallery](comparison.html)

## Concrete changes

| Earlier observation | Implemented behavior | Evidence |
|---|---|---|
| The dark administrative first view had weak sporting identity. | Track becomes the default when there is no explicit saved appearance. Existing saved appearance choices remain intact. Lime workout paper, pine controls, clearer exercise images, Saira Condensed display type and larger numerical progress establish the visual identity. | Matched 138-record screenshots at 1440, 390 and 320px; unchanged full native values. |
| The empty state was a generic panel with several competing actions. | A single first-workout action shares the card with an existing exercise photograph. Import history remains an inline action. Secondary functions use their existing navigation entries. | Final built empty-state screenshots, including real 320px text enlargement. |
| Current backup and historical backup downloads looked interchangeable. | The main action is “Download current backup”; older copies are grouped under saved-backup disclosure and labeled “Download this copy.” The native format is unchanged. | Both zero-record and populated native downloads, two empty restores and complete-value comparisons. |
| Wednesday broke awkwardly at 320px enlarged text; date and saved feedback visually joined. | Responsive title sizing preserves the word; date and saved status have an explicit separator. | Earlier failure screenshots and final text-enlargement evidence. |
| Note settings occupied an extra action row. | Save and the existing accessible settings control share one row. | Before/after note screens at 320px. |
| The active form had 11.25px Log labels. | Log labels are 12.8px in the measured desktop state. | Rendered audit before/after and zero final findings. |

The final source has 1,456 source files: 1,449 are byte-for-byte identical to the 1,455-file input. Six existing files changed and one stylesheet was added. The source comparison and complete changed files are retained.

## Two rendered directions

Direction A retains the user's complete existing overview layout and makes the active workout its visual anchor. Direction B uses a white training sheet, a narrower active-workout surface and a side progress column. Both were rendered using complete existing data at desktop and phone sizes.

A is selected because the workout remains immediately recognizable inside the full overview, and the action, exercise names and loads retain a shared reading order. B is preserved as an actual rendered alternative. Its first implementation inherited one-pixel masonry rows and overlapped; both that source and the failing screenshot remain in the evidence.

The initial direction-content comparison used different viewport widths, so chart tick text differed. That observation remains recorded. The final matched comparison uses the same 138-record native input in both versions and directly compares every complete record, draft and original attachment.

## Native work benchmark

| Stage | Records | Original attachments | Unfinished drafts | Observed result |
|---|---:|---:|---:|---|
| Full 343 input / before 349 | 138 | 3 | 2 | All earlier records and originals retained. |
| Genuine new training work | 153 | 3 | 3 | One session, four blocks, ten completed sets, full saved note and a separate unfinished continuation. |
| First whole-browser/server cold start | 153 | 3 | 3 | Service-worker first navigation; self-hosted fonts and exercise images loaded; complete export unchanged. |
| Restore 1, initially empty | 0 → 153 | 0 → 3 | 0 → 3 | Native UI restore; every complete value equal after exact owner-field remapping. |
| Work between restores | 153 | 3 | 3 | Third bench set corrected to 45kg / RPE 7.5; pending continuation extended to 1,315 characters. |
| Restore 2, initially empty | 0 → 153 | 0 → 3 | 0 → 3 | Native UI restore; all values equal to the post-correction export. |
| Final built version, whole cold start | 153 | 3 | 3 | Entire browser and server closed, new browser offline before first navigation, native export exactly unchanged. |

The new training session contains:

- Bench press: 45 × 6 @ 7; 45 × 6 @ 7.5; initially 47.5 × 5 @ 8, then corrected through the product UI to 45 × 5 @ 7.5 between restores.
- Row: 20 per hand × 10 @ 7; 20 × 10 @ 7.5; 20 × 9 @ 8.
- Shoulder press: 12 per hand × 8 @ 7; 12 × 7 @ 8.
- Face pull: 10 × 15 @ 7; 10 × 14 @ 8.

All ten sets were logged through the UI and the workout was finished. The saved note contains 804 characters; the separate continuation initially contained 1,084 characters and later 1,315. Complete texts are retained under `inputs/`, and the native package contains their full saved and pending state.

The original three attachment files remain exactly 35,551, 37,775 and 34,982 bytes, with complete byte equality at every compared transfer. No new digests or integrity mechanism were added. Existing native chunk labels are read solely to decode the native format.

### Restore comparison method

Only native account ownership fields are mapped between new accounts: record `userId`, header `ownerId`, the owner segment of each draft key, plan-draft `ownerId` and session-note-draft `userId`. User text and other fields are compared in full. No blanket string replacement or selected-field comparison is used.

Both “empty” exports contain zero records, zero media and zero drafts. Between restores, the complete comparison identifies exactly one changed record and one changed draft entry. The second received export matches that corrected input completely.

Relevant evidence under `evidence/v08/actual-refinement-349/`:

- `genuine-work-138-to-153.json`
- `two-empty-restores-summary.json`
- `restore1-complete-value-comparison.json`
- `between-restores-real-work.json`
- `restore2-complete-value-comparison.json`
- `matched-before-after-same-native-values.json`
- `final-cold-all-native-values.json`

## Final cold execution

The final shutdown records all 12 owned browser/server processes as gone and port 26802 as closed. A new Chrome process starts with an existing native profile and offline mode already enabled; its only initial page is `about:blank`, with `navigator.onLine === false`.

The first product response is HTTP 200 from its service worker. Both self-hosted font families are loaded, and the squat/RDL photographs report their full natural width of 384px. The corrected set reads 45kg / RPE 7.5 and the full 1,315-character pending note matches.

A first uncached route request was still served by the service worker's app fallback. The subsequent direct network observation explicitly bypasses the service worker and disables the browser cache; it fails with `ERR_INTERNET_DISCONNECTED`. Both observations are retained.

The final native export contains 153 records, zero record changes, zero header changes and all three original files byte-equal to the immediately preceding online export.

## Responsive and rendered checks

Normal desktop, 390px and 320px screens were captured. Text enlargement uses the actual computed text sizes, with separate modes that enlarge text alone or also enlarge the root font. The form, full notes and empty first view were inspected. Native browser zoom was independently observed at 200%: a 1,440px viewport becomes 720 CSS pixels with DPR 2 and CSS zoom 1.

The first rapid native-zoom key sequence reached 175%; the original receipt is retained. A slower sequence reached and recorded the actual 200% condition.

The final Today rendered audits at 1440, 390 and 320px have zero findings. The active form's final rendered audit has zero findings after the Log-label correction, and its WCAG 2 A/AA/2.1 AA axe run has zero violations.

The empty-state screenshot at 320px with 200% text revealed vertically stacked button text despite a zero-finding audit. Intrinsic wrapping of the action/image region and a smaller narrow-screen heading corrected it. The final built screenshot has a horizontal Start workout action, full import action, a 64px enlarged heading and no audit findings. Both the first failure and final result remain available.

## Provenance and retained failures

The build consumed the full frozen Productive UI 342 package, including its brand-reference/art-direction workflow. Actual Hallmark Sport and Piste theme materials were acquired and rendered as references. Official Hevy/Strong product pages informed the working-interface comparison; their imagery was not copied into the app. The implemented decorative photograph comes from Atlas's existing exercise library.

Google Fonts source URLs and font licenses are recorded. The initial GitHub API font request returned 403; the ordinary published raw font URLs succeeded. No search-provider authentication was attempted.

The action log also preserves collector mistakes: initial incorrect Notes accessibility name, a wrong Today route, a post-finish selector on the previous form, and “Data & settings” instead of the actual “Data and settings” accessible label. These are identified as collector errors; the complete operation/result log remains unchanged.

## Package and cleanup

The frozen portable archive contains 1,889 entries and is 8,373,981 bytes. It includes the full source, built app, fonts/licenses, build configuration, review tools and all native input. It excludes dependency installations, runtime accounts, browser profiles and the unchanged one-gigabyte static exercise library; that library is reused from release `actual-candidates-341`.

All 349-owned browser, server and Xvfb processes were closed. Ports 26800–26819 were checked on IPv4 and IPv6, with no listeners. The final cleanup receipt is `final-cleanup.json`.

The runnable input for the next reviewer is the complete 153-record post-correction package. The first independent impression and score will be recorded by that reviewer before implementation details or prior diagnoses are supplied.
