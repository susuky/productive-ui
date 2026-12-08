# Native reproduction

Run from any directory in separate terminals:

```bash
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-258/launch-owned.py atlas-reproduce 25268
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-258/launch-owned.py kanso-reproduce 25270 25271
```

These commands start complete native application backends against the exact reviewed source copies and built frontends. They create empty private state under the review directory. No fixture is injected.

| Item | Atlas | Kanso |
|---|---|---|
| Source | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source | /home/nvidia/ping/productive-ui/.artifacts/actual-integration-255/kanso-source |
| Built frontend | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-dist | /home/nvidia/ping/productive-ui/.artifacts/actual-integration-255/kanso-dist |
| New private data | /home/nvidia/ping/productive-ui/.artifacts/actual-cold-258/atlas-reproduce | /home/nvidia/ping/productive-ui/.artifacts/actual-cold-258/kanso-reproduce |
| App URL | http://127.0.0.1:25268 | http://127.0.0.1:25270 |
| Preview port | — | 25271 |
| Suggested isolated browser profile | /home/nvidia/ping/productive-ui/.artifacts/actual-cold-258/profiles/atlas-reproduce | /home/nvidia/ping/productive-ui/.artifacts/actual-cold-258/profiles/kanso-reproduce |
| Original archive | /home/nvidia/ping/productive-ui/evidence/v08/actual-cold-252/native/atlas-after-review.atlas | /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip |

Atlas generates its private local sign-in secret in `atlas-reproduce/access-private.json`. Enter an account name and that secret in the normal sign-in form. Open Data and settings → Restore from complete backup, select the original archive and confirm. Kanso opens directly; use Settings → Import files and select its original ZIP.

To reproduce the migration stage, use the reviewed `native/atlas-after-review.atlas` and `native/kanso-after-review.zip` from `evidence/v08/actual-cold-258` as UI imports into fresh state. The former contains 91 records and 3 originals. The latter contains 12 notes, 10 attachments and the unfinished capture/file.

## Retained runtime states

The owned servers and browsers were closed at the end of the review. These private directories preserve the work:

| State name passed to launch-owned.py | App / preview ports | Private directory | Browser profile |
|---|---|---|---|
| atlas-main | 25260 | .artifacts/actual-cold-258/atlas-main | .artifacts/actual-cold-258/profiles/atlas-main |
| kanso-main | 25262 / 25263 | .artifacts/actual-cold-258/kanso-main | .artifacts/actual-cold-258/profiles/kanso-main |
| atlas-restore | 25264 | .artifacts/actual-cold-258/atlas-restore | .artifacts/actual-cold-258/profiles/atlas-restore |
| kanso-restore | 25266 / 25267 | .artifacts/actual-cold-258/kanso-restore | .artifacts/actual-cold-258/profiles/kanso-restore |

For example, the reviewed final Atlas environment resumes with:

```bash
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-258/launch-owned.py atlas-restore 25264
```

The original main Atlas sign-in name is `Cold reviewer 258`; the restored name is `Cold reviewer 258 restore`. Each state's generated access secret remains in that state's `access-private.json`.

`browser-driver.mjs` is the persistent native Playwright driver used in this review. It writes only within the review's own directories. The durable WebCodex task and driver process output retain the first command outcomes. `run-linkage.json` records initial, reopened and fresh process IDs.

## Native journeys to follow

Use the complete Mixed C workout and Lower A unfinished plan in Atlas; use the complete workshop and interview notes in Kanso. Follow the edits, draft continuation, full process restart, offline/reconnect, native export/import and subsequent work in REVIEW.md. Original media in Atlas lives at session, exercise-block and set scopes; the observed route-image journey is preserved in atlas-27 through atlas-29. Kanso's original draft can be opened through Quick capture after native import.

The final native archives preserve the work after subsequent edits: `atlas-final-after-next-edit.atlas` has 91 records / 3 attachments; `kanso-final-after-next-edit.zip` has 13 notes / 11 attachments after the original capture was submitted.
