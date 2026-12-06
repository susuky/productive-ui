# Failure and correction log

All entries below concern reviewer-owned setup or execution. Product findings will be recorded separately after the complete UI journey.

| Attempt or operation | Exact run | Observation | Resolution and retained evidence |
|---|---:|---|---|
| Tool setup | — | Unsupported max_output_tokens parameter and absolute cwd were rejected. | Used documented arguments and relative worktree cwd. No duplicate execution. |
| Initial cold probe | 47598424986 | Native app launched and initial screen was captured. The exploratory selector searched 記錄; visible CTA used 記下, so no editor was opened. | Original successful probe retained. Following attempt selected the observed native add-visit identifier. |
| First-record harness compile | 47599573777 | Swift map logging closures contained escaped interpolation, leaving the inferred argument unused. Build failed before UI actions. | Original test and build.log retained; interpolation corrected in 38867001068a62d064cfcafa137129953a958349. |
| First-record corrected exploration | 47600207555 | Native authoring, save and actual largest-text relaunch succeeded. The exploratory artwork note intentionally combined the first exhibition and artwork thoughts; exhibition note remained empty in this exploratory attempt. | Complete stored values and all source strings retained. Later full journey entered thoughts into their corresponding exhibition/artwork fields. No record loss inferred. |
| Full journey offline precondition | 47601469269 | Two full exhibitions and artworks plus native November 29 selection succeeded. The reviewer PF rule file contained literal backslash-n; PF rejected it and the external probe stayed online. XCTest stopped before offline product actions. | Original files, actions, failed precondition and native data retained. Real newline and PF token parsing corrected in 7eafa8be77be8a0432c4418b4dc09561a2eb6715. |
| Corrected full journey startup | 47602995351 | Controller produced no host-start event and no log output within the inherited 20-second readiness window. Native build completed; no UI test began. | Original 9-file artifact retained. Owned simulator shutdown succeeded. Next attempt starts one system-Python controller before expensive boot/build and observes it for up to 120 seconds. |
| Controller startup adjusted | 47603869794 | Full native journey completed: XCTest testJourney passed in 449.473 seconds, 0 assertion failures; Actions job succeeded in 12m32s. | Original artifact 15969005655 downloaded. All three search journeys opened their intended records. Complete native field and continuity comparisons and original screenshots were reviewed before the 92/100 verdict was sealed. |

Original attempt directories retain the exact test/controller/runner/inputs used by each attempt. Test pass/failure status is not substituted for the independent product verdict.
