# Candidate 1b — quick capture owner liveness

The retained whole-Chrome failure is in `candidate-1a-capture-diagnosis/verification.json`: the complete original pending text, notebook ID, TXT metadata and all 287 original bytes remain in IndexedDB. Its departed owner marker remains in localStorage, so `ownsDraft` excludes it from recovery. Four native UI observations stay empty.

## Exact frontend change

[Patch](owner-liveness-proposal.patch): `src/lib/captureDraft.ts` and the already changed `public/sw.js`. The seven-file candidate 1a source and its failed profile remain preserved.

The existing draft record gains optional runtime-only `clientId`. Native export already selects explicit fields (`key/prefix/data/at/files`); its format and complete original bytes do not change. A read-only same-origin SW request at `/__capture/clients` returns its requesting WindowClient ID and currently live WindowClient IDs. Recovery reads this list before the existing single IndexedDB read/write claim transaction.

A record with an absent live client is eligible. Legacy records without a client ID are eligible through the new condition only when the requester is the sole live window. The existing ownership rules continue to handle the same page and reload handoff. A second live window keeps its owned draft; the existing atomic claim prevents both windows taking one record.

## Readiness and host behavior

Current frozen `src/main.tsx` registers `/sw.js` after rendering in production. The SW installs its existing complete shell, uses `skipWaiting()`, and calls `clients.claim()` on activation. The new lookup runs only when `navigator.serviceWorker?.controller` exists. Before control, in a host without SW, or while an older worker returns its usual non-JSON response, recovery uses the existing ownership behavior. There is no worker-message wait, timer, heartbeat, lease, or new storage.

The candidate verifier will update only a copy of the closed owned 1a profile through the real served 1b app/SW, retain original pending data without clearing or reimporting, then exercise: sole-window original recovery; a second active tab preserving that draft; the full original offline attachment save; whole Chrome/server close and offline-first restart. A separate browser context with SW blocked will check the existing ordinary capture path, using native UI only.

## Execution

Run `prepare-candidate-1b-final.py` after reviewing the patch. It makes a hard-linked thin source snapshot, detaches the two changed files before writing, asserts the exact proposed source bytes, and writes the complete eight-file baseline patch/source manifest. Typecheck and Vite use separate 1b logs. No actual Kanso source, backend, database, configuration or environment file is modified.
