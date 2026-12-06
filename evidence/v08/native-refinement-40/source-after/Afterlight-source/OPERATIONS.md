# Afterlight — native operational handoff

## Delivered files

Repository paths, resolved at the delivery revision:

- Simulator App ZIP: `evidence/v08/native-cold-22-refinement2/downloads/Afterlight-simulator.app.zip`
- Portable source ZIP: `evidence/v08/native-cold-22-refinement2/downloads/Afterlight-source.zip`
- Application and project build revision: `6381df470528043050962150be770a3fd299763a`
- Bundle identifier: `com.productiveui.afterlight`
- Xcode project and scheme: `project/Afterlight.xcodeproj` / `Afterlight`

The source ZIP extracts into `Afterlight-source/`. The Simulator ZIP extracts into `Afterlight.app/`. Place both archives in a working directory for the commands below.

## Native environment

Use an Apple Silicon Mac or an arm64 GitHub Actions `macos-26` runner with Xcode 26.6 (17F113) and iOS 26.5 Simulator. Device type: iPhone 16 Pro. Runtime identifier: `com.apple.CoreSimulator.SimRuntime.iOS-26-5`. The project deployment target is iOS 17.

## Create and install

```sh
AFTERLIGHT_FROZEN_ROOT="$(mktemp -d /tmp/afterlight-app.XXXXXX)"
ditto -x -k Afterlight-simulator.app.zip "$AFTERLIGHT_FROZEN_ROOT"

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

## Build the portable source

Extract the source archive and run from its `Afterlight-source/` directory:

```sh
AFTERLIGHT_BUILD_DIR="$(mktemp -d /tmp/afterlight-build.XXXXXX)"
export AFTERLIGHT_BUILD_DIR
bash project/build-simulator.sh
```

The app is written below the selected build directory at `Build/Products/Release-iphonesimulator/Afterlight.app`.

## Run reviewer-owned native tests against the delivered App

Use a separate copy of the portable project. Replace `tests/AfterlightUITests.swift` with the reviewer's own XCTest source, leaving application source unchanged. The example selector below uses class `ReviewerUITests` and method `testJourney`.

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

Close the task-owned Simulator after the review:

```sh
xcrun simctl shutdown "$AFTERLIGHT_SIMULATOR_ID"
```
