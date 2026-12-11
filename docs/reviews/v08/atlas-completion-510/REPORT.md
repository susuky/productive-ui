# Atlas 510 — return to the completed workout

Atlas 510 makes the current day's completed workout directly available in Today's existing log. In the matched native journey, the extra scope change fell from **1 to 0**. Both versions completed the original workout and retained its data; 510 selected the useful log scope at the successful completion boundary.

## Deciding comparison

The original 441 workspace was restored through the native interface into separate empty recipients: **409 records, seven files and 11 drafts**. Each began with the original **3/5** active workout. At **390 × 844**, the actual journey was Today → Continue workout → Bench Press Log → Row Log → Finish workout → Back to Today → normal reload → open the just-completed record.

| Observed result | Frozen 506 | Frozen 510 |
|---|---|---|
| Log scope immediately after return | Recent | Today |
| Log scope after normal reload | Recent | Today |
| Completed record in the current log | Absent | Directly available |
| Extra log-scope actions before opening it | 1 | **0** |
| Complete original editor controls | 37 | 37, all equal |
| Complete saved set payloads | 5 | 5, all equal |
| Original date and identity on reopening | Retained | Retained |
| Full session and five-set data after reopen/reload | Equal to their saved values | Equal to their saved values |
| Ordinary return from the unfinished workout | Recent retained | Recent retained |
| Other active workout selected by the hero | Same original selection | Same original selection |
| Horizontal overflow | 0px | 0px |

The log starts at **110.0625px** in both selected comparison frames. The record link, after the baseline's explicit filter action or directly in 510, occupies **158.0625–228.0625px**. The comparison reads every field of the five resulting `set.data` payloads, including the optional defaults populated by the existing native Log path. Complete payloads match across versions. Reopening and reloading also preserve each version's complete `session.data` and five `set.data` payloads.

[Matched native receipt](../../../../evidence/v08/atlas-completion-510/08-MATCHED-COMPLETION.json) · [Selected pairs](MATCHED-PAIRS.json) · [Native checks](NATIVE-CHECKS.md)

## Source mechanism and scope

Only `apps/web/src/pages/Training.tsx` changes. The existing `keepCompletedSession` success callback writes `today` to the existing per-user home-log preference when both conditions hold:

- The workout's original return path is `/overview`.
- The current session's date equals the product's existing `today()` result.

That function already serves the direct Finish path and the activity timer's confirmed completion acknowledgment. Pending or failed completion continues through the existing branches. Ordinary Back retains its existing `preserveAndNavigate` path.

Today already reads this session preference when it mounts. The change therefore uses the existing state handoff. The shared `today()` helper uses the product's physiological-day calculation, matching Today's own date. Labels, layout, native record writers, dates, identities, ordering and the hero's active-session selection are preserved.

The scope check executes the exact new completion-method body with original completed native records and isolated preference storage. The current-day overview case writes Today once. An original historical completed session and a current-day session returning elsewhere each leave Recent unchanged with zero preference writes. The historical record's original date is preserved. This boundary check is a method execution; ordinary incomplete return was exercised through the native UI on both versions.

[Scope receipt](../../../../evidence/v08/atlas-completion-510/09-COMPLETION-SCOPE.json) · [Exact prepared change](PREPARED.json)

## Method adopted from shipping Skill 496

The [main Skill](../../../../skills/productive-ui/SKILL.md) bases the next action on the actual lifecycle state and acknowledges saved work after completion. [Refinement](../../../../skills/productive-ui/references/refinement.md) follows entry → work → saved result → return and measures a precise context cost. [Interaction](../../../../skills/productive-ui/references/interaction.md), Selection and State checks, keeps a selection in the existing route or session state and makes a saved result usable.

The chosen hypothesis was that the successful current-day completion should select the existing Today log. It retained the existing interface and avoided changing the default Recent preference for ordinary visits. The neighboring check was an unfinished workout's Back and reload. The deciding evidence is the observed filter action count and reopening the complete original native record.

## Build, media and frozen source

Normal TypeScript checking and the normal Vite production build both exit **0**. The inherited `apps/web/public/exercise-media` link retains its original referent, `.artifacts/actual-refinement-325/frozen/atlas-media`. Both selected exercise photos match the baseline's complete bytes and load in the fresh original primary views.

The complete source contains **1,476 regular files**: one changed owner and **1,475 unchanged files**. The public prepare helper reconstructs all 1,476 files with equal direct bytes and the same asset-link target. Source froze at **2026-12-10T19:33:00.222Z**.

- Complete source: `.artifacts/atlas-completion-510/source`
- Production output: `.artifacts/atlas-completion-510/dist`
- Reconstructed source: `.artifacts/atlas-completion-510/public-replay`

[Build receipt](../../../../evidence/v08/atlas-completion-510/04-BUILD.json) · [Source map](SOURCE-MAP.json) · [Complete replay](../../../../evidence/v08/atlas-completion-510/SOURCE-REPLAY.json) · [Reproduction](REPRODUCE.md)

## Selected publication views

The focused 506→510 pair shows the post-completion log at 390 × 844. Fresh 510 Today views at 1440 × 900 and 390 × 844 were captured before logging: original 3/5 progress, Bench Press 40.5kg × 8 and original photos. Their retained initial comparison source is Atlas 447. These primary frames describe the original entry state.

[Primary comparison](PRIMARY-COMPARISON.json) · [Fresh primary receipt](../../../../evidence/v08/atlas-completion-510/PRIMARY-TODAY.json)

## First attempt and review attribution

The initial baseline driver awaited every selected finite animation's `finished` promise and did not return after native Finish. Reloading the same owned browser released that driver wait. The original session was already completed, so the run resumed at Back to Today without repeating Log or Finish. Both selected comparison frames follow Back and a normal Today reload. The driver was changed to the existing bounded finite-running observation; product motion stayed intact. The first error, original driver modules and full native observations are retained privately.

[First failures](FIRST-FAILURES.md) · [Bounded recovery receipt](../../../../evidence/v08/atlas-completion-510/FIRST-DRIVER-RECOVERY.json)

Independent review **507** and ATLAS507-01 apply to frozen **Atlas 506**. This is the focused author repair in 510; it adds no independent product score.

## Cleanup

The controller quit normally and drained to **exit 0**. At **2026-12-10T19:34:33.067Z**, both browser contexts were closed, all six owned process groups were gone, all reserved ports 30630–30639 were closed, and X161 no longer existed. Public scope contains selected images, source material and bounded receipts. Native archives, full records, authentication and raw diagnostics stay private.

[Controller closure](../../../../evidence/v08/atlas-completion-510/CONTROLLER-CLOSE.json) · [Exact public manifest](PUBLIC-MANIFEST.json)
