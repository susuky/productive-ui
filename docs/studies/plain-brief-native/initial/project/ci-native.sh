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
xcrun simctl help ui > "$OUT/simctl-ui-help.txt"
python3 "$BASE/project/select-simulator.py" "$OUT"
DEVICE=$(cat "$OUT/device-udid.txt")
xcrun simctl boot "$DEVICE" || true
xcrun simctl bootstatus "$DEVICE" -b
xcrun simctl status_bar "$DEVICE" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --batteryState charged --batteryLevel 100
xcrun simctl ui "$DEVICE" content_size large
set -o pipefail
xcodebuild test -project "$BASE/project/Afterlight.xcodeproj" -scheme Afterlight -configuration Debug -destination "platform=iOS Simulator,id=$DEVICE" -derivedDataPath "$RUNNER_TEMP/native20-build" -resultBundlePath "$OUT/native-tests.xcresult" -parallel-testing-enabled NO CODE_SIGNING_ALLOWED=NO 2>&1 | tee "$OUT/xcodebuild.log"
RESULT=${PIPESTATUS[0]}
printf '%s\n' "$RESULT" > "$OUT/xcodebuild-exit.txt"
xcrun xcresulttool export attachments --path "$OUT/native-tests.xcresult" --output-path "$OUT/attachments" > "$OUT/attachment-export.log" 2>&1 || true
xcrun xcresulttool get test-results summary --path "$OUT/native-tests.xcresult" > "$OUT/test-summary.json" 2>&1 || true
if [ -d "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" ]; then
 ditto -c -k --sequesterRsrc --keepParent "$RUNNER_TEMP/native20-build/Build/Products/Debug-iphonesimulator/Afterlight.app" "$OUT/Afterlight-simulator.app.zip"
fi
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/finished-utc.txt"
exit "$RESULT"
