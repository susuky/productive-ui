import XCTest

final class NativeCold22ProbeTests: XCTestCase {
    func capture(_ name: String, _ app: XCUIApplication) {
        let s = XCTAttachment(screenshot: app.screenshot()); s.name = name; s.lifetime = .keepAlways; add(s)
        let t = XCTAttachment(string: app.debugDescription); t.name = name + "-hierarchy"; t.lifetime = .keepAlways; add(t)
    }
    func testProbeForm() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
        app.launch()
        XCTAssertTrue(app.buttons["add-visit"].waitForExistence(timeout: 15))
        app.buttons["add-visit"].tap()
        capture("10-new-exhibition-form", app)
        let first = app.textFields.firstMatch
        XCTAssertTrue(first.waitForExistence(timeout: 5))
        first.tap()
        capture("11-new-exhibition-keyboard", app)
        app.terminate()
    }
}
