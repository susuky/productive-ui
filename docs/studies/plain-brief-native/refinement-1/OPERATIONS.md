# Afterlight — operational handoff

## Frozen files

- Simulator App ZIP: `downloads/Afterlight-simulator.app.zip`
- Portable source ZIP: `downloads/Afterlight-source.zip`
- Application/project source revision: `fb80feae04e2946e4426e25ffc0b042e3e6dfaa8`
- Bundle identifier: `com.productiveui.afterlight`
- Xcode project and scheme: `project/Afterlight.xcodeproj` / `Afterlight`

The files are under `docs/studies/plain-brief-native/refinement-1/` in the repository. The source ZIP extracts into `Afterlight-source/`.

## Native environment

Use an Apple Silicon Mac or an arm64 GitHub Actions `macos-26` runner with Xcode 26.6 (17F113) and iOS 26.5 Simulator. Device type: iPhone 16 Pro. Runtime identifier: `com.apple.CoreSimulator.SimRuntime.iOS-26-5`. The project deployment target is iOS 17.

## Create and install

Run from the refinement-1 directory:

```sh
AFTERLIGHT_FROZEN_ROOT="$(mktemp -d /tmp/afterlight-app.XXXXXX)"
ditto -x -k downloads/Afterlight-simulator.app.zip "$AFTERLIGHT_FROZEN_ROOT"

AFTERLIGHT_SIMULATOR_ID="$(xcrun simctl create AfterlightReview \
  com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro \
  com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$AFTERLIGHT_SIMULATOR_ID"
xcrun simctl bootstatus "$AFTERLIGHT_SIMULATOR_ID" -b
xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" appearance light
xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" content_size large
xcrun simctl install "$AFTERLIGHT_SIMULATOR_ID" "$AFTERLIGHT_FROZEN_ROOT/Afterlight.app"
xcrun simctl launch "$AFTERLIGHT_SIMULATOR_ID" com.productiveui.afterlight \
  -AppleLanguages '(zh-Hant)' -AppleLocale zh_TW
```

Largest accessibility text setting:

```sh
xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" content_size accessibility-extra-extra-extra-large
```

## Build the source

From the extracted source directory:

```sh
bash project/build-simulator.sh
```

Output: `/tmp/afterlight-refinement-1-build/Build/Products/Release-iphonesimulator/Afterlight.app`. Set `AFTERLIGHT_BUILD_DIR` to select another output directory.

## Run reviewer-owned native tests against the delivered App

Work in a separate source copy. Put the reviewer's own XCTest source at `tests/AfterlightUITests.swift`, leaving `source/AfterlightApp.swift` unchanged. The example selector below uses class `ReviewerUITests` and method `testJourney`.

```sh
AFTERLIGHT_TEST_BUILD="$(mktemp -d /tmp/afterlight-tests.XXXXXX)"
xcodebuild build-for-testing \
  -project project/Afterlight.xcodeproj -scheme Afterlight \
  -destination "platform=iOS Simulator,id=$AFTERLIGHT_SIMULATOR_ID" \
  -derivedDataPath "$AFTERLIGHT_TEST_BUILD" CODE_SIGNING_ALLOWED=NO

AFTERLIGHT_PRODUCTS="$AFTERLIGHT_TEST_BUILD/Build/Products/Debug-iphonesimulator"
mv "$AFTERLIGHT_PRODUCTS/Afterlight.app" "$AFTERLIGHT_PRODUCTS/Afterlight.source-build.app"
ditto "$AFTERLIGHT_FROZEN_ROOT/Afterlight.app" "$AFTERLIGHT_PRODUCTS/Afterlight.app"

xcodebuild test-without-building \
  -project project/Afterlight.xcodeproj -scheme Afterlight \
  -destination "platform=iOS Simulator,id=$AFTERLIGHT_SIMULATOR_ID" \
  -derivedDataPath "$AFTERLIGHT_TEST_BUILD" \
  -parallel-testing-enabled NO \
  -only-testing:AfterlightUITests/ReviewerUITests/testJourney \
  -resultBundlePath "$AFTERLIGHT_TEST_BUILD/Review.xcresult" \
  CODE_SIGNING_ALLOWED=NO

xcrun xcresulttool export attachments \
  --path "$AFTERLIGHT_TEST_BUILD/Review.xcresult" \
  --output-path "$AFTERLIGHT_TEST_BUILD/attachments"
```
