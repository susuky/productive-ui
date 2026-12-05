import XCTest

@MainActor final class AfterlightUITests: XCTestCase {
    func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
    func testCompositions() throws {
        let app = XCUIApplication()
        app.launchArguments = ["--folio"]
        app.launch()
        XCTAssertTrue(app.buttons["visit-1"].waitForExistence(timeout: 10))
        capture("alternative-A-folio")
        app.buttons["visit-1"].tap()
        capture("alternative-A-reading")
        app.terminate()
        app.launchArguments = ["--ledger"]
        app.launch()
        XCTAssertTrue(app.buttons["visit-1"].waitForExistence(timeout: 10))
        capture("alternative-B-ledger")
        app.buttons["visit-1"].tap()
        capture("alternative-B-reading")
    }
}
