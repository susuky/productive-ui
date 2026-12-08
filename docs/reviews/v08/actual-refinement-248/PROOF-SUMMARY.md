# Actual refinement 248 — proof summary

| Scope | Observed outcome | Primary raw evidence |
|---|---|---|
| Atlas complete native run | 40 checks passed; no page errors | evidence/v08/actual-refinement-248/atlas-candidate-2/report.json |
| Kanso complete native run | 27 checks passed; no page errors | evidence/v08/actual-refinement-248/kanso-candidate-1/result.json |
| Kanso full Chrome/server cold reopen | Baseline874→0; candidate874→874; target y523.515625 retained | kanso-before-cold2/result.json; kanso-candidate-cold2/result.json |
| Kanso active2× text modes | Both modes; all4 formatting buttons44×44; More menu operable | kanso-candidate-text2/result.json |
| Kanso after text modes | Native authored fields, capture draft and11 payload bytes retained | kanso-candidate-text-tail/result.json |
| Atlas390×667 first input | y348.765625→292.953125 | atlas-layout-comparison.json |
| Atlas1440 field widths | Weight428.5→210.765625; reps428.5→151.75; height44 | atlas-layout-comparison.json |
| Atlas Finish | Existing command bar at y60 on390×667; native completion and restore pass | atlas-candidate-2/report.json |
| Atlas analysis | Initial recorded dates12/1–12/7; explicit range survives reload | atlas-candidate-2/report.json |
| Real1RM calculations | Raw latest-day RPE median99.310345; rep-based best112.5 | atlas-1rm-trace.json |
| Final original values/bytes | Expected authored session changes only; full plan draft and3 original images exact | atlas-final-native-preservation-qualified.json |
| Kanso scroll observation |115frames; median16.7ms,p9516.8ms,max83.4ms,1longtask; storage follows each wheel observation | kanso-candidate-scroll/wheel-observation.json |
| Build | Kanso TypeScript/build and Atlas isolated TypeScript/build passed | kanso-build.log; atlas-build.log; atlas-typecheck.log |
| Cleanup | All25050–25069 ports closed; fresh handoff DB/profile retained | runtime-cleanup-final.json |

Evidence paths without a prefix are under `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/`.

All source/dist/preimage/overlay/patch and full native PNG paths are in [HANDOFF.md](HANDOFF.md). Initial failures and focused corrections remain in [FIRST-FAILURES.md](FIRST-FAILURES.md). Candidate source and dist stayed locked after root's nine-file review.
