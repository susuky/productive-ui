# Reproduce Kanso 485

Reconstruct complete frozen Kanso 480 using [its public chain](../native-finishing-480/REPRODUCE.md). Apply the two frozen CSS owners into a new source directory:

~~~sh
node docs/reviews/v08/kanso-identity-485/prepare-kanso485.mjs \
  kanso /path/to/complete-kanso480-source /path/to/new-kanso485-source
cd /path/to/new-kanso485-source
npm ci
npm run build -- --outDir /path/to/kanso485-dist
~~~

The helper excludes dependencies, dist, .git and Python caches. Its executed replay matched all 573 source files, with complete bytes equal to the frozen candidate. [SOURCE-REPLAY.json](../../../../evidence/v08/kanso-identity-485/SOURCE-REPLAY.json).

Start the existing native launcher with explicit source, build, new state and an available local port:

~~~sh
node /path/to/productive-ui/docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/new-kanso485-source /path/to/kanso485-dist \
  /path/to/new-kanso485-state 30602
~~~

Through Settings → Import files, import evidence/v08/kanso-overview-472/input-complete-workspace.zip. Open the original note 248070a7-c870-4b91-ae22-f84eb4868485 and the working note f589a00e-d457-414f-b1b9-778178e55090. At 390 and 320 px, scroll within each actual document and inspect the full title in the existing 53 px compact header.

Open the native mobile-navigation dialog with no-preference and reduce motion settings. The executed comparison uses the exact documented Skill 486 collector and preserves its observed backdrop and animation records. Reduced motion shows zero running backdrop animations; the ordinary 220 ms animation remains in no-preference. [05-native-motion.json](../../../../evidence/v08/kanso-identity-485/05-native-motion.json).

The actual writing and collection primary images, their viewport dimensions, the normal build and native Chrome 200% result are linked from [REPORT.md](REPORT.md). The earlier complete native-workspace preservation and independent 480 work retain their original source association.
