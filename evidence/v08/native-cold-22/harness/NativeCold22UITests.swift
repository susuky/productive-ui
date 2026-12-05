import XCTest

final class NativeCold22InitialTests: XCTestCase {
    func test01FirstOpen() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
        app.launch()
        sleep(3)
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = "01-first-open-normal"
        shot.lifetime = .keepAlways
        add(shot)
        let tree = XCTAttachment(string: app.debugDescription)
        tree.name = "01-first-open-hierarchy"
        tree.lifetime = .keepAlways
        add(tree)
    }
}
