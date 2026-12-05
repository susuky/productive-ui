import XCTest

final class Cold21UITests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
    override func setUpWithError() throws {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
    }
    func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
        let tree = XCTAttachment(string: app.debugDescription)
        tree.name = name + "-accessibility"
        tree.lifetime = .keepAlways
        add(tree)
        print("COLD21_SNAPSHOT \(name)\n\(app.debugDescription)")
    }
    func test00FreshDiscovery() throws {
        app.launch()
        capture("00-fresh-empty")
        XCTAssertTrue(app.buttons["記下第一場展覽"].waitForExistence(timeout: 10))
        app.buttons["記下第一場展覽"].tap()
        capture("01-new-exhibition-form")
    }
}
