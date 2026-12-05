#!/bin/bash
set -u
BASE="docs/studies/plain-brief-native/initial"
OUT="$RUNNER_TEMP/native20-evidence"
mkdir -p "$OUT"
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/started-utc.txt"
sw_vers > "$OUT/runner.txt"
uname -m >> "$OUT/runner.txt"
xcodebuild -version >> "$OUT/runner.txt"
xcodebuild -showsdks >> "$OUT/runner.txt"
printf 'ImageOS=%s\nImageVersion=%s\nGITHUB_RUN_ID=%s\nGITHUB_SHA=%s\n' "$ImageOS" "$ImageVersion" "$GITHUB_RUN_ID" "$GITHUB_SHA" >> "$OUT/runner.txt"
xcrun simctl list devices available --json > "$OUT/available-devices.json"
xcrun simctl list runtimes --json > "$OUT/runtimes.json"
xcrun simctl help ui > "$OUT/simctl-ui-help.txt" 2>&1
python3 "$BASE/project/select-simulator.py" "$OUT"
DEVICE=$(cat "$OUT/device-udid.txt")
xcrun simctl boot "$DEVICE" || true
xcrun simctl bootstatus "$DEVICE" -b
xcrun simctl status_bar "$DEVICE" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --batteryState charged --batteryLevel 100
xcrun simctl ui "$DEVICE" content_size large
xcrun simctl ui "$DEVICE" content_size > "$OUT/normal-system-text-size.txt"
set -o pipefail
xcodebuild build-for-testing -project "$BASE/project/Afterlight.xcodeproj" -scheme Afterlight -configuration Debug -destination "platform=iOS Simulator,id=$DEVICE,arch=arm64" -derivedDataPath "$RUNNER_TEMP/native20-build" -parallel-testing-enabled NO CODE_SIGNING_ALLOWED=NO 2>&1 | tee "$OUT/build-xcodebuild.log"
BUILD=$PIPESTATUS
printf '%s\n' "$BUILD" > "$OUT/build-exit.txt"
if [ "$BUILD" -ne 0 ]; then exit "$BUILD"; fi
xcrun simctl install "$DEVICE" "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" || exit $?
CONTAINER=$(xcrun simctl get_app_container "$DEVICE" com.productiveui.afterlight data)
mkdir -p "$CONTAINER/Documents"
cp "$BASE/tests/retained-run06-library.json" "$CONTAINER/Documents/afterlight-testing.json"
cp "$BASE/tests/retained-run06-library.json" "$OUT/input-library-run06.json"
printf '%s\n' 'Restored actual native data from run 47513746594, source 92500f44a15ec04e4386ced1f55ad928d7bffc03.' 'Full creation/draft/search evidence remains in run06. Reading and native clear-boundary evidence remains in run07. This run checks only the existing native editor replacement, keyboard and unchanged save.' > "$OUT/input-library-provenance.txt"
xcodebuild test-without-building -project "$BASE/project/Afterlight.xcodeproj" -scheme Afterlight -configuration Debug -destination "platform=iOS Simulator,id=$DEVICE,arch=arm64" -derivedDataPath "$RUNNER_TEMP/native20-build" -resultBundlePath "$OUT/normal-tests.xcresult" -parallel-testing-enabled NO -only-testing:AfterlightUITests/AfterlightUITests/test42FocusedNativeEditor CODE_SIGNING_ALLOWED=NO 2>&1 | tee "$OUT/normal-xcodebuild.log"
NORMAL=${PIPESTATUS[0]}
printf '%s\n' "$NORMAL" > "$OUT/normal-exit.txt"
xcrun xcresulttool export attachments --path "$OUT/normal-tests.xcresult" --output-path "$OUT/normal-attachments" > "$OUT/normal-attachment-export.log" 2>&1 || true
xcrun xcresulttool get test-results summary --path "$OUT/normal-tests.xcresult" > "$OUT/normal-test-summary.json" 2>&1 || true
xcrun simctl list devices booted --json > "$OUT/booted-after-normal.json"
xcrun simctl get_app_container "$DEVICE" com.productiveui.afterlight data > "$OUT/container-after-normal.txt" 2>&1 || true
CONTAINER=$(cat "$OUT/container-after-normal.txt")
if [ -f "$CONTAINER/Documents/afterlight-testing.json" ]; then cp "$CONTAINER/Documents/afterlight-testing.json" "$OUT/authored-library-normal.json"; fi
if [ -f "$CONTAINER/Documents/native-editor-geometry.json" ]; then cp "$CONTAINER/Documents/native-editor-geometry.json" "$OUT/normal-editor-geometry.json"; fi
LARGE=0
if [ "${1:-}" != "--normal-only" ] && [ -d "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" ]; then
 xcrun simctl ui "$DEVICE" content_size accessibility-extra-extra-extra-large
 xcrun simctl ui "$DEVICE" content_size > "$OUT/large-system-text-size.txt"
 xcodebuild test-without-building -project "$BASE/project/Afterlight.xcodeproj" -scheme Afterlight -configuration Debug -destination "platform=iOS Simulator,id=$DEVICE,arch=arm64" -derivedDataPath "$RUNNER_TEMP/native20-build" -resultBundlePath "$OUT/large-tests.xcresult" -parallel-testing-enabled NO -only-testing:AfterlightUITests/AfterlightUITests/test42FocusedNativeEditor CODE_SIGNING_ALLOWED=NO 2>&1 | tee "$OUT/large-xcodebuild.log"
 LARGE=${PIPESTATUS[0]}
 printf '%s\n' "$LARGE" > "$OUT/large-exit.txt"
 xcrun xcresulttool export attachments --path "$OUT/large-tests.xcresult" --output-path "$OUT/large-attachments" > "$OUT/large-attachment-export.log" 2>&1 || true
 xcrun xcresulttool get test-results summary --path "$OUT/large-tests.xcresult" > "$OUT/large-test-summary.json" 2>&1 || true
 ditto -c -k --sequesterRsrc --keepParent "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" "$OUT/Afterlight-simulator.app.zip"
 xcrun simctl list devices booted --json > "$OUT/booted-after-large.json"
 xcrun simctl get_app_container "$DEVICE" com.productiveui.afterlight data > "$OUT/container-after-large.txt" 2>&1 || true
 CONTAINER=$(cat "$OUT/container-after-large.txt")
 if [ -f "$CONTAINER/Documents/afterlight-testing.json" ]; then cp "$CONTAINER/Documents/afterlight-testing.json" "$OUT/authored-library-final.json"; fi
 if [ -f "$CONTAINER/Documents/native-editor-geometry.json" ]; then cp "$CONTAINER/Documents/native-editor-geometry.json" "$OUT/large-editor-geometry.json"; fi
else
 cp "$OUT/authored-library-normal.json" "$OUT/authored-library-final.json"
 ditto -c -k --sequesterRsrc --keepParent "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" "$OUT/Afterlight-simulator.app.zip"
 printf '%s\n' 'Normal-only diagnostic query replay; AX5 product evidence remains in run12.' >> "$OUT/input-library-provenance.txt"
fi
python3 "$BASE/tests/assert-library.py" "$OUT/authored-library-final.json" "$BASE/tests/authored-input.json" > "$OUT/data-fidelity.json" 2>&1
DATA=$?
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/finished-utc.txt"
if [ "$NORMAL" -ne 0 ]; then exit "$NORMAL"; fi
if [ "$LARGE" -ne 0 ]; then exit "$LARGE"; fi
exit "$DATA"
