#!/bin/bash
set -euo pipefail
APP_ZIP="$1"
SOURCE_ZIP="$2"
TEST_SOURCE="$3"
ORIGINALS="$4"
OUT="$5"
KIT="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
RUNTIME="$(mktemp -d /tmp/afterlight-native-review.XXXXXX)"
SOURCE="$RUNTIME/package/Afterlight-source"
BUILD="$RUNTIME/build"
SIM=""
HOST_PID=""
cleanup() {
  set +e
  if [[ -n "$HOST_PID" ]]; then
    curl --max-time 10 -fsS "http://127.0.0.1:8766/network?mode=online" >> "$OUT/network-cleanup.json" 2>/dev/null || true
    kill "$HOST_PID" 2>/dev/null
    wait "$HOST_PID" 2>/dev/null
  fi
  if [[ -n "$SIM" ]]; then
    xcrun simctl shutdown "$SIM" >> "$OUT/cleanup.log" 2>&1
    printf 'task-owned simulator shutdown exit %s\n' "$?" >> "$OUT/cleanup.log"
  fi
  date -u +"%Y-%m-%dT%H:%M:%SZ" >> "$OUT/cleanup.log"
}
trap cleanup EXIT
uname -a > "$OUT/environment.log"
xcodebuild -version >> "$OUT/environment.log"
xcrun simctl list runtimes >> "$OUT/environment.log"
ditto -x -k "$APP_ZIP" "$RUNTIME/frozen"
ditto -x -k "$SOURCE_ZIP" "$RUNTIME/package"
cp "$TEST_SOURCE" "$SOURCE/tests/AfterlightUITests.swift"
mkdir -p "$RUNTIME/docs/studies/plain-brief-native/refinement-2"
cp "$ORIGINALS" "$RUNTIME/docs/studies/plain-brief-native/refinement-2/inputs.json"
cp "$ORIGINALS" "$OUT/inputs.json"
SIM="$(xcrun simctl create AfterlightIndependentReview com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
printf '%s\n' "$SIM" > "$OUT/simulator-id.txt"
/usr/bin/python3 -V > "$OUT/controller-runtime.log" 2>&1
export NC22_ROOT="$RUNTIME" NC22_OUT="$OUT" NC22_SIM="$SIM"
/usr/bin/python3 -u "$KIT/controller.py" > "$OUT/controller.log" 2>&1 &
HOST_PID=$!
curl --retry 120 --retry-connrefused --retry-delay 1 --max-time 2 --retry-max-time 120 -fsS http://127.0.0.1:8766/health > "$OUT/controller-health.json"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$SIM"
xcrun simctl bootstatus "$SIM" -b > "$OUT/boot.log" 2>&1
xcrun simctl ui "$SIM" appearance light
xcrun simctl ui "$SIM" content_size "${AFTERLIGHT_REVIEW_TEXT_SIZE:-large}"
xcodebuild build-for-testing -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=YES > "$OUT/build.log" 2>&1
PRODUCTS="$BUILD/Build/Products/Debug-iphonesimulator"
mv "$PRODUCTS/Afterlight.app" "$PRODUCTS/Afterlight.source-build.app"
ditto "$RUNTIME/frozen/Afterlight.app" "$PRODUCTS/Afterlight.app"
xcrun simctl install "$SIM" "$PRODUCTS/Afterlight.app"
set +e
xcodebuild test-without-building -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" -parallel-testing-enabled NO "-only-testing:${AFTERLIGHT_REVIEW_TEST_SELECTOR:-AfterlightUITests/ReviewerUITests}" -test-timeouts-enabled YES -default-test-execution-time-allowance 900 -maximum-test-execution-time-allowance 1200 -resultBundlePath "$OUT/Review.xcresult" CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=YES > "$OUT/test.log" 2>&1
RESULT=$?
tail -n 100 "$OUT/test.log"
set -e
printf '%s\n' "$RESULT" > "$OUT/test-exit-code.txt"
xcrun xcresulttool export attachments --path "$OUT/Review.xcresult" --output-path "$OUT/attachments" > "$OUT/attachment-export.log" 2>&1 || true
curl --max-time 20 -fsS "http://127.0.0.1:8766/snapshot?name=end-review" > "$OUT/end-snapshot.json" || true
exit "$RESULT"
