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
                if element.buttons.firstMatch.exists { element.buttons.firstMatch.tap(); element.tap() }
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
final class NativeCold22FollowupTests: NativeCold22Base {
    func test00ResumeKnownNavigation() throws {
        record("release-extra-start", try host("/release-extra"))
        for _ in 0..<65 {
            let state = try host("/release-state")
            if state["status"] as? String == "done" { record("release-extra-done", state); break }
            if state["status"] as? String == "failed" { record("release-extra-failed", state); break }
            sleep(3)
        }
        _ = try host("/content-size?category=large")
        launch()
        capture("restored-work-before-navigation")
        goHome()
        capture("corrected-native-home")
        _ = try host("/snapshot?name=corrected-start")
    }

    func original(_ key: String) throws -> String { return try host("/clipboard?key=" + key)["value"] as! String }

    func test20LongSaveReopenAndWork() throws {
        reopenHome()
        let title = try newVisit("long")
        try saveVisit()
        app.terminate()
        _ = try host("/snapshot?name=long-saved-before-reopen")
        launch()
        try openVisit(title)
        capture("long-reopened")
        readToBottom("long-normal-complete", maxSwipes: 16)
        try addWork("long")
        app.terminate()
        _ = try host("/snapshot?name=long-work-saved")
        launch()
        try openVisit(title)
        readToBottom("long-with-work-normal", maxSwipes: 18)
    }

    func findSearchField() throws -> XCUIElement {
        if app.searchFields.firstMatch.exists { return app.searchFields.firstMatch }
        if let search = button(["search", "search-visits"], labels: ["搜尋"]) { search.tap() }
        if app.searchFields.firstMatch.exists { return app.searchFields.firstMatch }
        app.swipeDown()
        if app.searchFields.firstMatch.exists { return app.searchFields.firstMatch }
        return try field(["search", "search-field", "search-visits"], hints: ["search", "搜尋"])
    }

    func test30SearchOriginalFragments() throws {
        let shortTitle = try original("short.title")
        let longTitle = try original("long.title")
        for index in 0..<6 {
            reopenHome()
            let field = try findSearchField()
            let query = try paste("searches." + String(index), into: field, clear: true)
            sleep(1)
            capture("search-" + String(index))
            let shortFound = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", shortTitle)).firstMatch.exists || app.staticTexts[shortTitle].exists
            let longFound = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", longTitle)).firstMatch.exists || app.staticTexts[longTitle].exists
            record("search-result-" + String(index), ["query": query, "short_exhibition_found": shortFound, "long_exhibition_found": longFound, "button_labels": app.buttons.allElementsBoundByIndex.map { $0.label }, "static_text_labels": app.staticTexts.allElementsBoundByIndex.map { $0.label }])
            if index == 1 && longFound {
                try openVisit(longTitle)
                capture("search-opened-long-exhibition")
            }
        }
    }

    func test40ActualOfflineSaveTerminateReopen() throws {
        reopenHome()
        let start = try host("/offline/start")
        record("actual-offline-start", start)
        var restored = false
        defer { if !restored { _ = try? host("/offline/finish") } }
        let title = try newVisit("offline")
        try saveVisit()
        capture("offline-explicitly-saved")
        app.terminate()
        _ = try host("/snapshot?name=offline-saved-terminated")
        launch()
        try openVisit(title)
        capture("offline-reopened")
        readToBottom("offline-full-readback", maxSwipes: 8)
        _ = try host("/snapshot?name=offline-reopened-readback")
        record("actual-offline-finish", try host("/offline/finish"))
        restored = true
        try addWork("offline")
        app.terminate()
        _ = try host("/snapshot?name=offline-work-saved-after-restoration")
    }

    func currentVisitValues() throws -> [String: String] {
        let title = try field(["title-field", "visit-title", "exhibition-title"], hints: ["title", "展覽名稱", "展覽名"], fallback: 0)
        let venue = try field(["place-field", "visit-venue", "visit-place", "exhibition-venue"], hints: ["venue", "place", "場館", "地點"], fallback: 1)
        let body = try textView(["note-field", "visit-note", "visit-thought", "visit-reflection"])
        return ["title": (title.value as? String) ?? "", "venue": (venue.value as? String) ?? "", "body": (body.value as? String) ?? ""]
    }

    func test50InterruptionAndColdDraftResume() throws {
        reopenHome()
        let title = try newVisit("draft")
        let expected = ["title": title, "venue": try original("draft.venue"), "body": try original("draft.body")]
        capture("draft-before-interruption")
        XCUIDevice.shared.press(.home)
        sleep(2)
        app.activate()
        capture("draft-after-background-resume")
        let background = try currentVisitValues()
        record("draft-background-comparison", ["expected": expected, "actual": background, "exact": expected == background])
        app.terminate()
        _ = try host("/snapshot?name=unsaved-draft-after-termination")
        launch()
        capture("draft-cold-launch")
        if let resume = button(["resume-draft", "continue-draft"], labels: ["繼續草稿", "繼續編輯", "繼續記錄"]) { resume.tap() }
        else if !app.textFields.firstMatch.exists, let add = button(["add-visit"]) { add.tap() }
        capture("draft-cold-resume-form")
        let cold = try currentVisitValues()
        record("draft-cold-comparison", ["expected": expected, "actual": cold, "exact": expected == cold])
        if expected == cold {
            try saveVisit()
            app.terminate()
            _ = try host("/snapshot?name=draft-explicitly-saved-after-resume")
            launch()
            try openVisit(title)
            capture("draft-saved-reopened")
        }
    }

    func test60LargestTextLongReadingAndKeyboard() throws {
        _ = try host("/content-size?category=accessibility-extra-extra-extra-large")
        reopenHome()
        capture("largest-home")
        let title = try original("long.title")
        try openVisit(title)
        readToBottom("long-largest-complete", maxSwipes: 36)
        let workTitle = try original("long.work.title")
        let work = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", workTitle)).firstMatch
        if work.exists {
            work.tap()
            readToBottom("long-work-largest-complete", maxSwipes: 28)
        } else {
            record("largest-work-opening", ["work_button_found": false, "button_labels": app.buttons.allElementsBoundByIndex.map { $0.label }])
        }
        reopenHome()
        _ = try newVisit("long")
        capture("largest-complete-long-form-keyboard")
        let save = button(["save-record", "save-visit", "save-exhibition"], labels: ["儲存", "存下", "新增展覽"])
        record("largest-save-reachability", ["save_exists": save != nil, "save_hittable": save?.isHittable ?? false, "keyboard_exists": app.keyboards.firstMatch.exists])
        if let cancel = button(["close-editor", "cancel-visit"], labels: ["稍後", "取消"]) { cancel.tap() }
        app.terminate()
        _ = try host("/snapshot?name=largest-final")
        _ = try host("/content-size?category=large")
    }
}
