# Atlas 384 — completed runtime cleanup

The frozen after source, dist, full 374 Skill, native originals, complete inputs and evidence remain. Finished profiles, runtimes, a Python cache and the completed duplicate baseline source/dist were removed after normal process closure. The fixed baseline remains at .artifacts/actual-refinement-369/after.

| Cleanup | Before artifact GiB | After artifact GiB | Reduction GiB |
|---|---:|---:|---:|
| Before benchmark profile/runtime | 0.267 | 0.188 | 0.079 |
| Warm/cold profile/runtime | 0.179 | 0.099 | 0.081 |
| First recipient profile/runtime | 0.180 | 0.099 | 0.081 |
| Second recipient profile/runtime | 0.144 | 0.100 | 0.044 |
| Completed baseline duplicate and Python cache | 0.100 | 0.056 | 0.044 |

The sum of the observed per-cleanup directory reductions is 0.329 GiB. Final owned sizes at the recorded measurement: artifact 59,944,960 bytes; docs 630,784 bytes; evidence 457,449,472 bytes. The root filesystem was 75% used with 895G available.

The shared catalog remains at .artifacts/actual-refinement-325/frozen/atlas-media. The formal Atlas dependency directory remains read only. The current complete candidate was retained once; no new full source/dist archive was created.

All browser/server/Xvfb PIDs were absent and ports 27300–27319 were closed before packaging. The controller exit and complete drain are recorded in evidence/v08/actual-refinement-384/controller-exit.json. Individual cleanup receipts preserve exact removed paths and byte measurements.
