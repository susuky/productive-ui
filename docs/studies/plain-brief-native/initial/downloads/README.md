# Downloads

## Afterlight-source.zip

Unzip and open Afterlight/project/Afterlight.xcodeproj. Select the Afterlight scheme and an available iPhone Simulator. Source/project/tests come directly from commit 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f. The app implementation is unchanged from c655691e7c93825db2e4c522d21146b5393e3cbf.

The package includes the complete SwiftUI source, Xcode project, authored XCTest inputs, UI tests, actual run06 retained journal, Simulator selection script and CI commands. SOURCE.txt names the exact source and native runs.

## Afterlight-simulator.app.zip

This is the actual native build exported by the recorded macOS runner. It targets arm64 iOS Simulator on Apple silicon. Unzip, boot an available iPhone Simulator, then run:

```bash
xcrun simctl install booted Afterlight.app
xcrun simctl launch booted com.productiveui.afterlight
```

A normal launch starts with an empty journal. UI-test fixtures are activated only by explicit test arguments.

The final FREEZE.md records the exact run used for this binary. Original binary archives remain inside every run's complete evidence.

## Historical source snapshots

Afterlight-source-run07.zip through Afterlight-source-run12.zip retain the corresponding earlier source/project/tests. Each contains its exact original source commit in SOURCE.txt. The final source archive above includes the final normal diagnostic query correction.

## Complete original native evidence

https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence

Each release asset is the original GitHub Actions ZIP. The evidence original-artifact-locations.json maps run ID, artifact ID, bytes, local original location and permanent asset URL. The small evidence files and actual screenshots are listed separately in integration-files.txt.
