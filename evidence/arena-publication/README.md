# Published Arena storage behavior

The Pages build gives each submitted preview its own stored keys, IndexedDB database names and cache names. Native storage notifications retain the application's original key within the same preview. The submitted source stays unchanged in Git.

The [first browser observation](storage-before.json) shows a real handout changing Brandywine from 18 to 15 packets while the second tab remained at 18. The publication build had prefixed stored keys without adapting the event key consumed by the original application.

The [same journey after repair](storage-after.json) observes 15 in both tabs, retains 15 after reload and leaves another submission at its original 18. The [publication regression](storage-regression.json) also operates independent drafts and cache cleanup in actual Chromium. One preview's old cache is removed while another preview and an unrelated product keep their data.

## Reproduce

Use the repository's existing Node, Python and Playwright environment. The fixture check includes the native storage event, same-origin independent values, IndexedDB persistence and worker-style cache cleanup.

```bash
python3 scripts/test-build-pages.py --browser
python3 scripts/build-pages.py --destination .artifacts/publication-replay
node scripts/verify-arena-public-storage.mjs .artifacts/publication-replay .artifacts/publication-replay-result.json
```

The final command uses the frozen Seed Library candidate from repetition 2 in two tabs, then opens the baseline's first submission in the same browser context. It performs the handout through the actual UI and reads the other submission's exported CSV.

## Audio editor setting isolation

`audio-settings-before.json` records two original AudioMass previews on one origin. Turning off Zero Cross Selection in the first also turned it off in the second after reload: both read the shared `pk_snapzc` property. The publishing rewrite now scopes that observed property form, in addition to method calls. The original submitted source remains unchanged.

The real browser probe is `node scripts/verify-arena-audio-settings.mjs SITE OUTPUT.json`. Its post-fix result uses the exact publishing script with the two frozen AudioMass sources and a minimal sitemap scaffold. The browser fixture also exercises this property form through two independent previews and reload.
