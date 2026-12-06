# Integrating the native product change

The complete portable before and after Xcode projects are retained under `evidence/v08/native-refinement-40/source-before/Afterlight-source` and `source-after/Afterlight-source`. The product edit is confined to `source/AfterlightApp.swift`.

## Precise patch

`product.patch` contains the complete product diff against the actual source package supplied at revision `6381df470528043050962150be770a3fd299763a`. Applying it to that package was checked with `git apply --check`. It adds date-based presentation order and simplifies editor metadata.

From the source package root:

```sh
git apply --check /absolute/path/to/evidence/v08/native-refinement-40/product.patch
git apply /absolute/path/to/evidence/v08/native-refinement-40/product.patch
```

The ready-to-build after package already includes the change. Its project is `project/Afterlight.xcodeproj`, scheme `Afterlight`.

```sh
xcodebuild build -project project/Afterlight.xcodeproj -scheme Afterlight -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=YES
```

Native delivery uses Xcode 26.6 and the iOS 26.5 Simulator runtime. The CI-produced Simulator app and complete source ZIP are retained with the successful after-run evidence.

## Product behavior

The home screen reads a computed visit order. Calendar days descend; visits on the same calendar day retain the persisted array order. Editing a visit date publishes the updated journal, and the computed order updates the hero and list together. No storage migration is added.

The editor uses one visible name per title/artist or title/place field. Explicit native accessibility names remain attached to the editable controls. Both fields remain multiline. The existing details action is available in the navigation toolbar and indicates its expanded state to accessibility. Keyboard focus continues to provide the full writing area.

The reading views, native note editor, artwork data structure and write/save implementation are identical to the actual before source. The complete authored text is preserved through the UI and native document comparisons.

## Evidence retention and ownership

The dedicated branch is `review/native-refinement-40`. The original review at `review/native-cold-38`, revision `f0bac20985dd36b1994e7db45f9a5cafca05e3ea`, remains unchanged.

The first source candidate, subsequent harness and prompt-color attempts, partial and failed CI output, successful native captures, complete documents, measurement script and precise patch are retained in this review's owned paths. The final report links the actual before and after native jobs. All commits and pushes for this review were made from its own worktree.
