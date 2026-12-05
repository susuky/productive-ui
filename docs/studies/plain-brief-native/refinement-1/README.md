# Afterlight / 餘光 — refinement 1

A native iPhone journal for exhibitions, individual artworks and personal reflections. Entries and drafts are stored in the app's Documents directory. Search covers exhibition titles, venues, reflections, artwork titles, artists and artwork reflections.

## Run the Simulator app

Use a fresh, booted iPhone Simulator on an Apple Silicon Mac. Extract Afterlight-simulator.app.zip, then run:

```sh
xcrun simctl install booted Afterlight.app
xcrun simctl launch booted com.productiveui.afterlight
```

The app starts empty. Add an exhibition, enter its details and reflection, and save with the checkmark. Add individual artworks from the exhibition. Closing an unfinished entry retains its draft; a draft last edited in the reflection resumes at its insertion point.

## Build from the source package

The source package contains this README, the Xcode project, the application source and the native UI tests. Its relative project references work with this directory layout:

```
project/Afterlight.xcodeproj
project/build-simulator.sh
source/AfterlightApp.swift
tests/AfterlightUITests.swift
```

Run:

```sh
bash project/build-simulator.sh
```

The script builds an arm64 Release Simulator app under /tmp/afterlight-refinement-1-build. Set AFTERLIGHT_BUILD_DIR to choose another build directory. The Xcode project declares an iOS 17 deployment target and iPhone portrait support. Native evidence uses iPhone 16 Pro Simulator, iOS 26.5, Xcode 26.6 and macOS 26.7.2.

## Native journeys

The UI test file includes the original independent review's complete multilingual input. test10NormalContinuation starts with empty app data, writes that input, terminates and resumes the draft, continues at its insertion point, saves, reopens, searches, saves an artwork and reads to the actual end. test20LargeContinuation continues the resulting saved data at the largest accessibility text size, reads the same long content, inspects metadata, and verifies another interrupted continuation.

The public builder record is under docs/reviews/v08/native-cold-21-followup in the Productive UI repository. It identifies exact run revisions, original failed attempts, actual keyboard geometry, bounded offline observations and before/after images. The prior independent product review remains sealed in docs/reviews/v08/native-cold-21.

## Implementation

SwiftUI owns navigation and metadata. A native UITextView owns reflection input, selection, scrolling and the system keyboard. The reflection fills the remaining screen space; expanded metadata scrolls within its own bounded region. Existing saved records retain a draft when their content differs from the saved value. Cursor and expansion changes alone do not create a new draft for an unchanged saved record.

The optional DEBUG argument --native-editor-probe enables read-only native geometry records. Ordinary launches do not enable that observer. The application has no account or network service.
