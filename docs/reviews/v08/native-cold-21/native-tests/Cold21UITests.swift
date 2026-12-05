import XCTest

final class Cold21UITests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
    let title = "雨隙裡的青銅：從港口回聲到未寄出的信—台北／臺南／東京，2026 冬日觀展手記"
    let body = "雨隙青銅21。走進展廳時，外面的雨還沒停；鞋底帶進來一點水，落在灰色地板上，像一封信被拆開前留下的停頓。我第一眼注意到的不是作品，而是窗邊那道緩慢移動的光。青銅表面的綠不是單一顏色：靠近裂縫的地方深得像海，凸起的邊緣又近乎金黃。這讓我想起阿嬤家門把上被許多手摸亮的位置。\n\n第二個房間播放港口錄音。我在同一張長椅坐了十二分鐘，試著區分引擎聲、風聲與鳥聲。有一段聽起來像人說話，仔細聽卻只是繩索碰撞欄杆。作品把「離開」放得很慢，讓人有時間決定：自己究竟在等誰。展籤的年份寫著 1987–2026，我想到那些從未留下照片的日常，也許才是這件作品最沉的部分。\n\n我想記下今天最喜歡的一句話：「時間並不修復物件，只改變我們靠近它的方式。」這不是作者的原文，是我站在那裡時冒出的句子。下次回來，要確認是否還會這樣想。也想帶媽媽來看，她也許會指出我完全沒注意到的細節，例如金屬盒底下那塊摺起來的紙，或窗簾與地板之間故意留出的空隙。\n\nEnglish note: The installation is quiet without becoming empty. Distance changes what the surface means. Up close, the bronze is a record of touch; from the doorway, it becomes a small dark horizon. I do not want to confuse the sentence I invented with the artist's wall text. Quote candidate: “A room can keep a tide after the water has gone.” Revisit the original caption before sharing.\n\n日本語メモ：雨の音が作品の一部に聞こえた。展示室を出てからも、あの小さな光だけが残っている。「余白」は何もない場所ではなく、次に見るものを待つ時間なのかもしれない。作品名と作者名は別々に覚えておきたい。臺灣／台湾／Taiwan：同じ場所の異なる書き方も、この旅の記憶になる。\n\n細節清單：\n一、左下角有三個不規則的鉚釘，中央那個略微偏斜。\n二、白色牆面其實帶暖灰，燈光映在手機螢幕上時才看得出差別。\n三、走道轉角的文字太高，我必須退後兩步；這種觀看姿勢本身也改變了閱讀。\n四、展場允許拍照，但我今天選擇只畫一個粗略輪廓。📓🌧️🟢\n\n關於「容易找回」：我可能只記得那天下雨、那件東西是青銅色，或和媽媽聊過港口。所以我把雨、港、信、媽媽都寫進這段。半年後搜尋時，我未必記得正式的展覽名稱。希望這些普通詞彙能把我帶回這個房間，而不必先猜中策展人的分類。辨識符不是作品的一部分，只為這次獨立試用留下記號。\n\n跨語言排版試讀：café／naïve／São Paulo；Επιστροφή；الذاكرة والبحر；한밤의 미술관。數字 1,234.56 與 2026/12/05，半形括號 (detail) 和全形括號（細節），長破折號——以及「引號裡『再一層』的聲音」。如果這一段在窄螢幕上換行，字距與行距應該讓我持續閱讀，而不是不斷縮放。\n\n今天的遺憾是最後一個房間看得太急。閉館音樂響起時，我才發現地面有一條很細的水平線，從入口一路延伸到出口。它像是邀請人走慢一點，也像提醒人：看展不是把清單打勾。我想在下一次安排更多空白時間，讓原本不理解的作品有機會靠近自己。\n\n回家路上，我在捷運裡重新打開這篇。訊號斷斷續續，卻不應打斷記錄。若這段能在重開後完整留下，我就可以放心把下一場展覽的片段也放在這裡。這不是替作品下結論，只是保存一個人與作品相遇時，尚未整理好的語言。\n\n最後再記三件小事：外套袖口仍帶一點潮氣；售票員用藍筆圈出返回入口的路；我離開時回頭看了一次，那片青銅比進來時更亮。END21・最後一段仍可讀"
    let marker = "雨隙青銅21"
    let ending = "END21・最後一段仍可讀"
    let workTitle = "未寄出的信｜Unsent Letter No. 21"
    let workBody = "作品碼21Z。雨聲和青銅的反光在這一刻相遇。The work remembers a hand, not a monument. 日本語：小さな光を覚えておく。"

    override func setUpWithError() throws {
        continueAfterFailure = false
        app.launchArguments = ["-AppleLanguages", "(zh-Hant)", "-AppleLocale", "zh_TW"]
    }
    func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name; shot.lifetime = .keepAlways; add(shot)
        let tree = XCTAttachment(string: app.debugDescription)
        tree.name = name + "-accessibility"; tree.lifetime = .keepAlways; add(tree)
        print("COLD21_SNAPSHOT \(name)\n\(app.debugDescription)")
    }
    func enter(_ element: XCUIElement, _ value: String) {
        XCTAssertTrue(element.waitForExistence(timeout: 10))
        element.tap()
        element.typeText(value)
    }
    func revealDetails() {
        if !app.textFields["title-field"].exists {
            app.buttons["details-toggle"].tap()
        }
    }
    func openSavedVisit() {
        let target = app.staticTexts[title].firstMatch
        XCTAssertTrue(target.waitForExistence(timeout: 10), "Original exhibition must be reachable")
        target.tap()
    }
    func readToEnd(_ prefix: String) {
        capture(prefix + "-top")
        var swipes = 0
        let note = app.staticTexts.matching(NSPredicate(format:"label CONTAINS %@", ending)).firstMatch
        XCTAssertTrue(note.waitForExistence(timeout: 10), "Original final marker must exist in reading content")
        print("COLD21_READING_START_BOUNDS \(note.frame) SCREEN \(app.frame)")
        while note.frame.maxY > app.frame.maxY - 24 && swipes < 60 {
            app.swipeUp()
            swipes += 1
            if swipes == 2 || swipes == 5 || swipes == 15 { capture(prefix + "-scroll-\(swipes)") }
        }
        capture(prefix + "-end")
        print("COLD21_READING_SWIPES \(prefix) \(swipes)")
        print("COLD21_READING_END_BOUNDS \(note.frame) SCREEN \(app.frame)")
        XCTAssertLessThanOrEqual(note.frame.maxY, app.frame.maxY - 14,
                                 "The actual end of the original note must reach the visible viewport")
    }
    func rootFromDetail() {
        app.navigationBars.buttons.element(boundBy: 0).tap()
    }
    func test10OriginalJourney() throws {
        app.launch()
        capture("10-fresh-empty")
        XCTAssertTrue(app.buttons["add-visit"].waitForExistence(timeout: 10))
        XCTAssertFalse(app.staticTexts[title].exists)
        app.buttons["add-visit"].tap()
        enter(app.textFields["title-field"], title)
        enter(app.textFields["place-field"], "雨港記憶館 / Rain Museum")
        app.buttons["details-toggle"].tap()
        enter(app.textViews["note-field"], body)
        capture("11-long-draft-entered")
        XCTAssertEqual(app.textViews["note-field"].value as? String, body, "Typed original text must be exact")

        app.terminate()
        app.launch()
        capture("12-after-draft-termination-relaunch")
        if !app.textViews["note-field"].exists {
            let draft = app.buttons["resume-new-visit"]
            XCTAssertTrue(draft.waitForExistence(timeout: 10), "Draft recovery must have a discoverable visible entry")
            draft.tap()
        }
        capture("13-recovered-draft")
        XCTAssertEqual(app.textViews["note-field"].value as? String, body, "Draft text must survive termination exactly")
        revealDetails()
        XCTAssertEqual(app.textFields["title-field"].value as? String, title, "Draft title must survive termination exactly")
        XCTAssertTrue(app.buttons["save-record"].isHittable)
        app.buttons["save-record"].tap()
        capture("14-saved")

        app.terminate()
        app.launch()
        capture("15-saved-after-relaunch")
        openSavedVisit()
        let edit = app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "編輯")).firstMatch
        XCTAssertTrue(edit.exists, "Saved record must offer editing")
        edit.tap()
        capture("17-saved-reopened-editor")
        XCTAssertEqual(app.textViews["note-field"].value as? String, body, "Saved body must reopen exactly")
        app.buttons["close-editor"].tap()
        rootFromDetail()

        let search = app.searchFields.firstMatch
        enter(search, marker)
        capture("18-original-body-search")
        XCTAssertTrue(app.staticTexts[title].waitForExistence(timeout: 10), "Unique body marker must retrieve the exhibition")
        search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: marker.count) + "Cold21-NO-MATCH-548")
        capture("19-empty-search-results")
        XCTAssertFalse(app.staticTexts[title].exists, "An unmatched query must exclude the record")
        search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 19))
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        openSavedVisit()
        let addWork = app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "作品")).firstMatch
        var workSwipes = 0
        while !addWork.isHittable && workSwipes < 30 { app.swipeUp(); workSwipes += 1 }
        capture("20-work-entry")
        XCTAssertTrue(addWork.isHittable, "Exhibition must make adding a work reachable")
        addWork.tap()
        capture("21-new-work-form")
        enter(app.textFields["title-field"], workTitle)
        if app.buttons["details-toggle"].exists { app.buttons["details-toggle"].tap() }
        enter(app.textViews["note-field"], workBody)
        capture("22-work-entered")
        XCTAssertEqual(app.textViews["note-field"].value as? String, workBody)
        app.buttons["save-record"].tap()
        capture("23-work-saved")
        let work = app.staticTexts[workTitle].firstMatch
        XCTAssertTrue(work.waitForExistence(timeout: 10))
        work.tap()
        capture("24-work-reading")
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS %@", "作品碼21Z")).firstMatch.exists)
        rootFromDetail()
        rootFromDetail()
        enter(app.searchFields.firstMatch, "作品碼21Z")
        capture("25-work-body-search")
        XCTAssertTrue(app.staticTexts[title].waitForExistence(timeout: 10), "A work note query must retrieve its exhibition")
        let remainingSearch = app.searchFields.firstMatch
        if let query = remainingSearch.value as? String {
            remainingSearch.tap()
            remainingSearch.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: query.count))
        }
        if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        openSavedVisit()
        readToEnd("26-normal-reading")
    }

    func test20LargeReading() throws {
        app.launch()
        capture("30-large-library")
        let search = app.searchFields.firstMatch
        if search.exists, let value = search.value as? String, !value.isEmpty, value != "搜尋手記" {
            search.tap()
            search.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: value.count))
            if app.buttons["取消"].exists { app.buttons["取消"].tap() }
        }
        openSavedVisit()
        readToEnd("31-large-reading")
        let edit = app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "編輯")).firstMatch
        XCTAssertTrue(edit.isHittable)
        edit.tap()
        capture("32-large-reopened-editor")
        XCTAssertEqual(app.textViews["note-field"].value as? String, body)
        XCTAssertTrue(app.buttons["save-record"].isHittable, "Large-type save must stay reachable")
        XCTAssertTrue(app.buttons["close-editor"].isHittable, "Large-type close must stay reachable")
    }
}
