#!/bin/bash
set -euo pipefail
ROOT="$PWD"
OUT="$ROOT/.artifacts/native-cold-22/runner-output"
mkdir -p "$OUT"
exec > >(tee "$OUT/runner.log") 2>&1
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/start.txt"
uname -a
xcodebuild -version
xcrun simctl list runtimes
FROZEN="$ROOT/docs/studies/plain-brief-native/refinement-1"
ditto -x -k "$FROZEN/downloads/Afterlight-simulator.app.zip" "$OUT/frozen"
ditto -x -k "$FROZEN/downloads/Afterlight-source.zip" "$OUT/package"
SOURCE="$OUT/package/Afterlight-source"
cp "$ROOT/evidence/v08/native-cold-22/harness/NativeCold22UITests.swift" "$SOURCE/tests/AfterlightUITests.swift"
SIM="$(xcrun simctl create NativeCold22 com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
printf '%s\n' "$SIM" > "$OUT/simulator-id.txt"
trap 'xcrun simctl shutdown "$SIM" || true' EXIT
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$SIM"
xcrun simctl bootstatus "$SIM" -b
xcrun simctl ui "$SIM" appearance light
xcrun simctl ui "$SIM" content_size large
xcrun simctl install "$SIM" "$OUT/frozen/Afterlight.app"
BUILD="$OUT/build"
xcodebuild build-for-testing -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO > "$OUT/build.log" 2>&1
PRODUCTS="$BUILD/Build/Products/Debug-iphonesimulator"
mv "$PRODUCTS/Afterlight.app" "$PRODUCTS/Afterlight.source-build.app"
ditto "$OUT/frozen/Afterlight.app" "$PRODUCTS/Afterlight.app"
set +e
xcodebuild test-without-building -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" -parallel-testing-enabled NO -only-testing:AfterlightUITests/NativeCold22InitialTests/test01FirstOpen -resultBundlePath "$OUT/Initial.xcresult" CODE_SIGNING_ALLOWED=NO > "$OUT/test.log" 2>&1
RESULT=$?
set -e
xcrun xcresulttool export attachments --path "$OUT/Initial.xcresult" --output-path "$OUT/attachments" || true
xcrun simctl get_app_container "$SIM" com.productiveui.afterlight data > "$OUT/container-path.txt" || true
# Source package and build products are operational intermediates; archives stay private.
rm -rf "$OUT/package" "$OUT/build" "$OUT/frozen"
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/end.txt"
exit "$RESULT"
