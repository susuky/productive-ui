#!/bin/bash
set -euo pipefail
STAGE="$1"
ROOT="$PWD"
BASE="$ROOT/.artifacts/native-cold-22/runner-output"
OUT="$BASE/$STAGE"
mkdir -p "$OUT"
exec > >(tee "$OUT/stage.log") 2>&1
SIM="$(cat "$BASE/simulator-id.txt")"
SOURCE="$BASE/package/Afterlight-source"
BUILD="$BASE/build"
case "$STAGE" in
  probe) TEST_FILE="NativeCold22ProbeTests.swift"; SELECTOR="AfterlightUITests/NativeCold22ProbeTests/testProbeForm" ;;
  full) TEST_FILE="NativeCold22FullTests.swift"; SELECTOR="AfterlightUITests/NativeCold22FullTests" ;;
  followup) TEST_FILE="NativeCold22FollowupTests.swift"; SELECTOR="AfterlightUITests/NativeCold22FollowupTests" ;;
  *) exit 2 ;;
esac
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/start.txt"
cp "$ROOT/evidence/v08/native-cold-22/harness/$TEST_FILE" "$SOURCE/tests/AfterlightUITests.swift"
xcodebuild build-for-testing -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO > "$OUT/build.log" 2>&1
PRODUCTS="$BUILD/Build/Products/Debug-iphonesimulator"
rm -rf "$PRODUCTS/Afterlight.source-build.app"
mv "$PRODUCTS/Afterlight.app" "$PRODUCTS/Afterlight.source-build.app"
ditto "$BASE/frozen/Afterlight.app" "$PRODUCTS/Afterlight.app"
HOST_PID=""
if [ "$STAGE" != "probe" ]; then
  export NC22_ROOT="$ROOT" NC22_OUT="$OUT" NC22_SIM="$SIM"
  python3 -u "$ROOT/evidence/v08/native-cold-22/harness/host.py" > "$OUT/host.log" 2>&1 &
  HOST_PID=$!
  printf '%s\n' "$HOST_PID" > "$OUT/host-pid.txt"
  sleep 1
  curl -fsS http://127.0.0.1:8766/health > "$OUT/host-health.json"
fi
set +e
xcodebuild test-without-building -project "$SOURCE/project/Afterlight.xcodeproj" -scheme Afterlight -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$BUILD" -parallel-testing-enabled NO "-only-testing:$SELECTOR" -test-timeouts-enabled YES -default-test-execution-time-allowance 360 -maximum-test-execution-time-allowance 600 -resultBundlePath "$OUT/Review.xcresult" CODE_SIGNING_ALLOWED=NO > "$OUT/test.log" 2>&1
RESULT=$?
set -e
printf '%s\n' "$RESULT" > "$OUT/test-exit-code.txt"
xcrun xcresulttool export attachments --path "$OUT/Review.xcresult" --output-path "$OUT/attachments" || true
if [ -n "$HOST_PID" ]; then
  curl --max-time 20 -fsS http://127.0.0.1:8766/offline/finish > "$OUT/cleanup-network.json" || true
  curl --max-time 20 -fsS "http://127.0.0.1:8766/snapshot?name=end-$STAGE" > "$OUT/cleanup-snapshot.json" || true
  kill "$HOST_PID" || true
fi
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/end.txt"
exit "$RESULT"
