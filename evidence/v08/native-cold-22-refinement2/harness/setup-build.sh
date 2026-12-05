#!/bin/bash
set -euo pipefail
ROOT="$PWD"
BASE="$ROOT/.artifacts/native-cold-22-refinement2/runner-output"
SOURCE="$BASE/package/Afterlight-source"
BUILD="$BASE/build"
mkdir -p "$BASE/environment" "$BASE/refinement2" "$BASE/downloads"
exec > >(tee "$BASE/environment/setup.log") 2>&1
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$BASE/environment/start.txt"
uname -a
xcodebuild -version
xcrun simctl list runtimes
ditto "$ROOT/evidence/v08/native-cold-22-refinement2/source/Afterlight-source" "$SOURCE"
ditto -x -k "$ROOT/docs/studies/plain-brief-native/refinement-1/downloads/Afterlight-simulator.app.zip" "$BASE/frozen"
SIM="$(xcrun simctl create NativeCold22Refinement2 com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
printf '%s\n' "$SIM" > "$BASE/simulator-id.txt"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$SIM"
xcrun simctl bootstatus "$SIM" -b
xcrun simctl ui "$SIM" appearance light
xcrun simctl ui "$SIM" content_size large
xcodebuild build-for-testing -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO > "$BASE/environment/build.log" 2>&1
ditto "$BUILD/Build/Products/Debug-iphonesimulator/Afterlight.app" "$BASE/refinement2/Afterlight.app"
ditto -c -k --sequesterRsrc --keepParent "$BASE/refinement2/Afterlight.app" "$BASE/downloads/Afterlight-simulator.app.zip"
ditto -c -k --sequesterRsrc --keepParent "$SOURCE" "$BASE/downloads/Afterlight-source.zip"
/usr/libexec/PlistBuddy -c "Print :CFBundleIdentifier" "$BASE/refinement2/Afterlight.app/Info.plist"
file "$BASE/refinement2/Afterlight.app/Afterlight"
