# Kanso226 — offline note links with optional block anchors

## Observed failure

After the normal full-workspace download completed, the independent operator closed the complete Chrome process and both owned server ports. A new browser process started offline at a normal search-result URL with both note and block parameters. The list contained all 12 notes, but the document remained empty after 58 seconds and displayed “目前無法連線，請稍後重試。” Clicking the same note in the normal list opened its complete text in about one second. That click removed the optional block parameter.

The observed route was:

`/?note=248070a7-c870-4b91-ae22-f84eb4868485&block=5d3eb924-72d2-4b60-94de-8868122c8a7e`

The original operator record remains independent. This directory does not assign an independent score.

## Source cause

1. `App.tsx` starts `openNote(id, block, "initial", summary)` after bootstrap.
2. At the beginning of `openNote`, it awaits `resolveBlockTarget` when the URL has a block.
3. `blockIdentity.ts` always requests `/api/blocks/resolve`.
4. The existing worker can read complete downloaded notes offline. The online block relocation endpoint is not a downloaded resource, so it returns the existing offline 503 response.
5. This rejection occurs before `openNote` enters its document-loading try/catch or activates the cached editor. The bootstrap catch displays the error. The complete cached note is never requested.

The source route without a block does not make this relocation request and immediately reaches the existing downloaded-note path.

## Candidate

Only `src/lib/blockIdentity.ts` changes.

- When the browser is offline, retain the URL's existing note and block identities.
- When a network attempt explicitly reports the existing `offline: true` API error, retain those identities as well.
- Keep the successful online relocation response and every other error unchanged.
- The existing note surface positions an anchor that remains in the downloaded document. A removed anchor leaves the document readable.

No service worker cache policy, saved-note representation, backup format, database, server or actual project file is changed by this candidate preparation.

## Source comparison

The complete current `src/App.tsx`, `src/lib/api.ts`, `src/lib/blockIdentity.ts` and `public/sw.js` were compared directly with the frozen222 source that produced `index-DqXwWIqo.js`; all four match. The build helper records any differences elsewhere in the current frontend while building an isolated candidate from that same frozen input. Actual integration must preserve subsequent current source changes.

## Execution

`prepare-candidate.py` copies the frozen frontend's source files into the 226 candidate directory, shares installed dependencies through existing read-only locations, and runs the existing TypeScript/Vite build. It does not modify the actual application.

The normal UI replay imports the complete native workspace into its own empty state, obtains a real block URL through the search UI, downloads the full workspace, closes Chrome and its own server, and opens that exact URL in a new offline Chrome process. It then performs a complete native editor replacement so the previous block is absent, repeats that cold URL opening, edits and saves while offline, and restores the full exported workspace into a separate empty state. Full text, drafts, native members and original attachment bytes remain in the evidence.

Prepared files have not yet been executed. The before failure and candidate result must remain separate.
