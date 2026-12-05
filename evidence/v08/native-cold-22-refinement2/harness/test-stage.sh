#!/bin/bash
set -euo pipefail
STAGE="$1"
ROOT="$PWD"
BASE="$ROOT/.artifacts/native-cold-22-refinement2/runner-output"
OUT="$BASE/$STAGE"
SOURCE="$BASE/package/Afterlight-source"
BUILD="$BASE/build"
PRODUCTS="$BUILD/Build/Products/Debug-iphonesimulator"
SIM="$(cat "$BASE/simulator-id.txt")"
mkdir -p "$OUT"
exec > >(tee "$OUT/stage.log") 2>&1
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/start.txt"
case "$STAGE" in
  before)
    rm -rf "$PRODUCTS/Afterlight.app"
    ditto "$BASE/frozen/Afterlight.app" "$PRODUCTS/Afterlight.app"
    xcrun simctl install "$SIM" "$PRODUCTS/Afterlight.app"
    SELECTORS=("-only-testing:AfterlightUITests/NativeCold22Refinement2BeforeTests")
    ;;
  after)
    rm -rf "$PRODUCTS/Afterlight.app"
    ditto "$BASE/refinement2/Afterlight.app" "$PRODUCTS/Afterlight.app"
    xcrun simctl install "$SIM" "$PRODUCTS/Afterlight.app"
    SELECTORS=("-only-testing:AfterlightUITests/NativeCold22Refinement2AfterTests/test10DirectWorkResultsAndBackContext" "-only-testing:AfterlightUITests/NativeCold22Refinement2AfterTests/test20QuickWorksEditSaveAndColdReopen")
    ;;
  after-largest)
    xcrun simctl ui "$SIM" content_size accessibility-extra-extra-extra-large
    SELECTORS=("-only-testing:AfterlightUITests/NativeCold22Refinement2AfterTests/test30LargestExistingWorksShortcut")
    ;;
  *) exit 2 ;;
esac
export NC22_ROOT="$ROOT" NC22_OUT="$OUT" NC22_SIM="$SIM"
python3 -u "$ROOT/evidence/v08/native-cold-22-refinement2/harness/host.py" > "$OUT/host.log" 2>&1 &
HOST_PID=$!
printf '%s\n' "$HOST_PID" > "$OUT/host-pid.txt"
stop_host() {
  kill "$HOST_PID" 2>/dev/null || true
  wait "$HOST_PID" 2>/dev/null || true
  rm -f "$OUT/host-pid.txt"
}
trap stop_host EXIT
curl --retry 15 --retry-connrefused --retry-delay 1 --max-time 2 --retry-max-time 20 -fsS http://127.0.0.1:8766/health > "$OUT/host-health.json"
set +e
xcodebuild test-without-building -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" -parallel-testing-enabled NO "${SELECTORS[@]}" -test-timeouts-enabled YES -default-test-execution-time-allowance 360 -maximum-test-execution-time-allowance 600 -resultBundlePath "$OUT/Review.xcresult" CODE_SIGNING_ALLOWED=NO > "$OUT/test.log" 2>&1
RESULT=$?
set -e
printf '%s\n' "$RESULT" > "$OUT/test-exit-code.txt"
xcrun xcresulttool export attachments --path "$OUT/Review.xcresult" --output-path "$OUT/attachments" || true
curl --max-time 20 -fsS "http://127.0.0.1:8766/snapshot?name=end-$STAGE" > "$OUT/end-snapshot.json" || true
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/end.txt"
exit "$RESULT"
