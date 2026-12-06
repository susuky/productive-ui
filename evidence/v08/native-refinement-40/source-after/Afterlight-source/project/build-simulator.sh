#!/bin/bash
set -euo pipefail
PROJECT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
BUILD_DIR="${AFTERLIGHT_BUILD_DIR:-/tmp/afterlight-refinement-1-build}"
xcodebuild build -project "$PROJECT_DIR/Afterlight.xcodeproj" -scheme Afterlight -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath "$BUILD_DIR" ARCHS=arm64 ONLY_ACTIVE_ARCH=NO CODE_SIGNING_ALLOWED=NO
echo "$BUILD_DIR/Build/Products/Release-iphonesimulator/Afterlight.app"
