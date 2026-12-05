# Afterlight / 餘光

A native iPhone exhibition journal built with SwiftUI. Start an exhibition, connect individual works, write in Traditional Chinese or English, and find the saved visit through any of those notes.

## Use

Tap **記下第一場展覽**. Add the exhibition name, place, visit date and your thoughts, then tap the **checkmark** to save. An exhibition's **＋** adds a work; the **pencil** opens the complete record. Closing with **×** or dragging the sheet down keeps changed text as a local draft. The same pencil resumes that draft at the selected record.

An existing record opens directly into its note. Expand **展覽資料** or **作品資料** to correct its name, place, artist or date. While entering those fields, the keyboard toolbar's pencil moves into the note. While the note has focus, its writing area fills the available space above the keyboard. Hide the keyboard to return to the record details.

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

The supplied app binary targets arm64 iOS Simulator on Apple silicon. It was built with the iOS26.5 Simulator SDK and operated on the available iPhone17/iOS26.5 runtime. Open the same Xcode source to build for another installed target or a signed device.

## Repeat the native tests

From the repository root, list installed devices and choose an available UDID:

```bash
xcrun simctl list devices available --json
xcodebuild test \
  -project docs/studies/plain-brief-native/initial/project/Afterlight.xcodeproj \
  -scheme Afterlight \
  -destination 'platform=iOS Simulator,id=YOUR_AVAILABLE_UDID' \
  -only-testing:AfterlightUITests/AfterlightUITests/test00NativeSampleComposition -only-testing:AfterlightUITests/AfterlightUITests/test10AuthoredOfflineJourney -only-testing:AfterlightUITests/AfterlightUITests/test20ActualWriteFailureRetainsInput \
  -parallel-testing-enabled NO \
  CODE_SIGNING_ALLOWED=NO
```

Then set the Simulator's system text size to `accessibility-extra-extra-extra-large` and run `test30SystemDynamicType` on the same installed app data. The full authored-workflow commands live in `project/ci-native.sh`. The reading/clear replay uses `project/ci-final-reading.sh`; the final editor-only replay uses `project/ci-final-editor.sh` (`--normal-only` for the last diagnostic replay) and restores the actual run 06 journal described in `tests/retained-run06-library.md`. For the downloaded source package, use -project project/Afterlight.xcodeproj from its Afterlight folder.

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
- `evidence/v08/plain-brief-native-initial/` at repository root: original native screenshots, action/audit attachments, logs, data, run history and artifact download records.
- `integration-files.txt`: exact narrow file list for integration; large xcresult bundles and automatic recordings remain at the raw evidence locations.
