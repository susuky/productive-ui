import XCTest
import Foundation

enum NativeCold22Error: Error { case missing(String); case mismatch(String); case host(String) }

class NativeCold22Base: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")

    func launch() {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
        app.launch()
    }

    func host(_ route: String) throws -> [String: Any] {
        let data = try Data(contentsOf: URL(string: "http://127.0.0.1:8766" + route)!)
        guard let result = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw NativeCold22Error.host(route) }
        if let error = result["error"] as? String { throw NativeCold22Error.host(error) }
        return result
    }

    func record(_ name: String, _ object: [String: Any]) {
        let data = try! JSONSerialization.data(withJSONObject: object, options: [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes])
        let a = XCTAttachment(string: String(data: data, encoding: .utf8)!)
        a.name = name; a.lifetime = .keepAlways; add(a)
    }

    func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot()); shot.name = name; shot.lifetime = .keepAlways; add(shot)
        let tree = XCTAttachment(string: app.debugDescription); tree.name = name + "-hierarchy"; tree.lifetime = .keepAlways; add(tree)
    }

    func button(_ identifiers: [String], labels: [String] = []) -> XCUIElement? {
        for id in identifiers { let e = app.buttons[id]; if e.exists { return e } }
        for label in labels { let e = app.buttons[label]; if e.exists { return e } }
        return nil
    }

    func field(_ identifiers: [String], hints: [String] = [], fallback: Int? = nil) throws -> XCUIElement {
        for id in identifiers { let e = app.textFields[id]; if e.exists { return e } }
        for e in app.textFields.allElementsBoundByIndex {
            let description = (e.identifier + " " + e.label).lowercased()
            if hints.contains(where: { description.contains($0.lowercased()) }) { return e }
        }
        if let index = fallback, app.textFields.count > index { return app.textFields.element(boundBy: index) }
        capture("missing-text-field")
        throw NativeCold22Error.missing("Text field: " + identifiers.joined(separator: ","))
    }

    func textView(_ identifiers: [String] = []) throws -> XCUIElement {
        for id in identifiers { let e = app.textViews[id]; if e.exists { return e } }
        if app.textViews.firstMatch.exists { return app.textViews.firstMatch }
        capture("missing-text-view")
        throw NativeCold22Error.missing("Body text view")
    }

    func paste(_ key: String, into element: XCUIElement, prefixKeys: [String] = [], clear: Bool = false) throws -> String {
        var route = "/clipboard?key=" + key
        for prefix in prefixKeys { route += "&prefix=" + prefix }
        let original = try host(route)["value"] as! String
        element.tap()

        if clear {
            let prior = (element.value as? String) ?? ""
            if !prior.isEmpty {
                if element.elementType == .textView {
                    XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 8))
                    sleep(1)
                    capture("before-native-clear-" + key)
                    // The complete current note fits in this normal-text editing viewport.
                    // Tap the blank trailing area to put the caret after its final character.
                    element.coordinate(withNormalizedOffset: CGVector(dx: 0.95, dy: 0.90)).tap()
                    element.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: prior.count + 2))
                    let empty = NSPredicate { _, _ in (element.value as? String) == "" }
                    let cleared = XCTWaiter.wait(for: [XCTNSPredicateExpectation(predicate: empty, object: element)], timeout: 5)
                    record("native-clear-" + key, ["before": prior, "actual_after_clear": (element.value as? String) ?? "", "empty": cleared == .completed])
                    guard cleared == .completed else {
                        capture("native-clear-incomplete-" + key)
                        throw NativeCold22Error.mismatch("Native clear before paste: " + key)
                    }
                }
                else if element.buttons.firstMatch.exists { element.buttons.firstMatch.tap(); element.tap() }
                else if let action = button(["clear-search", "clear-query"], labels: ["清除搜尋", "清除搜尋文字", "清除文字", "Clear text"]) { action.tap(); element.tap() }
                else {
                    element.press(forDuration: 1.1)
                    var selected = false
                    for label in ["全選", "Select All", "選取全部"] {
                        if app.menuItems[label].exists { app.menuItems[label].tap(); selected = true; break }
                        if app.buttons[label].exists { app.buttons[label].tap(); selected = true; break }
                    }
                    if selected { element.typeText(XCUIKeyboardKey.delete.rawValue) }
                    else { element.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: prior.count + 2)) }
                }
            }
        }
        element.press(forDuration: 1.1)
        var pasteControl: XCUIElement?
        for label in ["貼上", "Paste"] {
            for query in [app.menuItems, app.buttons] {
                let candidate = query[label]
                if candidate.waitForExistence(timeout: 1) { pasteControl = candidate; break }
            }
            if pasteControl != nil { break }
        }
        guard let action = pasteControl else {
            capture("paste-menu-missing-" + key)
            throw NativeCold22Error.missing("Native Paste action for " + key)
        }
        action.tap()
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        for label in ["允許貼上", "Allow Paste"] {
            if app.buttons[label].exists { app.buttons[label].tap() }
            else if springboard.buttons[label].exists { springboard.buttons[label].tap() }
        }
        let match = NSPredicate { _, _ in (element.value as? String) == original }
        let result = XCTWaiter.wait(for: [XCTNSPredicateExpectation(predicate: match, object: element)], timeout: 5)
        record("input-" + key, ["key": key, "prefix_keys": prefixKeys, "expected": original, "actual": (element.value as? String) ?? "", "element_identifier": element.identifier, "element_label": element.label, "exact": result == .completed])
        guard result == .completed else {
            capture("input-mismatch-" + key)
            throw NativeCold22Error.mismatch("Full native paste: " + key)
        }
        return original
    }

    func saveVisit() throws {
        guard let save = button(["save-record", "save-visit", "save-exhibition"], labels: ["儲存", "存下", "新增展覽"]) else {
            capture("missing-save-visit"); throw NativeCold22Error.missing("Save exhibition")
        }
        save.tap()
        sleep(1)
    }

    func newVisit(_ key: String) throws -> String {
        guard let add = button(["add-visit"], labels: ["記下第一場展覽", "新增展覽"]) else {
            capture("missing-add-visit"); throw NativeCold22Error.missing("Add exhibition")
        }
        add.tap()
        capture(key + "-new-form")
        let title = try field(["title-field", "visit-title", "exhibition-title"], hints: ["title", "展覽名稱", "展覽名"], fallback: 0)
        let venue = try field(["place-field", "visit-venue", "visit-place", "exhibition-venue"], hints: ["venue", "place", "場館", "地點"], fallback: 1)
        let titleValue = try paste(key + ".title", into: title)
        _ = try paste(key + ".venue", into: venue)
        _ = try paste(key + ".body", into: textView(["note-field", "visit-note", "visit-thought", "visit-reflection"]))
        capture(key + "-complete-input-software-keyboard")
        return titleValue
    }


    func clearSearchAtHome() {
        let candidates = [app.searchFields.firstMatch, app.textFields["search-field"], app.textFields["search"], app.textFields["search-visits"]]
        guard let field = candidates.first(where: { $0.exists }) else { return }
        let labels = ["清除搜尋", "清除搜尋文字", "清除文字", "Clear text"]
        if let action = button(["clear-search", "clear-query"], labels: labels) { action.tap() }
        else if field.buttons.firstMatch.exists { field.buttons.firstMatch.tap() }
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
    }

    func goHome() {
        if let close = button(["close-editor"], labels: ["稍後"]) { close.tap() }
        for _ in 0..<5 {
            let back = app.buttons["BackButton"]
            if !back.exists { break }
            back.tap()
        }
        clearSearchAtHome()
    }

    func reopenHome() { app.terminate(); launch(); goHome() }

    func openVisit(_ title: String) throws {
        if app.staticTexts["record-title"].exists && app.staticTexts["record-title"].label == title && app.navigationBars["展覽"].exists { return }
        for _ in 0..<5 {
            let back = app.buttons["BackButton"]
            if !back.exists { break }
            back.tap()
            if app.staticTexts["record-title"].exists && app.staticTexts["record-title"].label == title && app.navigationBars["展覽"].exists { return }
        }
        clearSearchAtHome()
        let row = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", title)).firstMatch
        if row.exists { row.tap(); return }
        let text = app.staticTexts[title]
        if text.exists { text.tap(); return }
        capture("missing-visit-" + title)
        throw NativeCold22Error.missing("Saved exhibition: " + title)
    }

    func addWork(_ key: String) throws {
        guard let add = button(["add-work", "add-artwork"], labels: ["新增作品", "記下作品", "加入作品"]) else {
            capture(key + "-missing-add-work"); throw NativeCold22Error.missing("Add linked work")
        }
        add.tap()
        capture(key + "-work-form")
        let title = try field(["title-field", "work-title", "artwork-title"], hints: ["title", "作品名稱"], fallback: 0)
        _ = try paste(key + ".work.title", into: title)
        var notePrefixes: [String] = []
        let artist = app.textFields.allElementsBoundByIndex.first { ($0.identifier + " " + $0.label + " " + ($0.placeholderValue ?? "")).lowercased().contains("artist") || ($0.identifier + " " + $0.label + " " + ($0.placeholderValue ?? "")).contains("藝術家") || ($0.identifier + " " + $0.label + " " + ($0.placeholderValue ?? "")).contains("作者") }
        if let artistField = artist { _ = try paste(key + ".work.artist", into: artistField) }
        else { notePrefixes.append(key + ".work.artist") }
        let medium = app.textFields.allElementsBoundByIndex.first { ($0.identifier + " " + $0.label + " " + ($0.placeholderValue ?? "")).lowercased().contains("medium") || ($0.identifier + " " + $0.label + " " + ($0.placeholderValue ?? "")).contains("媒材") }
        if let mediumField = medium { _ = try paste(key + ".work.medium", into: mediumField) }
        else { notePrefixes.append(key + ".work.medium") }
        _ = try paste(key + ".work.body", into: textView(["note-field", "work-note", "work-reflection"]), prefixKeys: notePrefixes)
        capture(key + "-work-complete-input-keyboard")
        guard let save = button(["save-record", "save-work", "save-artwork"], labels: ["儲存", "存下", "新增作品"]) else {
            capture(key + "-missing-save-work"); throw NativeCold22Error.missing("Save work")
        }
        save.tap()
        sleep(1)
        capture(key + "-work-saved")
    }

    func readToBottom(_ name: String, maxSwipes: Int = 24) {
        var previous = ""
        var unchanged = 0
        for index in 0...maxSwipes {
            capture(name + "-read-" + String(format: "%02d", index))
            let description = app.debugDescription
            // Compare accessible geometry after each actual scroll to find the end.
            let geometry = app.staticTexts.allElementsBoundByIndex.map { $0.label + ":" + String(describing: $0.frame) }.joined(separator: "\n")
            if geometry == previous { unchanged += 1 } else { unchanged = 0 }
            if unchanged >= 2 { record(name + "-reading-end", ["swipes": index, "reason": "Accessible text geometry stopped moving after native scroll", "hierarchy": description]); break }
            previous = geometry
            app.swipeUp()
        }
    }
}


class NativeCold22Refinement2Base: NativeCold22Base {
    func original(_ key: String, prefixes: [String] = []) throws -> String {
        var route = "/original?key=" + key
        for prefix in prefixes { route += "&prefix=" + prefix }
        return try host(route)["value"] as! String
    }

    func atHome() {
        for _ in 0..<5 {
            let back = app.buttons["BackButton"]
            if !back.exists { break }
            back.tap()
        }
    }

    func search(_ key: String, name: String) throws -> String {
        atHome()
        let field = app.searchFields.firstMatch
        if !field.exists { app.swipeDown() }
        XCTAssertTrue(field.waitForExistence(timeout: 4))
        let value = try paste(key, into: field, clear: true)
        capture(name)
        return value
    }

    func result(containing title: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label CONTAINS %@", title)).firstMatch
    }

    func destination(_ name: String, query: String) {
        capture(name)
        record(name + "-destination", [
            "query": query,
            "navigation_bars": app.navigationBars.allElementsBoundByIndex.map { $0.identifier },
            "record_title": app.staticTexts["record-title"].label,
            "record_place": app.staticTexts["record-place"].exists ? app.staticTexts["record-place"].label : "",
            "record_note": app.staticTexts["record-note"].exists ? app.staticTexts["record-note"].label : "",
            "edit_exists": app.buttons["edit-record"].exists,
            "edit_hittable": app.buttons["edit-record"].isHittable
        ])
    }

    func assertWork(_ key: String) throws {
        let title = try original(key + ".work.title")
        let artist = try original(key + ".work.artist")
        let body = try original(key + ".work.body", prefixes: [key + ".work.medium"])
        XCTAssertTrue(app.navigationBars["作品"].exists)
        XCTAssertEqual(app.staticTexts["record-title"].label, title)
        XCTAssertEqual(app.staticTexts["record-place"].label, artist)
        XCTAssertEqual(app.staticTexts["record-note"].label, body)
        XCTAssertTrue(app.buttons["edit-record"].isHittable)
    }
}

final class NativeCold22Refinement2BeforeTests: NativeCold22Refinement2Base {
    func test01CreateWholeOriginalExhibitionAndTwoWorks() throws {
        launch()
        _ = try newVisit("visit")
        try saveVisit()
        try addWork("visit")
        try assertWork("visit")
        app.buttons["BackButton"].tap()
        try addWork("second")
        try assertWork("second")
        capture("before-two-works-created")
        app.terminate()
        _ = try host("/snapshot?name=before-created")
        launch()
        try assertWork("second")
        capture("before-created-cold-reopen")
    }

    func test02ObserveOriginalSearchDestinationsAndWorkDepth() throws {
        launch()
        let parent = try original("visit.title")
        let second = try original("second.work.title")
        for index in 0..<3 {
            let query = try search("queries." + String(index), name: "before-search-" + String(index))
            let match = result(containing: parent)
            XCTAssertTrue(match.exists)
            match.tap()
            destination("before-opened-" + String(index), query: query)
            XCTAssertTrue(app.navigationBars["展覽"].exists)
            XCTAssertEqual(app.staticTexts["record-title"].label, parent)
            XCTAssertFalse(app.buttons["show-works"].exists)
            if index == 0 {
                capture("before-long-exhibition-top")
                readToBottom("before-existing-works-through-reflection", maxSwipes: 12)
                let work = result(containing: second)
                XCTAssertTrue(work.exists)
                work.tap()
                try assertWork("second")
                capture("before-manual-work-open")
            }
        }
        app.terminate()
        _ = try host("/snapshot?name=before-upgrade")
    }
}

final class NativeCold22Refinement2AfterTests: NativeCold22Refinement2Base {
    func test10DirectWorkResultsAndBackContext() throws {
        launch()
        let parent = try original("visit.title")
        for index in 0..<3 {
            let key = index == 1 ? "visit" : "second"
            let title = try original(key + ".work.title")
            let query = try search("queries." + String(index), name: "after-search-" + String(index))
            if index == 0 {
                let results = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "search-work-"))
                XCTAssertEqual(results.count, 2)
            }
            let match = result(containing: title)
            XCTAssertTrue(match.exists)
            for _ in 0..<3 {
                if match.isHittable { break }
                app.swipeUp()
            }
            capture("after-target-visible-" + String(index))
            match.tap()
            destination("after-direct-opened-" + String(index), query: query)
            try assertWork(key)
            _ = try host("/snapshot?name=after-direct-" + String(index))
            app.buttons["BackButton"].tap()
            XCTAssertTrue(app.navigationBars["展覽"].exists)
            XCTAssertEqual(app.staticTexts["record-title"].label, parent)
            capture("after-back-parent-" + String(index))
            app.buttons["BackButton"].tap()
            let field = app.searchFields.firstMatch
            XCTAssertTrue(field.exists)
            XCTAssertEqual(field.value as? String, query)
            record("after-returned-query-" + String(index), ["expected": query, "actual": (field.value as? String) ?? "", "exact": (field.value as? String) == query])
            capture("after-back-search-" + String(index))
        }
    }

    func test20QuickWorksEditSaveAndColdReopen() throws {
        launch()
        let title = try original("second.work.title")
        _ = try search("queries.2", name: "after-edit-search")
        result(containing: title).tap()
        try assertWork("second")
        app.buttons["BackButton"].tap()
        capture("after-long-exhibition-top")
        let quick = app.buttons["show-works"]
        XCTAssertTrue(quick.isHittable)
        quick.tap()
        sleep(1)
        capture("after-existing-works-one-tap")
        let work = result(containing: title)
        XCTAssertTrue(work.isHittable)
        work.tap()
        try assertWork("second")
        app.buttons["edit-record"].tap()
        if let hide = button(["hide-keyboard"], labels: ["收起鍵盤"]) { hide.tap() }
        if !app.textFields["title-field"].exists { app.buttons["details-toggle"].tap() }
        sleep(1)
        capture("after-work-edit-metadata")
        _ = try paste("edited.work.title", into: field(["title-field"]), clear: true)
        _ = try paste("edited.work.artist", into: field(["place-field"]), clear: true)
        if let write = button(["write-note"], labels: ["寫心得"]) { write.tap() }
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 8))
        sleep(1)
        _ = try paste("edited.work.body", into: textView(["note-field"]), prefixKeys: ["edited.work.medium"], clear: true)
        capture("after-work-edit-whole-input")
        try saveVisit()
        try assertWork("edited")
        app.terminate()
        _ = try host("/snapshot?name=after-edited-saved")
        launch()
        try assertWork("edited")
        capture("after-edited-cold-reopen")
        readToBottom("after-edited-complete-work", maxSwipes: 8)
        _ = try host("/snapshot?name=after-edited-cold-reopen")
        app.buttons["BackButton"].tap()
        let parent = try original("visit.title")
        XCTAssertEqual(app.staticTexts["record-title"].label, parent)
        app.buttons["show-works"].tap()
        let firstTitle = try original("visit.work.title")
        result(containing: firstTitle).tap()
        try assertWork("visit")
        capture("after-other-work-unchanged")
        _ = try host("/snapshot?name=after-other-work-readback")
    }

    func test30LargestExistingWorksShortcut() throws {
        launch()
        if app.navigationBars["作品"].exists { app.buttons["BackButton"].tap() }
        XCTAssertTrue(app.navigationBars["展覽"].exists)
        capture("after-largest-exhibition-top")
        let quick = app.buttons["show-works"]
        XCTAssertTrue(quick.isHittable)
        record("after-largest-shortcut-frame", ["frame": String(describing: quick.frame), "hittable": quick.isHittable])
        quick.tap()
        sleep(1)
        capture("after-largest-existing-works-one-tap")
        let first = try original("visit.work.title")
        let work = result(containing: first)
        XCTAssertTrue(work.isHittable)
        work.tap()
        try assertWork("visit")
        readToBottom("after-largest-complete-work", maxSwipes: 12)
        _ = try host("/snapshot?name=after-largest-work-readback")
    }
}
