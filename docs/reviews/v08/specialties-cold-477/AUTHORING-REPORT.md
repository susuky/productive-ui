# Ordinary-task experience with Productive UI

## Outcome

The delivered extension can capture a research tab, recover unfinished writing, and find, edit and delete saved items in Chrome's native side panel. The isolated Kanso report renders twelve difficult-input scenarios through the real App. Its state workbench operates seventeen existing branches and now makes three failure states easy to find and compare. A separate mechanism report explains the actual menu/sidebar effects from live computed styles and keyframes.

Start with [the visual report](report.html), [extension installation](extension/README.md), [store preparation](extension/CHROMEWEBSTORE.md), [mechanism explanation](MECHANISM.md), or [the focused improvement record](AFK-NOTES.md). The public source and selected rendered evidence are enumerated in [PUBLIC-MANIFEST.md](PUBLIC-MANIFEST.md).

My experience was positive for completing real behavior, and more mixed for the first visual result. The Skill gave me useful surface, state, preservation and browser-entry requirements. My first extension was functional but spent too little space on the long note and inherited an unexpectedly small Chrome form font. The independent first-look response was: “A is the stronger choice, but neither feels fully finished.” That response is preserved in [FIRST-LOOK.md](FIRST-LOOK.md). The repairs made the editor materially more usable.

## What actually worked

### Extension

Margin is an original Manifest V3 extension with bundled scripts and icons. Its three permissions are activeTab, storage and sidePanel. It has no account, analytics, remote code, host permission or third-party data service. The source-led warm treatment was kept after comparing it against an original note-led dark treatment using the same complete note.

The actual toolbar popup captured an initial 1,803-character mixed English/Traditional Chinese note. Closing and reopening the popup retained it exactly. The popup's Notes button opened the real Chrome side panel. Continued writing reached 2,661 characters. I compared the complete saved field values after a stopped/restarted extension worker, a full browser restart, another edit and a reload. The values remained exact. Worker lifecycle events, rather than target-ID changes, established the restart.

A real storage-capacity failure retained the complete editable field. After removing only the synthetic capacity filler, the same Save control stored the complete note. Search matched the full note and Traditional Chinese text. A separate probe item was deleted through the real confirmation; Escape cancelled deletion. A restricted Chrome page displayed a useful capture state while keeping the collection entry available.

Native Undo survived an unchanged Save. Tab/Enter opened a saved item and editing; Tab/Space saved; Shift+Tab returned to the note field. These are operated browser behaviors. Physical IME composition and screen-reader output were not part of the recorded runs.

The first input font measured 11.25 px because the extension body inherited Chrome's 75% default. Setting the body font explicitly produced 15 px. At a 360 × 764 panel, the note field grew from 280 to 425.63 px and the measured working region from 577.14 to 644 px. That changed its viewport share from 75.54% to 84.29%; 25 of 25 sampled working points remained reachable. The duplicated brand header was removed from the native panel.

Normal, root-200% and fixed-font/root-200% checks at 320–390 px widths retained the full value and a reachable Save. Final tested popup/panel axe results had no WCAG A/AA violations. These measurements describe the recorded states and browser.

The extension folder is directly installable without a build step. Store listing copy, single-purpose statement, permission reasons, data disclosures, privacy text, original icons and actual working screenshots are prepared. Publisher/contact and public policy/support locations remain explicit owner fields. No store submission was made.

### Difficult inputs and existing states

The actual collection is embedded in src/App.tsx. I imported the real App with its actual fonts, styles and providers into a removable development route, supplying fixtures at its normal request boundary. I did not recreate the note rows.

The original synthetic workspace archive was imported through the actual Settings file chooser. The observed result was 38 notes, 148 versions, 25 attachments and one draft with one file. I read the complete bootstrap and list responses, then all 38 individual note-detail responses. Collection-list fields and excerpts remain distinct from full note contents in the evidence.

The twelve report scenarios cover empty and one-item collections, the actual 38-item list, long titles, a 319-character unbroken title, five writing-system examples, uneven metadata, 380 items, a constrained sibling layout, a wide container, match excerpts and a real request-error branch. The normal excerpt boundary is 180 characters in the source. The fixtures preserve that contract.

All twelve rendered instances were inspected. No horizontal overflow or row overlap was observed. Narrow titles keep the product's existing two-line presentation, while the complete title remains in the DOM and title attribute. Real End-key navigation reached item 380 in the virtual list; nine rows were rendered at the final position. Native dark mode and reduced-motion preference were operated through their real environment controls.

The seventeen-state workbench includes data, bootstrap loading/error, search loading/error/no-results, next-page loading/error with retained rows, selection, trash, source pages and access-code states. Pending responses stay unresolved until that fixture is disposed. The actual selected state is encoded in __state and survives reload/history. Keyboard editing remains native inside the component.

The initial harness used one shared scroll position. During the focused improvement, an ordinary list at 900 px changed to a comparison at 2700 px, then returned to 2835 px. After the per-state repair, it returned to 900 px and the comparison returned to 2700 px. The existing header gained a three-failure filter and a previous-state toggle. At 320 × 480 and 390 × 700 there was no horizontal overflow. The control fonts actually doubled at 200% root text, and the select row grew with its content. The session finished in 19 minutes 27 seconds, within the requested 25-minute cap.

All seventeen states were operated again after the fixture correction. TypeScript passed. The new header's axe check found zero violations. The detailed sequence and deferred ideas are in AFK-NOTES.md.

## Original failures and recovery cost

| First result | What caused it | Recovery and consequence |
|---|---|---|
| Extension's first long-note editor felt cramped | Small inherited native font, short textarea and duplicate panel heading | Explicit body size and recovered editor space; first source and renders retained |
| Supposed Ctrl+Shift+Z did not redo | The driver used the wrong CDP Shift modifier mask | Corrected the event interpretation; native Ctrl+Y restored the full edit; no product change |
| Enter initially did not activate a button | The driver emitted a raw key event without the Enter character | Correct native key/character events completed the same interaction |
| A premature focus sequence cleared an unsaved field | The driver continued without checking the actual focus target | One native Undo restored all 2,661 characters; the saved record remained intact |
| Initial development server produced EMFILE watcher errors | Shared environment's filesystem watcher capacity | Closed that owned server and reused it with polling; no unrelated process touched |
| First workbench sweep counted zero states | Read the switcher before React had rendered | Waited for an actual state control, then operated all seventeen |
| Missing-date fixture still showed a date | Cloned list_created_at/list_updated_at overrode blank base dates | Removed those derived fields in the authored factory; actual missing-date row then had no time element |
| Extra hidden alert appeared in otherwise valid states | Local request adapter returned a generic response to background member registration | Read the actual member contract and handled it within the fixture route; final sweep had no extra alerts |
| Comparison returned to the wrong list position | One shared scroll reference for remounted states | Per-state positions, tested by the same actual wheel/history sequence |
| A final enlarged capture used an older select height | Polling had not delivered the just-written CSS | Observed the existing server, reloaded, and checked control and row rectangles together |
| Some early motion traces had too few frames | Sampling completeness was unresolved | Kept those records and replayed with visible/focus readings and five actual samples; the page was already visible, so background throttling was not established as the cause |

The high recovery costs were environment setup and correcting browser-driver assumptions. The full-value checks made recovery concrete: there was always an exact field value or saved record to inspect. A zero-violation audit alone would have missed the first long-note editor's space problem.

## Specific Skill changes suggested

1. **Add ::backdrop to the mechanism collector's computed-style loop.** The route already captures animation.effect.pseudoElement, which was useful. Its illustrated computed-style loop enumerates only the element, ::before and ::after. In this App, reduced motion sets the dialog transition to zero while ::backdrop still fades for 220 ms. A top-layer dialog example would make the remaining painted layer hard to overlook.
2. **Make sampling completeness an explicit observation condition.** Record document.visibilityState with the motion trace and require enough actual samples before interpreting an absent transition. The first sparse traces required another replay; that replay confirmed visible/focused state both before and after bringing the page forward. Preserve real elapsed sample times instead of relabelling them as nominal 16/70/180/420 ms samples.
3. **Clarify that scroll preservation includes returning to a previously viewed state.** The current route says to preserve scroll while changing fixtures; a shared scalar meets the immediate-switch reading but loses the comparison's original place. A two-state wheel → switch → wheel → Back example makes the expected outcome concrete.
4. **Name ambient requests in the fixture-seam check.** The existing route correctly requires local fixture traffic and teardown. One short example covering member registration, WebSocket events and list requests would have reduced the hidden-alert recovery. The component itself was not the owner of that alert.
5. **Add a native extension font checkpoint before polishing.** The actual popup/panel computed body and textarea sizes should be read once with the realistic long note. The general measurement and enlargement routes were useful; a Chrome-specific pointer would have caught the 75% inherited body before the first detailed comparison.

The Chrome route's existing current-documentation priority already handled the upstream permission/lifecycle/messaging differences. I would retain that rule rather than add another checklist. The focused AFK route also handled the short session well: six ideas, two connected improvements, actual before/after operation and an early stop after the useful path worked.

## Source ownership and scope

The extension, demo research article, alternate-route CSS, lab adapter, state controls, fixtures authored for stress cases and this report are original work. The Kanso App and product styles come from the supplied frozen source; their production implementation was left unchanged. The isolated copy has one recorded route registration outside the lab folder. Public lab code excludes the private native fixture.

Current official methods and documentation actually read are listed in SOURCES.md. Selected upstream method material and notices were retained privately; the lab source carries the upstream MIT notice for the adapted workbench method.

An official live-engine session was not run in this task. The browser evidence came from the actual installed Chrome extension and the actual isolated Kanso App. The owned preview processes are closed at handoff as requested; report.html remains an inspectable rendered record, and the durable isolated workbench source and restart notes are retained.
