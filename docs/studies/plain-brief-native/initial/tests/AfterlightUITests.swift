import XCTest

@MainActor final class AfterlightUITests: XCTestCase {
    let app = XCUIApplication()
    var actions: [String] = []
    var auditIssues: [String] = []
    let visitTitle = "當河流記得城市的名字：光、紙與潮汐的漫長對話 / The River Remembers Our Unfinished City"
    let venue = "北岸當代藝術館・二樓長廊 / Northbank"
    let visitBody = "入場時雨剛停，鞋底還帶著一點濕氣。第一個展間把窗戶遮到只剩窄窄的一道光，紙上的摺痕因此像地圖上的河流。我原本只想記下作品名稱，後來卻在那裡站了很久：原來同一張紙可以同時讓人想到港口、皮膚，以及一封沒有寄出的信。\n\n最喜歡的安排，是兩件作品之間留出的空白。轉身時，遠處的水聲會先到，畫面才慢慢跟上。我試著沿著牆面走了兩次；第一次注意到顏色，第二次才看見每一層顏料的邊緣。那些不整齊的地方，反而讓作品留下了呼吸。\n\nThe room changed when I stopped trying to identify every material. A pale line became a shoreline; the sound behind the wall became a memory of waiting. I want to return in the late afternoon and see whether the paper holds a different kind of light.\n\n離開前記下這一句：讓眼睛慢一點，城市才會把沒有說完的故事交出來。"
    let workTitle = "給尚未抵達的人：第三扇窗與一百零八次呼吸 / A Window for Those Still on Their Way"
    let artist = "林以澄 / Yi-Cheng Lin"
    let workBody = "作品把三張不同厚度的紙懸在同一個框裡，沒有完全貼齊。走動時，紙影會先重疊，又在下一步分開。我想到候車月台上那些短暫同行的人：彼此沒有說話，卻一起等過某一段時間。\n\n第三扇窗的邊緣留著一道沒有修補的裂口。這個細節讓整件作品從漂亮的表面，變成可以停留的地方。館內的標籤說材料是紙、線與現場光線；我更願意把最後一項讀成觀看者留下的耐心。\n\nThis is the work I would choose to revisit. Its quietness is precise, not empty. The loose threads make every change of position visible, and the shadows keep a record that the paper itself cannot hold.\n\n今天的關鍵詞是潮汐記憶。我想把這段感受帶回工作桌，看看自己能否也替尚未成形的想法留一點空間。"
    let draftContinuation = "\n\n回程補記：不是所有裂縫都需要被補上。有些地方留白，才能讓下一次觀看真正進來。"
    let largeContinuation = "\n\n放大字體補記：走近之後，我看見紙纖維裡還藏著一層藍。"
    let correction = "北岸當代藝術館・三樓長廊 / Northbank"
    var baseArguments: [String] { ["--uitest", "-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"] }
    override func setUpWithError() throws {
        continueAfterFailure = false
    }
    override func tearDownWithError() throws {
        capture("end-" + name.components(separatedBy: " ").last!.replacingOccurrences(of: "]", with: ""))
        let log = XCTAttachment(string: actions.joined(separator: "\n"))
        log.name = "authored-actions"
        log.lifetime = .keepAlways
        add(log)
        let audits = XCTAttachment(string: actions.contains(where: { $0.hasPrefix("Native accessibility audit:") }) ? (auditIssues.isEmpty ? "No issues reported by the audits invoked in this test." : auditIssues.joined(separator: "\n\n")) : "No accessibility audit invoked in this test.")
        audits.name = "accessibility-audit-results"
        audits.lifetime = .keepAlways
        add(audits)
        app.terminate()
    }
    func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
        let tree = XCTAttachment(string: app.debugDescription)
        tree.name = name + "-accessibility-tree"
        tree.lifetime = .keepAlways
        add(tree)
    }
    func audit(_ state: String) throws {
        actions.append("Native accessibility audit: " + state)
        try app.performAccessibilityAudit(for: .all) { issue in
            self.auditIssues.append(state + " | " + String(issue.auditType.rawValue) + " | " + issue.compactDescription + "\n" + issue.detailedDescription + "\n" + (issue.element?.debugDescription ?? "No element supplied"))
            return true
        }
    }
    func launch(_ extra: [String] = []) {
        app.launchArguments = baseArguments + extra
        app.launch()
        actions.append("Launch " + extra.joined(separator: " "))
    }
    func field(_ id: String) -> XCUIElement {
        if app.textViews[id].exists { return app.textViews[id] }
        if app.textFields[id].exists { return app.textFields[id] }
        let target = app.descendants(matching: .any).matching(identifier: id).firstMatch
        XCTAssertTrue(target.waitForExistence(timeout: 5), id)
        return target
    }
    func enter(_ id: String, _ text: String) {
        let target = field(id)
        if id == "note-field", app.buttons["write-note"].exists {
            app.buttons["write-note"].tap()
            actions.append("Used native keyboard toolbar to move from metadata into the note")
        } else { target.tap() }
        target.typeText(text)
        expectValue(target, text)
        actions.append("Typed " + id + ": " + text)
    }
    func expectValue(_ target: XCUIElement, _ text: String) {
        let valueUpdated = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value == %@", text), object: target)
        let result = XCTWaiter.wait(for: [valueUpdated], timeout: 15)
        let actual = target.value as? String
        if result != .completed {
            let observation = XCTAttachment(string: "Expected:\n" + text + "\nActual native value:\n" + (actual ?? "<nil>"))
            observation.name = "native-value-at-timeout"
            observation.lifetime = .keepAlways
            add(observation)
        }
        XCTAssertEqual(actual, text)
        XCTAssertEqual(result, .completed,
                       "The native input value must match the complete authored text")
    }
    func expandMetadata() {
        let toggle = app.descendants(matching: .any).matching(identifier: "details-toggle").firstMatch
        XCTAssertTrue(toggle.waitForExistence(timeout: 5))
        toggle.tap()
        actions.append("Expanded the record metadata")
    }
    func replaceThroughSelection(_ id: String, _ text: String) {
        let target = field(id)
        target.tap()
        target.press(forDuration: 1.2)
        let selectAll = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@ OR label == %@", "全選", "Select All")).firstMatch
        XCTAssertTrue(selectAll.waitForExistence(timeout: 4), "Native Select All")
        selectAll.tap()
        capture("native-text-selection-" + id)
        target.typeText(text)
        expectValue(target, text)
        actions.append("Native Select All then typed " + id + ": " + text)
    }
    func save() {
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        app.buttons["save-record"].tap()
        XCTAssertTrue(app.textViews["note-field"].waitForNonExistence(timeout: 5))
        XCTAssertTrue(app.buttons["edit-record"].isHittable)
        actions.append("Save completed and returned to the selected record")
    }
    func goBack() {
        app.navigationBars.buttons.element(boundBy: 0).tap()
    }
    func scrollTo(_ element: XCUIElement) {
        for _ in 0..<12 {
            if element.exists && element.isHittable { return }
            app.swipeUp()
        }
        XCTAssertTrue(element.isHittable)
    }
    func assertTitle(_ title: String) {
        XCTAssertTrue(app.staticTexts["record-title"].waitForExistence(timeout: 5))
        XCTAssertEqual(app.staticTexts["record-title"].label, title)
    }
    func test00NativeSampleComposition() throws {
        launch(["--uitest-reset", "--sample-content"])
        XCTAssertTrue(app.buttons["visit-row-sample-light"].waitForExistence(timeout: 10))
        capture("normal-library")
        try audit("normal library")
        app.buttons["visit-row-sample-light"].tap()
        capture("normal-reading")
        app.buttons["edit-record"].tap()
        capture("normal-editor")
        try audit("normal editor")
        app.buttons["close-editor"].tap()
        XCTAssertEqual(app.staticTexts["record-title"].label, "光的另一面")
        XCTAssertTrue(auditIssues.isEmpty, auditIssues.joined(separator: "\n"))
    }
    func test10AuthoredOfflineJourney() throws {
        launch(["--uitest-reset"])
        XCTAssertTrue(app.buttons["add-visit"].waitForExistence(timeout: 10))
        capture("actual-first-launch")
        app.buttons["add-visit"].tap()
        enter("title-field", visitTitle)
        enter("place-field", venue)
        enter("note-field", visitBody)
        capture("authored-visit-keyboard")
        save()
        assertTitle(visitTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, visitBody)
        capture("authored-visit-saved")
        app.buttons["edit-record"].tap()
        expandMetadata()
        replaceThroughSelection("place-field", correction)
        save()
        XCTAssertEqual(app.staticTexts["record-place"].label, correction)
        app.buttons["add-work"].tap()
        enter("title-field", workTitle)
        enter("place-field", artist)
        enter("note-field", workBody)
        capture("authored-work-keyboard")
        save()
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody)
        app.buttons["edit-record"].tap()
        replaceThroughSelection("note-field", workBody + draftContinuation)
        if app.buttons["hide-keyboard"].exists { app.buttons["hide-keyboard"].tap() }
        capture("draft-before-termination")
        app.terminate()
        actions.append("Terminated with the unsaved draft still open")
        launch()
        assertTitle(workTitle)
        XCTAssertEqual(app.buttons["edit-record"].label, "繼續寫")
        app.buttons["edit-record"].tap()
        XCTAssertEqual(field("note-field").value as? String, workBody + draftContinuation)
        capture("draft-resumed-after-relaunch")
        let sheetBar = app.navigationBars["作品手記"]
        XCTAssertTrue(sheetBar.exists)
        sheetBar.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
            .press(forDuration: 0.2, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.88)))
        XCTAssertTrue(app.textViews["note-field"].waitForNonExistence(timeout: 5))
        XCTAssertTrue(app.buttons["edit-record"].isHittable)
        XCTAssertEqual(app.buttons["edit-record"].label, "繼續寫")
        actions.append("Dismissed the resumed native sheet with a downward drag; verified the editor no longer exists")
        capture("draft-after-swipe-dismissal")
        app.buttons["edit-record"].tap()
        XCTAssertEqual(field("note-field").value as? String, workBody + draftContinuation)
        save()
        app.terminate()
        launch()
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody + draftContinuation)
        capture("authored-work-after-relaunch")
        app.swipeUp()
        capture("authored-work-prose")
        try audit("authored work reading")
        goBack()
        assertTitle(visitTitle)
        goBack()
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        search.typeText("潮汐記憶")
        let result = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch
        XCTAssertTrue(result.waitForExistence(timeout: 5))
        capture("find-by-work-prose")
        try audit("active search results")
        result.tap()
        assertTitle(visitTitle)
        goBack()
        XCTAssertEqual(search.value as? String, "潮汐記憶")
        search.tap()
        search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 4) + "不存在的展覽")
        XCTAssertFalse(app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch.exists)
        capture("search-empty-results")
        search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 6))
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        else if app.buttons["Cancel"].exists { app.buttons["Cancel"].tap() }
        let visit = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch
        XCTAssertTrue(visit.waitForExistence(timeout: 5))
        visit.tap()
        let work = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "work-row-")).firstMatch
        scrollTo(work)
        work.tap()
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody + draftContinuation)
        actions.append("Full authored exhibition, corrected venue, linked work, draft and selected work survived relaunch and search")
        XCTAssertTrue(auditIssues.isEmpty, auditIssues.joined(separator: "\n"))
    }
    func test20ActualWriteFailureRetainsInput() throws {
        launch(["--uitest-failure-case", "--uitest-reset", "--uitest-write-failure"])
        app.buttons["add-visit"].tap()
        enter("title-field", "雨後仍然開著的展間")
        enter("note-field", "這段文字在實際檔案寫入失敗後，仍應留在原生編輯器裡。")
        app.buttons["save-record"].tap()
        XCTAssertTrue(app.buttons["save-record"].exists)
        XCTAssertEqual(field("note-field").value as? String, "這段文字在實際檔案寫入失敗後，仍應留在原生編輯器裡。")
        if app.buttons["hide-keyboard"].exists { app.buttons["hide-keyboard"].tap() }
        let retry = app.buttons["retry-save"]
        scrollTo(retry)
        capture("actual-write-error")
        try audit("actual write-error editor")
        retry.tap()
        XCTAssertTrue(app.staticTexts["save-error"].exists)
        XCTAssertTrue(app.buttons["close-editor"].isHittable)
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        actions.append("Data.write attempted an existing directory and failed; input remained; retry attempted the actual write again")
        XCTAssertTrue(auditIssues.isEmpty, auditIssues.joined(separator: "\n"))
    }
    func test30SystemDynamicType() throws {
        launch()
        assertTitle(workTitle)
        capture("large-selected-work")
        app.swipeUp()
        capture("large-reading-prose")
        try audit("large work reading")
        app.buttons["edit-record"].tap()
        capture("large-editor")
        XCTAssertEqual(field("note-field").value as? String, workBody + draftContinuation)
        expandMetadata()
        XCTAssertEqual(field("title-field").value as? String, workTitle)
        capture("large-expanded-metadata")
        let artistField = app.textFields["place-field"]
        scrollTo(artistField)
        XCTAssertEqual(field("place-field").value as? String, artist)
        capture("large-metadata-artist")
        try audit("large expanded work metadata")
        let details = app.descendants(matching: .any).matching(identifier: "details-toggle").firstMatch
        for _ in 0..<12 {
            if details.exists && details.isHittable { break }
            app.swipeDown()
        }
        XCTAssertTrue(details.isHittable)
        details.tap()
        let note = field("note-field")
        scrollTo(note)
        note.tap()
        replaceThroughSelection("note-field", workBody + draftContinuation + largeContinuation)
        capture("large-editor-keyboard")
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        XCTAssertTrue(app.buttons["close-editor"].isHittable)
        if app.buttons["hide-keyboard"].exists { app.buttons["hide-keyboard"].tap() }
        try audit("large active editor")
        save()
        assertTitle(workTitle)
        app.terminate()
        launch()
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody + draftContinuation + largeContinuation)
        actions.append("System accessibility-extra-extra-extra-large text; selected work, actual note correction, editor controls, keyboard, save and relaunch exercised")
        XCTAssertTrue(auditIssues.isEmpty, auditIssues.joined(separator: "\n"))
    }

    func test40FinalReadingAndKeyboard() throws {
        launch()
        let expected = workBody + draftContinuation + largeContinuation
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, expected)
        capture("final-reading-selected")
        app.swipeUp()
        capture("final-reading-prose")
        let prose = app.staticTexts["record-note"]
        for _ in 0..<12 {
            if prose.frame.maxY <= app.frame.maxY - 40 { break }
            app.swipeUp()
        }
        capture("final-reading-end")
        try audit("focused final reading")
        app.buttons["edit-record"].tap()
        XCTAssertEqual(field("note-field").value as? String, expected)
        replaceThroughSelection("note-field", expected)
        capture("final-editor-keyboard")
        let noteBottom = field("note-field").frame.maxY
        let toolbarTop = app.buttons["hide-keyboard"].frame.minY
        actions.append("Keyboard geometry: note bottom \(noteBottom), toolbar top \(toolbarTop)")
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        XCTAssertTrue(app.buttons["close-editor"].isHittable)
        save()
        XCTAssertEqual(app.staticTexts["record-note"].label, expected)
        actions.append("Reused the actual run06 journal; replaced the same existing note through native Select All; complete text retained")
        XCTAssertLessThanOrEqual(noteBottom, toolbarTop + 1, "The focused note must remain above the keyboard toolbar")
        XCTAssertTrue(auditIssues.isEmpty, auditIssues.joined(separator: "\n"))
    }
    func test41NativeSearchClearBoundary() throws {
        launch()
        assertTitle(workTitle)
        goBack()
        goBack()
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        let placeholder = search.placeholderValue ?? "搜尋手記"
        var observations: [[String: Any]] = []
        let points: [(String, CGFloat, CGFloat)] = [
            ("left", -21, 0), ("right", 21, 0),
            ("top", 0, -21), ("bottom", 0, 21)
        ]
        for (name, dx, dy) in points {
            search.tap()
            search.typeText("潮汐記憶")
            expectValue(search, "潮汐記憶")
            let clear = search.buttons.firstMatch
            XCTAssertTrue(clear.waitForExistence(timeout: 5))
            let frame = clear.frame
            let tapPoint = clear.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
                .withOffset(CGVector(dx: dx, dy: dy))
            tapPoint.tap()
            let empty = XCTNSPredicateExpectation(
                predicate: NSPredicate(format: "value == %@ OR value == %@", "", placeholder), object: search)
            let waited = XCTWaiter.wait(for: [empty], timeout: 5)
            let actual = search.value as? String ?? ""
            let cleared = actual.isEmpty || actual == placeholder
            observations.append([
                "point": name, "offsetX": Double(dx), "offsetY": Double(dy),
                "iconFrameX": Double(frame.minX), "iconFrameY": Double(frame.minY),
                "iconFrameWidth": Double(frame.width), "iconFrameHeight": Double(frame.height),
                "tapX": Double(frame.midX + dx), "tapY": Double(frame.midY + dy),
                "queryAfterTap": actual, "cleared": cleared,
                "waitCompleted": waited == .completed
            ])
            actions.append("Native search clear \(name) point at (\(frame.midX + dx), \(frame.midY + dy)); cleared=\(cleared); value=\(actual)")
            capture("search-clear-boundary-" + name)
            if !cleared {
                clear.tap()
                let centerClear = XCTNSPredicateExpectation(
                    predicate: NSPredicate(format: "value == %@ OR value == %@", "", placeholder), object: search)
                XCTAssertEqual(XCTWaiter.wait(for: [centerClear], timeout: 5), .completed)
                actions.append("Cleared the remaining query by tapping the native clear icon center")
            }
        }
        let data = try JSONSerialization.data(withJSONObject: observations, options: [.prettyPrinted, .sortedKeys])
        let attachment = XCTAttachment(data: data, uniformTypeIdentifier: "public.json")
        attachment.name = "native-search-clear-boundary-observations"
        attachment.lifetime = .keepAlways
        add(attachment)
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        else if app.buttons["Cancel"].exists { app.buttons["Cancel"].tap() }
        let visit = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch
        XCTAssertTrue(visit.waitForExistence(timeout: 5))
        visit.tap()
        let work = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "work-row-")).firstMatch
        scrollTo(work)
        work.tap()
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody + draftContinuation + largeContinuation)
        actions.append("Boundary measurements recorded as observed; original run06 native hit-area audit finding retained")
    }
    func test42FocusedNativeEditor() throws {
        let expected = workBody + draftContinuation + largeContinuation
        app.launchEnvironment["AFTERLIGHT_PROBE_UTF16_LENGTH"] = String(expected.utf16.count)
        launch(["--native-editor-probe"])
        assertTitle(workTitle)
        XCTAssertEqual(app.staticTexts["record-note"].label, expected)
        app.buttons["edit-record"].tap()
        XCTAssertEqual(field("note-field").value as? String, expected)
        replaceThroughSelection("note-field", expected)
        capture("final-editor-keyboard")
        let probe = app.descendants(matching: .any).matching(identifier: "native-editor-geometry-probe").firstMatch
        let settled = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value CONTAINS %@ AND value CONTAINS %@ AND value CONTAINS %@",
                                   "\"phase\":\"layout-settled\"", "\"event\":\"text-change\"",
                                   "\"utf16Count\":" + String(expected.utf16.count)), object: probe)
        let layoutResult = XCTWaiter.wait(for: [settled], timeout: 5)
        capture("final-editor-after-native-layout")
        let snapshotValue = probe.exists ? (probe.value as? String ?? "") : ""
        let geometry = XCTAttachment(string: snapshotValue)
        geometry.name = "native-editor-layout-settled-geometry"
        geometry.lifetime = .keepAlways
        add(geometry)
        actions.append("Observed native text-change layout through the separately identified diagnostic view: \(layoutResult.rawValue)")
        let noteBottom = field("note-field").frame.maxY
        let toolbarTop = app.buttons["hide-keyboard"].frame.minY
        actions.append("Keyboard geometry: note bottom \(noteBottom), toolbar top \(toolbarTop)")
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        XCTAssertTrue(app.buttons["close-editor"].isHittable)
        save()
        XCTAssertEqual(app.staticTexts["record-note"].label, expected)
        app.buttons["edit-record"].tap()
        expectValue(field("note-field"), expected)
        capture("final-editor-reopened")
        app.buttons["close-editor"].tap()
        XCTAssertTrue(app.textViews["note-field"].waitForNonExistence(timeout: 5))
        XCTAssertEqual(app.staticTexts["record-note"].label, expected)
        actions.append("Existing complete note replaced, saved, reopened and closed with all 485 characters retained")
        XCTAssertEqual(layoutResult, .completed, "Observe actual native layout completion")
        let snapshot = try XCTUnwrap(try JSONSerialization.jsonObject(with: Data(snapshotValue.utf8)) as? [String: Any])
        XCTAssertEqual(snapshot["firstResponder"] as? Bool, true)
        XCTAssertEqual(snapshot["selectionStartOffset"] as? Int, expected.utf16.count)
        XCTAssertEqual(snapshot["selectionEndOffset"] as? Int, expected.utf16.count)
        XCTAssertEqual(snapshot["caretWithinClippedViewport"] as? Bool, true)
        let caret = try XCTUnwrap(snapshot["caretWindow"] as? [String: Any])
        let caretY = try XCTUnwrap(caret["y"] as? Double)
        let caretHeight = try XCTUnwrap(caret["height"] as? Double)
        let caretBottom = caretY + caretHeight
        XCTAssertLessThanOrEqual(caretBottom, Double(toolbarTop) + 1, "The actual native caret must remain above the keyboard toolbar")
        XCTAssertLessThanOrEqual(noteBottom, toolbarTop + 1, "The focused note must remain above the keyboard toolbar")
    }

}
