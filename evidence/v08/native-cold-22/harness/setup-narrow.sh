#!/bin/bash
set -euo pipefail
ROOT="$PWD"
OUT="$ROOT/.artifacts/native-cold-22/runner-output"
mkdir -p "$OUT/environment"
exec > >(tee "$OUT/environment/setup.log") 2>&1
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/environment/start.txt"
uname -a
xcodebuild -version
xcrun simctl list runtimes
FROZEN="$ROOT/docs/studies/plain-brief-native/refinement-1"
ditto -x -k "$FROZEN/downloads/Afterlight-simulator.app.zip" "$OUT/frozen"
ditto -x -k "$FROZEN/downloads/Afterlight-source.zip" "$OUT/package"
SIM="$(xcrun simctl create NativeCold22NarrowFresh com.apple.CoreSimulator.SimDeviceType.iPhone-SE-3rd-generation com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
printf '%s\n' "$SIM" > "$OUT/simulator-id.txt"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$SIM"
xcrun simctl bootstatus "$SIM" -b
xcrun simctl ui "$SIM" appearance light
xcrun simctl ui "$SIM" content_size large
xcrun simctl install "$SIM" "$OUT/frozen/Afterlight.app"
