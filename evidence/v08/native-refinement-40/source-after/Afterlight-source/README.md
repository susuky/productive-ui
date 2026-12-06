# Afterlight / 餘光 — native refinement 40

A native iPhone journal for exhibitions, artworks and personal reflections. Entries and drafts are stored in the app's Documents directory.

This package is the first refinement candidate based on application source revision 6381df470528043050962150be770a3fd299763a.

## Changes

- Home presents visits in descending calendar-date order. Same-day visits retain their stored order; changing a visit date updates its position immediately. Stored records and identities retain their existing representation.
- The metadata control uses the existing navigation toolbar. Title and artist/place inputs each have one visual name, with persistent native accessible labels and multiline content.
- Reading text remains the complete authored String. Paragraph spacing is re-examined against the frozen app and complete original native notes.

## Build

From this package directory:

    AFTERLIGHT_BUILD_DIR="$(mktemp -d /tmp/afterlight-build.XXXXXX)"
    export AFTERLIGHT_BUILD_DIR
    bash project/build-simulator.sh

The project builds an arm64 iPhone Simulator app. Bundle: com.productiveui.afterlight. Xcode project: project/Afterlight.xcodeproj. Scheme: Afterlight. iOS deployment target: 17.

## Native validation

The comparison workflow is .github/workflows/native-refinement-40.yml in susuky/productive-ui. Its companion test harness, original multilingual input values, sealed native fixtures and controller are in evidence/v08/native-refinement-40. It runs the frozen before app and this source on separate iPhone 16 Pro Simulators with iOS 26.5 / macos-26 / Xcode 26.6, captures raw screenshots and complete data snapshots, then closes its Simulators and controllers.

The portable app source, Xcode project, build scripts and storage/navigation model are included here. The delivered native CI source ZIP also includes the exact active XCTest source used for the run.
