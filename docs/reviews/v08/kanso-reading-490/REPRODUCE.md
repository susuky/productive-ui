# Reproduce Kanso 490

Reconstruct complete frozen Kanso 485 using [its public reconstruction instructions](../kanso-identity-485/REPRODUCE.md). Apply the five frozen owners into a new source directory:

~~~sh
node docs/reviews/v08/kanso-reading-490/prepare-kanso490.mjs \
  kanso /path/to/complete-kanso485-source /path/to/new-kanso490-source
cd /path/to/new-kanso490-source
npm ci
npm run build -- --outDir /path/to/kanso490-dist
~~~

The helper excludes node_modules, dist, .git and Python caches. The executed replay matched all 573 files to frozen 490. The normal build exited 0. [SOURCE-REPLAY.json](../../../../evidence/v08/kanso-reading-490/SOURCE-REPLAY.json) · [01-build.json](../../../../evidence/v08/kanso-reading-490/01-build.json).

Start the existing native launcher with explicit source, build, new state and an available local port:

~~~sh
node /path/to/productive-ui/docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/new-kanso490-source /path/to/kanso490-dist \
  /path/to/new-kanso490-state 30602
~~~

Through Settings → Import files, import:

`evidence/v08/kanso-overview-472/input-complete-workspace.zip`

Open original note `248070a7-c870-4b91-ae22-f84eb4868485` and working note `f589a00e-d457-414f-b1b9-778178e55090`. Keep their distinct titles and complete bodies.

For the strict pairs, import the same workspace into a separate new 485 state. Capture collection and the complete working document at 1440 × 900, 390 × 844 and 320 × 568; capture the same mobile reading positions at 390 and 320 px. [MATCHED-PAIRS.json](MATCHED-PAIRS.json) records all sixteen original images and their measurements.

At 320 px, open the existing note picker, use **開啟另一篇筆記** or **Open another note**, select the original and working note, and append a paragraph to the working copy. Reload and compare the complete working text, then return to the original. The recorded run kept the original at 1,594 characters and reloaded the working copy at 1,643 characters with the exact appended paragraph. [Native continuation](../../../../evidence/v08/kanso-reading-490/04-native-continuation.json).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) selects only the five source owners, the public helper and reports, bounded receipts and final images. Account state, raw native exports, raw document text and execution drivers remain outside that list.
