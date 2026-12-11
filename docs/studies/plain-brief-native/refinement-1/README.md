# Afterlight / 餘光 — refinement 1

A native iPhone journal for exhibitions, individual artworks and personal reflections. Entries and drafts are stored in the app's Documents directory. Search covers exhibition titles, venues, reflections, artwork titles, artists and artwork reflections.

Application, project and test source revision: `fb80feae04e2946e4426e25ffc0b042e3e6dfaa8`.

[Simulator app download](https://susuky.github.io/productive-ui/studies/plain-brief-native/refinement-1/downloads/Afterlight-simulator.app.zip) · [Portable source download](https://susuky.github.io/productive-ui/studies/plain-brief-native/refinement-1/downloads/Afterlight-source.zip)

## Run the Simulator app

Use a fresh, booted iPhone Simulator on an Apple Silicon Mac. Extract Afterlight-simulator.app.zip, then run:

```sh
xcrun simctl install booted Afterlight.app
xcrun simctl launch booted com.productiveui.afterlight
```

The app starts empty. Add an exhibition, enter its details and reflection, and save with the checkmark. Add individual artworks from the exhibition. Closing an unfinished entry retains its draft; a draft last edited in the reflection resumes at its insertion point. Tap the date to change it in the native picker.

The download is the exact Debug Simulator app archived before native interaction in [online-04](https://github.com/susuky/productive-ui/actions/runs/47551483606).

## Build from the source package

The source package contains this README, the license, the relative Xcode project, application source, build script, state model and native UI tests. Its directory layout is:

```
project/Afterlight.xcodeproj
project/build-simulator.sh
source/AfterlightApp.swift
source/state-design.md
tests/AfterlightUITests.swift
```

From the extracted Afterlight-source directory, run:

```sh
bash project/build-simulator.sh
```

The script builds an arm64 Release Simulator app under /tmp/afterlight-refinement-1-build. Set AFTERLIGHT_BUILD_DIR to choose another build directory. Online-04 built this relative project successfully. The project declares an iOS 17 deployment target and iPhone portrait support.

The recorded environment is iPhone 16 Pro Simulator, iOS 26.5, Xcode 26.6 and macOS 26.7.2. Its viewport is 402 × 874 points.

## Native journeys and reproduction

The UI tests embed the original independent review's complete multilingual input and use explicitly named continuation sentences. Run the appropriate pair of individual test methods.

- **Full empty-start pair:** test10NormalContinuation starts from empty app data, writes the original input, terminates and resumes the draft, continues at its insertion point, saves, reopens, searches, saves an artwork and reads to the actual end. Then test20LargeContinuation uses its saved data to read the full note and exercise large-text metadata and interrupted continuation.
- **Recorded checkpoint pair:** test15NormalMetadataCheckpoint and test25LargeRemainingCheckpoint continue the actual saved JSON from online-03. They cover the changed date operation and remaining AX5 journey. The checkpoint and its provenance live with the public builder record.

For the normal method, set the Simulator text size to Large. Before the large method, set it to Accessibility XXXL. The repository's native workflow records the exact simctl settings and individual test invocations. Select one pair; the full and checkpoint methods share the same expected starting content.

[Online-03](https://github.com/susuky/productive-ui/actions/runs/47549190577) completed the normal empty-start journey and AX5 long reading before retaining its metadata-width failure. Online-04 completed the changed date save/relaunch and remaining AX5 metadata/caret/continuation flow on the frozen source. [Offline-05](https://github.com/susuky/productive-ui/actions/runs/47551483594) completed a real bounded network-route outage with write, save, terminate, relaunch and exact readback.

The [public builder record](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/native-cold-21-followup) identifies exact revisions, every original failed attempt, native keyboard geometry, actual offline observations, before/after images and the publication manifest. The prior independent review remains sealed in docs/reviews/v08/native-cold-21.

## Implementation

SwiftUI owns navigation and metadata. A native UITextView owns reflection input, selection, scrolling and the system keyboard. The reflection fills the remaining screen space; expanded metadata scrolls within its bounded region. The date wraps within that region and opens the native wheel picker.

An existing saved record retains a draft when its content differs from the saved value. Cursor and expansion changes alone do not create a draft for an unchanged saved record.

The optional DEBUG argument --native-editor-probe enables read-only native geometry records. Ordinary launches do not enable the observer. The application has no account or network service.
