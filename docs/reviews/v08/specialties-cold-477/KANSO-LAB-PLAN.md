# Kanso collection labs — scope and kept cases

## Real boundary

The note collection is rendered inside `src/App.tsx`, principally the `#workspace-notes` section and `#workspace-note-list` at lines 3936–4302. It is not exported as a separate component. The lab will import the unchanged App into isolated frame documents on the native `?view=list&scope=all` route, using the same `src/main.tsx` style imports. Fixtures enter the existing `/api/bootstrap` and `/api/notes` request seam used by `src/lib/api.ts`; they do not add fixture props to production components. Source copy: `.artifacts/specialties-cold-477/kanso`. The frozen source and original native input remain unchanged.

The complete supplied native workspace will first enter a fresh local data directory through Kanso's ordinary import control. Its actual API records establish the ordinary collection and native data shape. Full source fields and note bodies remain in private local fixtures. Public report annotations and selected renders use the supplied synthetic material or newly authored synthetic text.

## Scenario report — kept before building

| Case | Fixture and container | Why it can occur |
|---|---|---|
| Empty collection | Zero notes; 320 px | Existing empty-list branch |
| One untitled item | Empty title and excerpt; 320 px | Note title fallback and optional excerpt |
| Ordinary collection | Complete imported collection; normal production width | Real supplied native content |
| Long authored text | Long title and several paragraphs; 320 px | User-authored title and excerpt are strings |
| Unbroken reference | Long URL-like title and excerpt; 320 px | Captured references can have no wrap opportunities |
| Mixed writing systems | Emoji, diacritics, tall scripts, RTL and mixed direction; 390 px | Native notes accept Unicode |
| Uneven metadata | Long notebook name, missing list date and several native kinds; 768 px | Existing optional metadata and kind icons |
| Large collection | Ten times the actual ordinary count; 390 px | Repeated notes, virtual window and pagination |
| Squeezed sibling | 320 px collection frame beside a 180 px sibling | Narrow parent, independent of viewport size |
| Wide parent | Ordinary collection; 1280 px | Full-width collection layout |
| Search result | Actual match_excerpt shape with long context; 390 px | Existing search result rendering and highlighting |
| Request failure | Existing list error message and Retry; 320 px | Real request-error branch |

Numeric column alignment is excluded because this collection has dates and a count, not aligned numeric columns. Unsupported permissions or subscription tiers are excluded. Hover and focus remain live interactions. Supported light/dark mode, text enlargement and reduced motion are environment checks rather than restyled fixture instances.

## State workbench — inventory from source

Data: workspace loading, workspace request failure, empty collection, one item, ordinary collection, large collection, no search results, matching search results. Requests: pending search, failed search, pending next page, failed next page with retained rows. Actions: selection active with none selected, selected notes with batch actions, trash collection, source-page collection. Access: the existing access-code gate. A plan/owner/feature entitlement branch is absent from this collection and will not be fabricated.

`__state` is the URL source of truth. Every state will have a copyable URL, a grouped desktop list and a compact native select. The frame owns its request fixtures; replacing it cancels in-flight requests. Pending fixtures stay pending. Switching records and restores the collection scroll position. Native editable controls keep their keys; arrow navigation and H apply only outside editable or handled events.

## Removal

All development fixtures, report and switcher code will live in `src/dev-note-collection/` in the isolated source copy. One conditional registration in `src/main.tsx` selects the lab route; deleting that folder and restoring the original registration removes the lab. The normal app preview remains available. Findings will be added only after the real scenarios render and their actual fixture values are observed.
