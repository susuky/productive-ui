import XCTest
import Foundation

final class ReviewerUITests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")

    func controller(_ route: String) throws -> [String: Any] {
        let data = try Data(contentsOf: URL(string: "http://127.0.0.1:8766" + route)!)
        let result = try JSONSerialization.jsonObject(with: data) as! [String: Any]
        if let error = result["error"] as? String {
            throw NSError(domain: "NativeReviewController", code: 1,
                          userInfo: [NSLocalizedDescriptionKey: error])
        }
        return result
    }

    func capture(_ name: String) {
        let screenshot = XCTAttachment(screenshot: app.screenshot())
        screenshot.name = name
        screenshot.lifetime = .keepAlways
        add(screenshot)
        let hierarchy = XCTAttachment(string: app.debugDescription)
        hierarchy.name = name + "-hierarchy"
        hierarchy.lifetime = .keepAlways
        add(hierarchy)
    }

    func testJourney() throws {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
        app.launch()
        capture("initial-screen")
        // Add the reviewer's own native gestures and complete original inputs here.
        // controller("/clipboard?key=<your-key>") prepares the system clipboard.
        // Use the app's native Paste action to insert the string.
        // controller("/original?key=<your-key>") reads a fixture without changing the clipboard.
        // controller("/snapshot?name=<your-name>") copies the current native data for readback.
    }
}
