# Refinement 2 native operations

Status: isolated source prepared; native before/after build and verification are pending.

Bundle ID: `com.productiveui.afterlight`. Simulator environment: macOS 26 runner, Xcode 26.6, iOS 26.5, iPhone 16 Pro. Software keyboard is enabled. Normal text is `large`; the focused shortcut case uses `accessibility-extra-extra-extra-large`.

Source root: `evidence/v08/native-cold-22-refinement2/source/Afterlight-source/`.
Workflow: `.github/workflows/native-cold-22-refinement2.yml`.
Product change: `evidence/v08/native-cold-22-refinement2/changes/AfterlightApp.patch`.

The workflow creates a fresh simulator, builds the isolated source and the owned UI tests, runs the frozen refinement 1 App with new originals, installs the rebuilt App over the same simulator data, and runs the D1-only after journeys. Original XCTest results, screenshots, data snapshots and built zip files are retained in the workflow artifact.

For a standalone app build on macOS:

```sh
bash evidence/v08/native-cold-22-refinement2/source/Afterlight-source/project/build-simulator.sh
```

The final download paths, exact source revision, native results and publication manifest will be recorded after this execution is reviewed. Phase 1 remains sealed at `b94f65945e44b718a17b30c43283c4c75669cf75`.
