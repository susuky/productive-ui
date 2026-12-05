import XCTest

final class Followup21UITests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
    let title = "雨隙裡的青銅：從港口回聲到未寄出的信—台北／臺南／東京，2026 冬日觀展手記"
    let body = "雨隙青銅21。走進展廳時，外面的雨還沒停；鞋底帶進來一點水，落在灰色地板上，像一封信被拆開前留下的停頓。我第一眼注意到的不是作品，而是窗邊那道緩慢移動的光。青銅表面的綠不是單一顏色：靠近裂縫的地方深得像海，凸起的邊緣又近乎金黃。這讓我想起阿嬤家門把上被許多手摸亮的位置。\n\n第二個房間播放港口錄音。我在同一張長椅坐了十二分鐘，試著區分引擎聲、風聲與鳥聲。有一段聽起來像人說話，仔細聽卻只是繩索碰撞欄杆。作品把「離開」放得很慢，讓人有時間決定：自己究竟在等誰。展籤的年份寫著 1987–2026，我想到那些從未留下照片的日常，也許才是這件作品最沉的部分。\n\n我想記下今天最喜歡的一句話：「時間並不修復物件，只改變我們靠近它的方式。」這不是作者的原文，是我站在那裡時冒出的句子。下次回來，要確認是否還會這樣想。也想帶媽媽來看，她也許會指出我完全沒注意到的細節，例如金屬盒底下那塊摺起來的紙，或窗簾與地板之間故意留出的空隙。\n\nEnglish note: The installation is quiet without becoming empty. Distance changes what the surface means. Up close, the bronze is a record of touch; from the doorway, it becomes a small dark horizon. I do not want to confuse the sentence I invented with the artist's wall text. Quote candidate: “A room can keep a tide after the water has gone.” Revisit the original caption before sharing.\n\n日本語メモ：雨の音が作品の一部に聞こえた。展示室を出てからも、あの小さな光だけが残っている。「余白」は何もない場所ではなく、次に見るものを待つ時間なのかもしれない。作品名と作者名は別々に覚えておきたい。臺灣／台湾／Taiwan：同じ場所の異なる書き方も、この旅の記憶になる。\n\n細節清單：\n一、左下角有三個不規則的鉚釘，中央那個略微偏斜。\n二、白色牆面其實帶暖灰，燈光映在手機螢幕上時才看得出差別。\n三、走道轉角的文字太高，我必須退後兩步；這種觀看姿勢本身也改變了閱讀。\n四、展場允許拍照，但我今天選擇只畫一個粗略輪廓。📓🌧️🟢\n\n關於「容易找回」：我可能只記得那天下雨、那件東西是青銅色，或和媽媽聊過港口。所以我把雨、港、信、媽媽都寫進這段。半年後搜尋時，我未必記得正式的展覽名稱。希望這些普通詞彙能把我帶回這個房間，而不必先猜中策展人的分類。辨識符不是作品的一部分，只為這次獨立試用留下記號。\n\n跨語言排版試讀：café／naïve／São Paulo；Επιστροφή；الذاكرة والبحر；한밤의 미술관。數字 1,234.56 與 2026/12/05，半形括號 (detail) 和全形括號（細節），長破折號——以及「引號裡『再一層』的聲音」。如果這一段在窄螢幕上換行，字距與行距應該讓我持續閱讀，而不是不斷縮放。\n\n今天的遺憾是最後一個房間看得太急。閉館音樂響起時，我才發現地面有一條很細的水平線，從入口一路延伸到出口。它像是邀請人走慢一點，也像提醒人：看展不是把清單打勾。我想在下一次安排更多空白時間，讓原本不理解的作品有機會靠近自己。\n\n回家路上，我在捷運裡重新打開這篇。訊號斷斷續續，卻不應打斷記錄。若這段能在重開後完整留下，我就可以放心把下一場展覽的片段也放在這裡。這不是替作品下結論，只是保存一個人與作品相遇時，尚未整理好的語言。\n\n最後再記三件小事：外套袖口仍帶一點潮氣；售票員用藍筆圈出返回入口的路；我離開時回頭看了一次，那片青銅比進來時更亮。END21・最後一段仍可讀"
    let marker = "雨隙青銅21"
    let ending = "END21・最後一段仍可讀"
    let workTitle = "未寄出的信｜Unsent Letter No. 21"
    let workBody = "作品碼21Z。雨聲和青銅的反光在這一刻相遇。The work remembers a hand, not a monument. 日本語：小さな光を覚えておく。"


    let normalSuffix = "\n續寫21N・回到同一個插入點。"
    let largeSuffix = "\n續寫21AX・大字級仍在末尾。"
    let relaunchSuffix = " 再開後接著寫。"
    var note: XCUIElement { app.textViews["note-field"] }

    override func setUpWithError() throws {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW", "--native-editor-probe"]
        app.launchEnvironment["AFTERLIGHT_PROBE_UTF16_LENGTH"] = String(body.utf16.count)
    }
    func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name; shot.lifetime = .keepAlways; add(shot)
        let hierarchy = app.debugDescription
        let tree = XCTAttachment(string: hierarchy)
        tree.name = name + "-accessibility"; tree.lifetime = .keepAlways; add(tree)
        print("FOLLOWUP21_SNAPSHOT \(name)\n\(hierarchy)")
    }
    func enter(_ element: XCUIElement, _ value: String) {
        XCTAssertTrue(element.waitForExistence(timeout: 10))
        element.tap()
        element.typeText(value)
    }
    func hideKeyboard() {
        let hide = app.buttons["hide-keyboard"]
        XCTAssertTrue(hide.waitForExistence(timeout: 10), "The native keyboard must have a reachable dismiss action")
        hide.tap()
    }
    func openVisit() {
        if app.navigationBars["展覽"].exists { return }
        let row = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 10), "The original saved exhibition must be reachable")
        row.tap()
    }
    func home() {
        if app.buttons["close-editor"].exists { app.buttons["close-editor"].tap() }
        var steps = 0
        while !app.navigationBars["餘光"].exists && steps < 3 {
            app.navigationBars.buttons.element(boundBy: 0).tap()
            steps += 1
        }
        XCTAssertTrue(app.navigationBars["餘光"].exists)
    }
    func checkHorizontalBounds(_ element: XCUIElement, _ label: String) {
        XCTAssertTrue(element.exists, label)
        XCTAssertGreaterThanOrEqual(element.frame.minX, app.frame.minX - 1, label)
        XCTAssertLessThanOrEqual(element.frame.maxX, app.frame.maxX + 1, label)
        print("FOLLOWUP21_BOUNDS \(label) \(element.frame) SCREEN \(app.frame)")
    }
    func checkCaret(_ label: String, expected: String) throws {
        let probe = app.otherElements["native-editor-geometry-probe"].firstMatch
        XCTAssertTrue(probe.waitForExistence(timeout: 10), "Read-only native geometry must be available")
        let ready = NSPredicate(format: "value CONTAINS %@", "\"phase\":\"layout-settled\"")
        expectation(for: ready, evaluatedWith: probe)
        waitForExpectations(timeout: 10)
        let raw = try XCTUnwrap(probe.value as? String)
        let value = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(raw.utf8)) as? [String: Any])
        let attachment = XCTAttachment(string: raw)
        attachment.name = label + "-native-caret"; attachment.lifetime = .keepAlways; add(attachment)
        print("FOLLOWUP21_CARET \(label) \(raw)")
        XCTAssertEqual(value["utf16Count"] as? Int, expected.utf16.count)
        XCTAssertEqual(value["selectionEndOffset"] as? Int, expected.utf16.count)
        XCTAssertEqual(value["caretWithinClippedViewport"] as? Bool, true)
        XCTAssertEqual(value["firstResponder"] as? Bool, true)
    }
    func readToEnd(_ prefix: String, expected: String) {
        let text = app.staticTexts["record-note"]
        XCTAssertTrue(text.waitForExistence(timeout: 10))
        XCTAssertEqual(text.label, expected)
        capture(prefix + "-top")
        var swipes = 0
        print("FOLLOWUP21_READING_START \(prefix) \(text.frame) SCREEN \(app.frame)")
        while text.frame.maxY > app.frame.maxY - 24 && swipes < 65 {
            app.swipeUp()
            swipes += 1
        }
        capture(prefix + "-end")
        print("FOLLOWUP21_READING_END \(prefix) SWIPES \(swipes) \(text.frame) SCREEN \(app.frame)")
        XCTAssertLessThanOrEqual(text.frame.maxY, app.frame.maxY - 14)
    }

    func test10NormalContinuation() throws {
        app.launch()
        capture("10-fresh-empty")
        XCTAssertFalse(app.searchFields.firstMatch.exists)
        XCTAssertFalse(app.otherElements["empty-results"].exists)
        app.buttons["add-visit"].tap()
        capture("10a-new-exhibition")
        enter(app.textFields["title-field"], title)
        enter(app.textFields["place-field"], "雨港記憶館 / Rain Museum")
        let write = app.buttons["write-note"]
        XCTAssertTrue(write.waitForExistence(timeout: 10))
        write.tap()
        XCTAssertTrue(note.waitForExistence(timeout: 10))
        note.typeText(body)
        XCTAssertEqual(note.value as? String, body)
        capture("11-normal-draft-at-end")
        try checkCaret("11-normal-draft", expected: body)

        app.terminate()
        app.launch()
        capture("12-draft-only-home")
        XCTAssertFalse(app.searchFields.firstMatch.exists)
        XCTAssertFalse(app.otherElements["empty-results"].exists)
        XCTAssertFalse(app.staticTexts["沒有結果"].exists)
        let resume = app.buttons["resume-new-visit"]
        XCTAssertTrue(resume.waitForExistence(timeout: 10))
        resume.tap()
        XCTAssertEqual(note.value as? String, body)
        capture("13-normal-resumed-caret")
        try checkCaret("13-normal-resumed", expected: body)
        note.typeText(normalSuffix)
        XCTAssertEqual(note.value as? String, body + normalSuffix, "Relaunch must retain the actual insertion point")
        capture("14-normal-continued")
        hideKeyboard()
        capture("15-normal-working-space")
        XCTAssertGreaterThan(note.frame.height, 300, "The keyboard-free editor must use the former wasted working space")
        app.buttons["details-toggle"].tap()
        XCTAssertEqual(app.textFields["title-field"].value as? String, title)
        XCTAssertEqual(app.textFields["place-field"].value as? String, "雨港記憶館 / Rain Museum")
        checkHorizontalBounds(app.textFields["title-field"], "normal-title")
        checkHorizontalBounds(app.textFields["place-field"], "normal-venue")
        checkHorizontalBounds(app.buttons["visit-date"], "normal-date")
        capture("16-normal-complete-metadata")
        app.buttons["save-record"].tap()
        XCTAssertEqual(app.staticTexts["record-note"].label, body + normalSuffix)
        capture("17-normal-saved")
        app.terminate()
        app.launch()
        openVisit()
        XCTAssertEqual(app.staticTexts["record-note"].label, body + normalSuffix)
        app.buttons["edit-record"].tap()
        XCTAssertEqual(note.value as? String, body + normalSuffix)
        app.buttons["details-toggle"].tap()
        app.buttons["close-editor"].tap()
        XCTAssertEqual(app.buttons["edit-record"].label, "編輯", "Opening metadata and moving through an unchanged record must not create a draft")
        home()
        capture("18-normal-library")
        enter(app.searchFields.firstMatch, marker)
        capture("19-normal-body-search")
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "visit-row-")).firstMatch.exists)
        let search = app.searchFields.firstMatch
        search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: marker.count))
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        openVisit()
        app.buttons["add-work"].tap()
        enter(app.textFields["title-field"], workTitle)
        app.buttons["write-note"].tap()
        note.typeText(workBody)
        XCTAssertEqual(note.value as? String, workBody)
        app.buttons["save-record"].tap()
        XCTAssertEqual(app.staticTexts["record-note"].label, workBody)
        capture("20-normal-work-saved")
        home()
        openVisit()
        readToEnd("21-normal-reading", expected: body + normalSuffix)
    }

    // Uses the unmodified actual saved JSON from online-03, not generated records.
    func test15NormalMetadataCheckpoint() throws {
        app.launch()
        openVisit()
        XCTAssertEqual(app.staticTexts["record-note"].label, body + normalSuffix)
        app.buttons["edit-record"].tap()
        XCTAssertEqual(note.value as? String, body + normalSuffix)
        app.buttons["details-toggle"].tap()
        XCTAssertEqual(app.textFields["title-field"].value as? String, title)
        XCTAssertEqual(app.textFields["place-field"].value as? String, "雨港記憶館 / Rain Museum")
        checkHorizontalBounds(app.textFields["title-field"], "normal-title")
        checkHorizontalBounds(app.textFields["place-field"], "normal-venue")
        let date = app.buttons["visit-date"]
        checkHorizontalBounds(date, "normal-date")
        capture("22-normal-metadata-from-real-checkpoint")
        let before = date.label
        date.tap()
        let picker = app.datePickers["date-picker"]
        XCTAssertTrue(picker.waitForExistence(timeout: 10))
        checkHorizontalBounds(picker, "normal-date-picker")
        capture("23-normal-native-date-picker")
        let wheels = app.pickerWheels
        XCTAssertGreaterThan(wheels.count, 0)
        let wheel = wheels.element(boundBy: wheels.count - 1)
        print("FOLLOWUP21_DATE_WHEEL_BEFORE \(wheel.value ?? "")")
        wheel.swipeUp()
        print("FOLLOWUP21_DATE_WHEEL_AFTER \(wheel.value ?? "")")
        app.buttons["finish-date"].tap()
        let after = date.label
        XCTAssertNotEqual(after, before)
        capture("24-normal-date-changed")
        app.buttons["save-record"].tap()
        XCTAssertEqual(app.staticTexts["record-note"].label, body + normalSuffix)
        app.terminate()
        app.launch()
        openVisit()
        app.buttons["edit-record"].tap()
        XCTAssertEqual(note.value as? String, body + normalSuffix)
        app.buttons["details-toggle"].tap()
        XCTAssertEqual(app.buttons["visit-date"].label, after)
        capture("25-normal-date-reopened")
        app.buttons["close-editor"].tap()
        XCTAssertEqual(app.buttons["edit-record"].label, "編輯")
    }

    func test20LargeContinuation() throws {
        let saved = body + normalSuffix
        app.launchEnvironment["AFTERLIGHT_PROBE_UTF16_LENGTH"] = String(saved.utf16.count)
        app.launch()
        home()
        capture("30-AX5-library")
        openVisit()
        readToEnd("31-AX5-reading", expected: saved)
        try completeLargeContinuation(saved: saved)
    }

    // Continues actual Normal-documents/afterlight.json from online-03.
    // Full normal creation, search, artwork and AX5 reading already completed there.
    func test25LargeRemainingCheckpoint() throws {
        let saved = body + normalSuffix
        app.launchEnvironment["AFTERLIGHT_PROBE_UTF16_LENGTH"] = String(saved.utf16.count)
        app.launch()
        home()
        capture("30r-AX5-library-from-real-checkpoint")
        openVisit()
        try completeLargeContinuation(saved: saved)
    }

    func completeLargeContinuation(saved: String) throws {
        app.buttons["edit-record"].tap()
        XCTAssertEqual(note.value as? String, saved)
        capture("32-AX5-working-space")
        XCTAssertGreaterThan(note.frame.height, 300)
        checkHorizontalBounds(note, "AX5-editor")
        app.buttons["details-toggle"].tap()
        let titleField = app.textFields["title-field"]
        XCTAssertEqual(titleField.value as? String, title)
        checkHorizontalBounds(titleField, "AX5-title")
        capture("33-AX5-metadata-title")
        let metadata = app.scrollViews.containing(.textField, identifier: "title-field").firstMatch
        var titleSteps = 0
        while titleField.frame.maxY > metadata.frame.maxY && titleSteps < 8 {
            metadata.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.8))
                .press(forDuration: 0.05, thenDragTo: metadata.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)))
            titleSteps += 1
        }
        XCTAssertLessThanOrEqual(titleField.frame.maxY, metadata.frame.maxY + 1)
        capture("33b-AX5-metadata-title-end")
        let place = app.textFields["place-field"]
        var swipes = 0
        while !place.isHittable && swipes < 8 { metadata.swipeUp(); swipes += 1 }
        XCTAssertEqual(place.value as? String, "雨港記憶館 / Rain Museum")
        checkHorizontalBounds(place, "AX5-venue")
        capture("34-AX5-metadata-venue")
        let date = app.buttons["visit-date"]
        swipes = 0
        while !date.isHittable && swipes < 8 { metadata.swipeUp(); swipes += 1 }
        XCTAssertTrue(date.isHittable)
        checkHorizontalBounds(date, "AX5-date")
        capture("35-AX5-metadata-date")
        date.tap()
        let picker = app.datePickers["date-picker"]
        XCTAssertTrue(picker.waitForExistence(timeout: 10))
        checkHorizontalBounds(picker, "AX5-date-picker")
        capture("35b-AX5-native-date-picker")
        app.buttons["finish-date"].tap()
        swipes = 0
        while !place.isHittable && swipes < 8 { metadata.swipeDown(); swipes += 1 }
        XCTAssertTrue(place.isHittable)
        place.tap()
        app.buttons["write-note"].tap()
        capture("36-AX5-focused-before-continuation")
        try checkCaret("36-AX5-focused", expected: saved)
        note.typeText(largeSuffix)
        XCTAssertEqual(note.value as? String, saved + largeSuffix)
        capture("37-AX5-typed")
        app.terminate()
        app.launchEnvironment["AFTERLIGHT_PROBE_UTF16_LENGTH"] = String((saved + largeSuffix).utf16.count)
        app.launch()
        openVisit()
        XCTAssertEqual(app.buttons["edit-record"].label, "繼續寫")
        app.buttons["edit-record"].tap()
        capture("38-AX5-resumed-caret")
        try checkCaret("38-AX5-resumed", expected: saved + largeSuffix)
        note.typeText(relaunchSuffix)
        XCTAssertEqual(note.value as? String, saved + largeSuffix + relaunchSuffix)
        capture("39-AX5-continued")
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        app.buttons["save-record"].tap()
        XCTAssertEqual(app.staticTexts["record-note"].label, saved + largeSuffix + relaunchSuffix)
        app.buttons["edit-record"].tap()
        XCTAssertEqual(note.value as? String, saved + largeSuffix + relaunchSuffix)
        hideKeyboardIfPresent()
        capture("40-AX5-saved-reopened")
        app.buttons["close-editor"].tap()
        XCTAssertEqual(app.buttons["edit-record"].label, "編輯")
    }

    func hideKeyboardIfPresent() {
        if app.buttons["hide-keyboard"].exists { app.buttons["hide-keyboard"].tap() }
    }
}
