# Afterlight / 餘光

A native iPhone exhibition journal built with SwiftUI. Start an exhibition, connect individual works, write in Traditional Chinese or English, and find the saved visit through any of those notes.

## Use

Tap **記下第一場展覽**. Add the exhibition name, place, visit date and your thoughts, then tap **儲存**. An exhibition's **＋** adds a work; **編輯** opens the complete record. **稍後** keeps changed text as a local draft, and **繼續寫** resumes it at the same record.

Search includes exhibition names, places, thoughts, work names and artists. Opening a result and returning preserves the query. Navigation resumes the last selected record when the app restarts.

The normal installation begins with an empty journal. Original sample exhibitions are loaded only by the UI test's `--sample-content` argument.

## Open in Xcode

Open:

```text
project/Afterlight.xcodeproj
```

Select the **Afterlight** scheme and an installed iPhone Simulator, then Run. The source has no package dependency and uses the iOS 17+ APIs available in the recorded runtime.

## Install the delivered Simulator build

Unzip the supplied `Afterlight-simulator.app.zip`, start an available iPhone Simulator, then:

```bash
xcrun simctl install booted Afterlight.app
xcrun simctl launch booted com.productiveui.afterlight
```

The supplied app binary targets iOS Simulator. The same Xcode source is the starting point for a signed device build.

## Repeat the native tests

From the repository root, list installed devices and choose an available UDID:

```bash
xcrun simctl list devices available --json
xcodebuild test \
  -project docs/studies/plain-brief-native/initial/project/Afterlight.xcodeproj \
  -scheme Afterlight \
  -destination 'platform=iOS Simulator,id=YOUR_AVAILABLE_UDID' \
  -skip-testing:AfterlightUITests/AfterlightUITests/test30SystemDynamicType \
  -parallel-testing-enabled NO \
  CODE_SIGNING_ALLOWED=NO
```

Then set the Simulator's system text size to `accessibility-extra-extra-extra-large` and run `test30SystemDynamicType` on the same installed app data. The complete recorded commands live in `project/ci-native.sh`.

## What is stored

The app keeps a readable JSON file in its Documents directory: saved exhibitions, linked works, drafts, search query and selected navigation path. It writes through Foundation's local file API. The application has no network call or remote dependency in its data path.

The tests use a separate `afterlight-testing.json` file. Their write-failure case points Foundation's real write at an existing directory and checks that the editor retains its input.

## Delivery records

- `TASK.md`: brief, scope and success criteria.
- `input-skill/`: complete fixed design-skill input.
- `alternatives/`: both actually rendered native compositions and the selection decision.
- `source/`, `project/`, `tests/`: implementation and reproducible native tests.
- `provenance.md`: sources and evidence methods.
- `validation.md`: actual run outcomes and screenshot observations.
- `FREEZE.md`: the first-delivery boundary and elapsed time.
- `evidence/v08/plain-brief-native-initial/` at repository root: untouched native run artifacts.
