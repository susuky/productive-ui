# Afterlight — UI-only operational package

## Frozen delivery

| Item | Exact location |
| --- | --- |
| App build source revision | `6381df470528043050962150be770a3fd299763a` |
| Delivery asset revision | `7448ec272babd0c17f96f9b51a94189e369115f0` |
| Simulator app | [Afterlight-simulator.app.zip](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/downloads/Afterlight-simulator.app.zip) — 965,299 bytes |
| Portable Xcode project | [Afterlight-source.zip](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/downloads/Afterlight-source.zip) — 26,475 bytes |
| Native controller | [controller.py](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/ui-only/controller.py) |
| Native runner | [run-native.sh](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/ui-only/run-native.sh) |
| Reviewer test starter | [ReviewerUITests.swift](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/ui-only/ReviewerUITests.swift) |
| GitHub Actions template | [runner-template.yml](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/ui-only/runner-template.yml) |

Bundle identifier: `com.productiveui.afterlight`. Project: `project/Afterlight.xcodeproj`. Scheme: `Afterlight`.

The app stores its records on the device and has no account-creation step. A newly created Simulator provides fresh app data. Create your synthetic records through the native UI using your own original strings.

## Native environment

Use an Apple Silicon Mac or arm64 GitHub Actions `macos-26` runner, Xcode 26.6 (17F113), and iOS 26.5 Simulator. The runtime identifier is `com.apple.CoreSimulator.SimRuntime.iOS-26-5`. iPhone 16 Pro is available as `com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro`.

## Prepare your own journey

Put the two ZIP files and the four operational files in a task-owned directory. Keep `controller.py` and `run-native.sh` together.

Write your complete original strings to your own `inputs.json`. The controller accepts JSON objects and arrays and selects strings through dotted keys. Choose the keys and content yourself.

Copy the starter to your own `ReviewerUITests.swift` and write your native journey. It contains launch, controller access, screenshot and accessibility-tree capture helpers. It has no product-specific assertions or embedded records.

The runner extracts the portable project, replaces its bundled test source with your file, and builds a native test host. It then replaces that host's built App with the frozen delivered App before operating it. The included application source does not need to be opened for this setup.

## Run on a Mac

From the task-owned directory containing the downloads and operational files:

```sh
AFTERLIGHT_REVIEW_OUTPUT="$(mktemp -d /tmp/afterlight-review-output.XXXXXX)"
bash run-native.sh \
  Afterlight-simulator.app.zip Afterlight-source.zip \
  ReviewerUITests.swift inputs.json \
  "$AFTERLIGHT_REVIEW_OUTPUT"
```

Every invocation creates a new task-owned iPhone 16 Pro Simulator. The script enables the software keyboard, sets light appearance and normal `large` text, builds the test host, installs the frozen App, starts the loopback controller and waits for its readiness response. It selects only `AfterlightUITests/ReviewerUITests`.

To select another reviewer-owned class, set `AFTERLIGHT_REVIEW_TEST_SELECTOR`. To start at the largest accessibility text setting:

```sh
AFTERLIGHT_REVIEW_TEXT_SIZE=accessibility-extra-extra-extra-large \
  bash run-native.sh \
    Afterlight-simulator.app.zip Afterlight-source.zip \
    ReviewerUITests.swift inputs.json \
    "$AFTERLIGHT_REVIEW_OUTPUT"
```

Use a new output directory for each run so each original xcresult and recording has its own path.

## Native operation and capture

Use XCTest gestures on the actual application. The starter's `app` is an `XCUIApplication` for the delivered bundle. Inspect `app.debugDescription` or a captured accessibility tree to select the visible controls.

Common operations are `element.tap()`, `element.press(forDuration:)`, `element.typeText()`, `app.swipeUp()`, `app.terminate()` and `app.launch()`. Call `capture("your-step-name")` to retain a native screenshot and the complete accessible hierarchy.

The loopback controller listens at `http://127.0.0.1:8766`:

| Route | Operation |
| --- | --- |
| `/health` | Read readiness and UTC time |
| `/original?key=your.key` | Read the complete selected original string |
| `/clipboard?key=your.key` | Copy that complete string to the Simulator's system clipboard |
| `/snapshot?name=your-name` | Copy the current native data container to the output directory |

Use the native Paste menu after preparing the clipboard. The routes do not tap controls or save app records. Multiple `prefix` query parameters join selected strings with blank lines when needed for your input.

For a screenshot from a running task-owned Simulator:

```sh
xcrun simctl io "$AFTERLIGHT_SIMULATOR_ID" screenshot "$AFTERLIGHT_REVIEW_OUTPUT/view.png"
```

For direct readback of a running session's data container:

```sh
xcrun simctl get_app_container "$AFTERLIGHT_SIMULATOR_ID" \
  com.productiveui.afterlight data
```

The runner writes the actual Simulator ID to `simulator-id.txt`. It retains screenshots and hierarchies in `attachments/`, original XCTest output in `Review.xcresult` and `test.log`, and read-only data copies in `data-snapshots/`.

## Install and operate manually

Extract the app and create a fresh Simulator:

```sh
AFTERLIGHT_FROZEN_ROOT="$(mktemp -d /tmp/afterlight-app.XXXXXX)"
ditto -x -k Afterlight-simulator.app.zip "$AFTERLIGHT_FROZEN_ROOT"
AFTERLIGHT_SIMULATOR_ID="$(xcrun simctl create AfterlightManualReview \
  com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro \
  com.apple.CoreSimulator.SimRuntime.iOS-26-5)"
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$AFTERLIGHT_SIMULATOR_ID"
xcrun simctl bootstatus "$AFTERLIGHT_SIMULATOR_ID" -b
xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" appearance light
xcrun simctl ui "$AFTERLIGHT_SIMULATOR_ID" content_size large
xcrun simctl install "$AFTERLIGHT_SIMULATOR_ID" "$AFTERLIGHT_FROZEN_ROOT/Afterlight.app"
xcrun simctl launch "$AFTERLIGHT_SIMULATOR_ID" com.productiveui.afterlight \
  -AppleLanguages '(zh-Hant)' -AppleLocale zh_TW
```

To run the same controller for your own persistent native host, put your original JSON at the path shown below, then start it with these environment variables:

```sh
AFTERLIGHT_REVIEW_RUNTIME="$(mktemp -d /tmp/afterlight-review-runtime.XXXXXX)"
mkdir -p "$AFTERLIGHT_REVIEW_RUNTIME/docs/studies/plain-brief-native/refinement-2"
mkdir -p "$AFTERLIGHT_REVIEW_RUNTIME/output"
cp inputs.json "$AFTERLIGHT_REVIEW_RUNTIME/docs/studies/plain-brief-native/refinement-2/inputs.json"
NC22_ROOT="$AFTERLIGHT_REVIEW_RUNTIME" \
NC22_OUT="$AFTERLIGHT_REVIEW_RUNTIME/output" \
NC22_SIM="$AFTERLIGHT_SIMULATOR_ID" \
  python3 -u controller.py > "$AFTERLIGHT_REVIEW_RUNTIME/output/controller.log" 2>&1 &
AFTERLIGHT_CONTROLLER_PID=$!
curl --retry 15 --retry-connrefused --retry-delay 1 --max-time 2 \
  --retry-max-time 20 -fsS http://127.0.0.1:8766/health
```

The directory name used by this controller is a configuration path; its contents are your own fixture file. The controller's original native clipboard and loopback startup implementation is included unchanged.

## Run on GitHub Actions

Copy `runner-template.yml` into a narrowly named workflow in your review branch. Replace its branch and reviewer-file paths with your task-owned paths. Replace `DELIVERY_REVISION` with `7448ec272babd0c17f96f9b51a94189e369115f0`. Commit your own `ReviewerUITests.swift` and `inputs.json` before pushing that branch.

The template checks out the frozen delivery separately, runs your test source against its App, and uploads native outputs with `if: always()`. Keep the same GitHub run ID while observing execution. Logs identify the actual native test exit code in `test-exit-code.txt`; controller startup observations are in `host-events.jsonl` and `controller-health.json`.

## Close the runtime

The provided runner closes its controller and task-owned Simulator on exit. For a manually started session:

```sh
kill "$AFTERLIGHT_CONTROLLER_PID"
wait "$AFTERLIGHT_CONTROLLER_PID" || true
xcrun simctl shutdown "$AFTERLIGHT_SIMULATOR_ID"
```
