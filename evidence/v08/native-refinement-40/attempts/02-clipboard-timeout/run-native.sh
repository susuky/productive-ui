#!/bin/bash
set -euo pipefail
VARIANT="$1"
APP_ZIP="$2"
SOURCE_PACKAGE="$3"
OUT="$4"
KIT="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
RUNTIME="$(mktemp -d /tmp/afterlight-native-refinement40.XXXXXX)"
SOURCE="$RUNTIME/Afterlight-source"
BUILD="$RUNTIME/build"
SIM=""
HOST_PID=""
SIMULATOR_APP_PID=""
cleanup() {
  set +e
  if [[ -n "$HOST_PID" ]]; then
    curl --max-time 10 -fsS "http://127.0.0.1:8766/network?mode=online" >> "$OUT/network-cleanup.json" 2>/dev/null || true
    kill "$HOST_PID" 2>/dev/null
    wait "$HOST_PID" 2>/dev/null
    printf 'task-owned controller stopped\n' >> "$OUT/cleanup.log"
  fi
  if [[ -n "$SIM" ]]; then
    xcrun simctl shutdown "$SIM" >> "$OUT/cleanup.log" 2>&1
    printf 'task-owned simulator shutdown exit %s\n' "$?" >> "$OUT/cleanup.log"
  fi
  if [[ -n "$SIMULATOR_APP_PID" ]]; then
    kill "$SIMULATOR_APP_PID" 2>/dev/null
    wait "$SIMULATOR_APP_PID" 2>/dev/null
    printf 'task-owned Simulator UI process stopped\n' >> "$OUT/cleanup.log"
  fi
  date -u +"%Y-%m-%dT%H:%M:%SZ" >> "$OUT/cleanup.log"
}
trap cleanup EXIT
uname -a > "$OUT/environment.log"
xcodebuild -version >> "$OUT/environment.log"
xcrun simctl list runtimes >> "$OUT/environment.log"
ditto "$SOURCE_PACKAGE" "$SOURCE"
cp "$KIT/NativeRefinementUITests.swift" "$SOURCE/tests/AfterlightUITests.swift"
cp "$KIT/inputs.json" "$OUT/inputs.json"
cp "$KIT/original-final.json" "$OUT/original-final.json"
cp "$KIT/original-draft.json" "$OUT/original-draft.json"
SIM="$(xcrun simctl create "AfterlightRefinement40-$VARIANT" com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
printf '%s\n' "$SIM" > "$OUT/simulator-id.txt"
printf '%s\n' "$VARIANT" > "$OUT/variant.txt"
/usr/bin/python3 -V > "$OUT/controller-runtime.log" 2>&1
export NR40_ROOT="$RUNTIME" NR40_OUT="$OUT" NR40_SIM="$SIM" NR40_KIT="$KIT" NR40_VARIANT="$VARIANT"
/usr/bin/python3 -u "$KIT/controller.py" > "$OUT/controller.log" 2>&1 &
HOST_PID=$!
curl --retry 120 --retry-connrefused --retry-delay 1 --max-time 2 --retry-max-time 120 -fsS http://127.0.0.1:8766/health > "$OUT/controller-health.json"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$SIM"
xcrun simctl bootstatus "$SIM" -b > "$OUT/boot.log" 2>&1
SIMULATOR_APP="$(xcode-select -p)/Applications/Simulator.app/Contents/MacOS/Simulator"
"$SIMULATOR_APP" -CurrentDeviceUDID "$SIM" > "$OUT/simulator-ui.log" 2>&1 &
SIMULATOR_APP_PID=$!
printf '%s\n' "$SIMULATOR_APP_PID" > "$OUT/simulator-ui-pid.txt"
xcrun simctl ui "$SIM" appearance light
xcrun simctl ui "$SIM" content_size large
xcodebuild build-for-testing -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=YES > "$OUT/build.log" 2>&1
PRODUCTS="$BUILD/Build/Products/Debug-iphonesimulator"
if [[ "$VARIANT" == "before" ]]; then
  ditto -x -k "$APP_ZIP" "$RUNTIME/frozen"
  mv "$PRODUCTS/Afterlight.app" "$PRODUCTS/Afterlight.source-build.app"
  ditto "$RUNTIME/frozen/Afterlight.app" "$PRODUCTS/Afterlight.app"
else
  mkdir -p "$OUT/deliverables"
  ditto -c -k --keepParent "$PRODUCTS/Afterlight.app" "$OUT/deliverables/Afterlight-simulator.app.zip"
  ditto -c -k --keepParent "$SOURCE" "$OUT/deliverables/Afterlight-source.zip"
fi
xcrun simctl install "$SIM" "$PRODUCTS/Afterlight.app"
set +e
xcodebuild test-without-building -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" -parallel-testing-enabled NO -only-testing:AfterlightUITests/NativeRefinementUITests/testJourney -test-timeouts-enabled YES -default-test-execution-time-allowance 1500 -maximum-test-execution-time-allowance 1800 -resultBundlePath "$OUT/Review.xcresult" CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=YES > "$OUT/test.log" 2>&1
RESULT=$?
tail -n 100 "$OUT/test.log"
set -e
printf '%s\n' "$RESULT" > "$OUT/test-exit-code.txt"
xcrun xcresulttool export attachments --path "$OUT/Review.xcresult" --output-path "$OUT/attachments" > "$OUT/attachment-export.log" 2>&1 || true
curl --max-time 20 -fsS "http://127.0.0.1:8766/snapshot?name=end-review" > "$OUT/end-snapshot.json" || true
exit "$RESULT"
