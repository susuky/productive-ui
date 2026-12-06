# Afterlight — native refinement 40 operations

## Package and environment

- Bundle identifier: com.productiveui.afterlight
- Xcode project: project/Afterlight.xcodeproj
- Shared scheme: Afterlight
- iOS deployment target: 17
- Native comparison environment: Apple Silicon, macos-26, Xcode 26.6, iPhone 16 Pro Simulator, iOS 26.5

The CI artifact contains deliverables/Afterlight-simulator.app.zip and deliverables/Afterlight-source.zip. The source archive extracts into Afterlight-source. The app archive extracts into Afterlight.app.

## Build from source

From the Afterlight-source directory:

    AFTERLIGHT_BUILD_DIR="$(mktemp -d /tmp/afterlight-build.XXXXXX)"
    export AFTERLIGHT_BUILD_DIR
    bash project/build-simulator.sh

The arm64 Release Simulator app is written to $AFTERLIGHT_BUILD_DIR/Build/Products/Release-iphonesimulator/Afterlight.app.

## Install and open the native app

Extract the Simulator app archive. Create a dedicated device and install the app:

    AFTERLIGHT_SIMULATOR_ID="$(xcrun simctl create AfterlightRefinement40 \
      com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro \
      com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
    defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
    xcrun simctl boot "$AFTERLIGHT_SIMULATOR_ID"
    xcrun simctl bootstatus "$AFTERLIGHT_SIMULATOR_ID" -b
    xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" appearance light
    xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" content_size large
    xcrun simctl install "$AFTERLIGHT_SIMULATOR_ID" Afterlight.app
    xcrun simctl launch "$AFTERLIGHT_SIMULATOR_ID" com.productiveui.afterlight \
      -AppleLanguages '(zh-Hant)' -AppleLocale zh_TW

Largest accessibility text:

    xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" content_size accessibility-extra-extra-extra-large

Close the task-owned device when done:

    xcrun simctl shutdown "$AFTERLIGHT_SIMULATOR_ID"

## Complete native comparison

The repository contains the original harness, complete original input values, unedited sealed native fixtures and each comparison attempt under evidence/v08/native-refinement-40. The dedicated workflow is .github/workflows/native-refinement-40.yml.

Run the companion run-native.sh with variant before or after, the frozen before app ZIP path, the appropriate source package directory, and an output directory. It creates its own Simulator, builds the native XCTest host, records screenshots/hierarchies/geometry and complete native data, and closes its own device and controllers.

The before variant substitutes the frozen app delivery from revision 7448ec272babd0c17f96f9b51a94189e369115f0 into the built test host. The after variant uses this source package. Complete original values, UUIDs and snapshots accompany the report in docs/reviews/v08/native-refinement-40.

The source ZIP exported by CI includes the exact active XCTest used by that run. The companion controller and fixtures are retained in the repository's evidence directory.
