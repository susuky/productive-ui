# Afterlight / 餘光 — refinement 2

A native iPhone journal for exhibitions, artworks and personal reflections. Entries and drafts are stored in the app's Documents directory.

Application, project and native-test build revision: `6381df470528043050962150be770a3fd299763a`.

## Install the delivered Simulator app

Extract `Afterlight-simulator.app.zip` and use a booted iPhone Simulator on an Apple Silicon Mac:

```sh
xcrun simctl install booted Afterlight.app
xcrun simctl launch booted com.productiveui.afterlight \
  -AppleLanguages '(zh-Hant)' -AppleLocale zh_TW
```

See `OPERATIONS.md` for creating a fresh Simulator, enabling the software keyboard, setting the largest accessibility text, and installing the delivered binary in a reviewer-owned XCTest host.

## Build from this source package

```sh
AFTERLIGHT_BUILD_DIR="$(mktemp -d /tmp/afterlight-build.XXXXXX)"
export AFTERLIGHT_BUILD_DIR
bash project/build-simulator.sh
```

The script builds an arm64 Release Simulator app at `$AFTERLIGHT_BUILD_DIR/Build/Products/Release-iphonesimulator/Afterlight.app`. The project declares an iOS 17 deployment target and iPhone portrait support. The delivered app was built as Debug for Simulator with Xcode 26.6 and tested on iPhone 16 Pro, iOS 26.5.

Package contents:

- `project/Afterlight.xcodeproj`: relative Xcode project and shared scheme.
- `project/build-simulator.sh`: standalone app build.
- `project/select-simulator.py`: Simulator selection helper.
- `source/AfterlightApp.swift`: complete application source.
- `source/state-design.md`: storage and navigation model.
- `tests/AfterlightUITests.swift`: refinement 2 builder's native comparison tests.
- `LICENSE`, this README and `OPERATIONS.md`.

The included UI tests use original fixtures and a loopback controller supplied in the repository at `docs/studies/plain-brief-native/refinement-2/inputs.json` and `evidence/v08/native-cold-22-refinement2/harness/`. The native workflow is `.github/workflows/native-cold-22-refinement2.yml`. Select only the intended test class when using those tests. Independent reviewers can replace the test source with their own harness using the operational note.

The source archive's README and operational note were updated for this delivery after the native build. Application source, Xcode project, build scripts and native test source match the build revision above.
