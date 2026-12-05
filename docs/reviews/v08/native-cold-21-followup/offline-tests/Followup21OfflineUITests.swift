import XCTest
import Foundation

final class Followup21OfflineUITests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
    let title = "離線雨記21"
    let body = "OFFLINE21。斷線時記下的雨，重新開啟後仍在。"
    func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name; shot.lifetime = .keepAlways; add(shot)
        let tree = XCTAttachment(string: app.debugDescription)
        tree.name = name + "-accessibility"; tree.lifetime = .keepAlways; add(tree)
        print("COLD21_OFFLINE_SNAPSHOT \(name) \(Date())\n\(app.debugDescription)")
    }
    func hostControl(_ action: String) {
        let ready = expectation(description: "host control " + action)
        let request = URLRequest(url: URL(string: "http://localhost:49731/" + action)!, timeoutInterval: 15)
        URLSession.shared.dataTask(with: request) { _, response, error in
            print("COLD21_OFFLINE_CONTROL \(action) \(Date()) error=\(String(describing: error))")
            XCTAssertNil(error)
            XCTAssertEqual((response as? HTTPURLResponse)?.statusCode, 200)
            ready.fulfill()
        }.resume()
        wait(for: [ready], timeout: 20)
    }
    func probeExternalNetwork(_ name: String, unavailable: Bool) {
        let expectation = expectation(description: name)
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = unavailable ? 3 : 15
        config.timeoutIntervalForResource = unavailable ? 3 : 15
        let session = URLSession(configuration: config)
        var request = URLRequest(url: URL(string:"https://www.apple.com/")!)
        request.httpMethod = "HEAD"
        print("COLD21_OFFLINE_REQUEST method=HEAD unavailable=\(unavailable) timeout=\(config.timeoutIntervalForRequest)")
        let task = session.dataTask(with: request) { _, response, error in
            print("COLD21_OFFLINE_PROBE \(name) \(Date()) response=\(String(describing: response)) error=\(String(describing: error))")
            if unavailable {
                XCTAssertNotNil(error, "The actual external connection must fail during this offline action")
            } else {
                XCTAssertNil(error, "The same external endpoint must be reachable before the offline window")
                XCTAssertTrue((200...399).contains((response as? HTTPURLResponse)?.statusCode ?? 0))
            }
            expectation.fulfill()
        }
        task.resume()
        wait(for: [expectation], timeout: unavailable ? 5 : 20)
        session.invalidateAndCancel()
    }
    func testShortOfflineSaveReopen() throws {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages","(zh-Hant)","-AppleLocale","zh_TW"]
        probeExternalNetwork("online-baseline", unavailable: false)
        app.launch()
        capture("offline-00-empty")
        app.buttons["add-visit"].tap()
        capture("offline-00-form")
        let field = app.textFields["title-field"]
        XCTAssertTrue(field.waitForExistence(timeout: 8))
        field.tap(); field.typeText(title)
        app.buttons["write-note"].tap()
        let note = app.textViews["note-field"]
        XCTAssertTrue(note.waitForExistence(timeout: 8))
        hostControl("begin")
        probeExternalNetwork("before-write", unavailable: true)
        note.typeText(body)
        XCTAssertEqual(note.value as? String, body)
        capture("offline-01-entered")
        app.buttons["save-record"].tap()
        app.terminate(); app.launch()
        capture("offline-02-after-relaunch")
        let entry = app.staticTexts[title].firstMatch
        XCTAssertTrue(entry.waitForExistence(timeout: 8), "Saved original title must be present after relaunch")
        if !app.staticTexts["record-note"].exists { entry.tap() }
        capture("offline-03-reopened")
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS %@", body)).firstMatch.exists)
        probeExternalNetwork("after-reopen", unavailable: true)
        hostControl("end")
    }
}
