import XCTest
import Foundation

final class NativeRefinementUITests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
 var actions: [String] = []
 var currentSearch = ""
 func log(_ message: String) { actions.append("\(Date().ISO8601Format()) — \(message)");print("NR40_ACTION: "+message) }
 func controller(_ route: String) throws -> [String: Any] {
  let data=try Data(contentsOf:URL(string:"http://127.0.0.1:8766"+route)!)
  let result=try JSONSerialization.jsonObject(with:data) as! [String:Any]
  if let error=result["error"] as? String { throw NSError(domain:"ReviewerController",code:1,userInfo:[NSLocalizedDescriptionKey:error]) }
  log("Controller "+route+" -> "+String(data:data,encoding:.utf8)!)
  return result
 }
 func original(_ key: String) throws -> String { try controller("/original?key="+key)["value"] as! String }
 func capture(_ name: String) {
  log("Capture "+name)
  let s=XCTAttachment(screenshot:app.screenshot());s.name=name;s.lifetime = .keepAlways;add(s)
  let h=XCTAttachment(string:app.debugDescription);h.name=name+"-hierarchy";h.lifetime = .keepAlways;add(h)
  var fields: [[String:Any]] = []
  for identifier in ["record-note","note-field","title-field","place-field","details-toggle","write-note","save-record"] {
   let element=app.descendants(matching:.any).matching(identifier:identifier).firstMatch
   if element.exists {
    let frame=element.frame
    fields.append(["id":identifier,"label":element.label,"value":String(describing:element.value),
      "hittable":element.isHittable,"x":frame.minX,"y":frame.minY,"width":frame.width,"height":frame.height])
   }
  }
  let rows=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH %@","visit-row-")).allElementsBoundByIndex
  let info:[String:Any]=["name":name,"screen":["width":app.frame.width,"height":app.frame.height],
    "fields":fields,"visitRows":rows.map { ["id":$0.identifier,"label":$0.label,"y":$0.frame.minY,"height":$0.frame.height] }]
  if let data=try? JSONSerialization.data(withJSONObject:info,options:[.prettyPrinted,.sortedKeys]),
     let json=String(data:data,encoding:.utf8) {
   let a=XCTAttachment(string:json);a.name=name+"-geometry";a.lifetime = .keepAlways;add(a)
  }
 }
 override func tearDown() {
  let a=XCTAttachment(string:actions.joined(separator:"\n"));a.name="complete-actions";a.lifetime = .keepAlways;add(a)
  super.tearDown()
 }
 func button(_ names:[String]) -> XCUIElement { app.buttons.matching(NSPredicate(format:"label IN %@",names)).firstMatch }
 func tap(_ element:XCUIElement,_ name:String) {
  XCTAssertTrue(element.waitForExistence(timeout:5),name+" absent")
  log("Tap "+name);element.tap()
 }
 func paste(_ key:String,into field:XCUIElement) throws {
  let value=try controller("/clipboard?key="+key)["value"] as! String
  XCTAssertTrue(field.waitForExistence(timeout:5),"Input absent for "+key)
  log("Focus input "+field.identifier+" for "+key);field.tap();field.press(forDuration:1.2)
  let menu=app.menuItems.matching(NSPredicate(format:"label IN %@",["貼上","Paste"])).firstMatch
  if menu.waitForExistence(timeout:2) { menu.tap() }
  else {
   let b=button(["貼上","Paste"])
   if b.exists { b.tap() } else { capture("paste-menu-missing-"+key.replacingOccurrences(of:".",with:"-"));throw NSError(domain:"NativePasteMissing",code:1) }
  }
  let allow=button(["允許貼上","Allow Paste"]);if allow.exists { allow.tap() }
  log("Native paste "+key+" = "+value+"; full observed field value = "+String(describing:field.value))
 }
 func snapshot(_ name:String) throws { _ = try controller("/snapshot?name="+name) }
 func launch() { app.launchArguments=["-AppleLanguages","(zh-Hant)","-AppleLocale","zh_TW"];app.launch() }
 func home() {
  for _ in 0..<4 {
   let back=app.buttons["BackButton"]
   if back.exists && back.isHittable { tap(back,"back to "+back.label) } else { break }
  }
 }
 func openTitle(_ title:String,_ name:String) {
  let item=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",title)).firstMatch
  for _ in 0..<6 { if item.exists && item.isHittable { break };log("Swipe up to "+name);app.swipeUp() }
  tap(item,name)
 }
 func choosePastDate() {
  tap(app.buttons["visit-date"],"visit date")
  capture("14-date-picker-original")
  let wheels=app.pickerWheels.allElementsBoundByIndex
  log("Native date wheels: "+wheels.map { String(describing:$0.value) }.joined(separator:" | "))
  if wheels.count >= 3 {
   for wheel in wheels {
    let value=wheel.value as? String ?? ""
    if value.contains("年") { wheel.adjust(toPickerWheelValue:"2026年") }
    else if value.contains("月") { wheel.adjust(toPickerWheelValue:"11月") }
    else if value.contains("日") { wheel.adjust(toPickerWheelValue:"29日") }
   }
  } else {
   let previous=app.buttons.matching(NSPredicate(format:"label CONTAINS %@ OR label CONTAINS %@ OR label CONTAINS %@", "上一個月","上個月","Previous Month")).firstMatch
   if previous.exists { tap(previous,"previous calendar month") }
   let day=app.buttons.matching(NSPredicate(format:"label == %@ OR label CONTAINS %@","29","11月29日")).firstMatch
   if day.exists && day.isHittable { tap(day,"29 November") }
  }
  capture("15-date-picker-selected")
  let done=button(["完成","Done"])
  if done.exists && done.isHittable { tap(done,"finish date selection") }
  else { log("Tap outside native date popover");app.coordinate(withNormalizedOffset:CGVector(dx:0.5,dy:0.12)).tap() }
  capture("16-date-return")
 }
 func createVisit(_ index:Int) throws {
  home();tap(app.buttons["add-visit"],"new exhibition \(index)")
  capture("visit-\(index)-form")
  if index == 1 { choosePastDate() }
  try paste("exhibitions.\(index).title",into:app.textFields["title-field"])
  try paste("exhibitions.\(index).venue",into:app.textFields["place-field"])
  try paste("exhibitions.\(index).thought",into:app.textViews["note-field"])
  capture("visit-\(index)-working-keyboard")
  tap(app.buttons["save-record"],"save exhibition \(index)")
  capture("visit-\(index)-saved")
  XCTAssertEqual(app.staticTexts["record-title"].label,try original("exhibitions.\(index).title"))
  XCTAssertEqual(app.staticTexts["record-note"].label,try original("exhibitions.\(index).thought"))
 }
 func createArtwork(_ index:Int) throws {
  tap(app.buttons["add-work"],"new artwork \(index)")
  try paste("artworks.\(index).title",into:app.textFields["title-field"])
  try paste("artworks.\(index).artist",into:app.textFields["place-field"])
  try paste("artworks.\(index).thought",into:app.textViews["note-field"])
  capture("work-\(index)-working-keyboard")
  tap(app.buttons["save-record"],"save artwork \(index)")
  capture("work-\(index)-saved")
  XCTAssertEqual(app.staticTexts["record-title"].label,try original("artworks.\(index).title"))
  XCTAssertEqual(app.staticTexts["record-note"].label,try original("artworks.\(index).thought"))
 }
 func searchField() -> XCUIElement { app.searchFields.firstMatch.exists ? app.searchFields.firstMatch : app.textFields.firstMatch }
 func revealSearch(_ name:String) -> Bool {
  home()
  if searchField().exists && searchField().isHittable { return true }
  log("Search is not visible; native pull down on home")
  app.swipeDown();capture(name+"-pull-down")
  if searchField().exists && searchField().isHittable { return true }
  let searchButton=app.buttons.matching(NSPredicate(format:"label CONTAINS %@ OR label CONTAINS %@","搜尋","Search")).firstMatch
  if searchButton.exists && searchButton.isHittable { tap(searchButton,"visible search entry");capture(name+"-search-entry") }
  if searchField().exists && searchField().isHittable { return true }
  log("Search field remains unavailable after native home pull down; retain observation and continue independent accessibility journey")
  capture(name+"-unavailable")
  return false
 }
 func clearSearch() {
  let field=searchField()
  if !currentSearch.isEmpty {
   let clear=field.buttons.firstMatch
   if clear.exists && clear.isHittable { tap(clear,"clear search") }
   else {
    log("Native delete current search "+currentSearch)
    field.coordinate(withNormalizedOffset:CGVector(dx:0.92,dy:0.5)).tap()
    field.typeText(String(repeating:XCUIKeyboardKey.delete.rawValue,count:currentSearch.count))
   }
   currentSearch=""
  }
 }
 func search(_ key:String,titleKey:String,noteKey:String,_ name:String) throws {
  guard revealSearch(name) else { return }
  clearSearch()
  let field=searchField()
  try paste(key,into:field);currentSearch=try original(key)
  capture(name+"-results")
  let title=try original(titleKey)
  let result=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",title)).firstMatch
  if !result.waitForExistence(timeout:5) {
   log("Remembered query did not expose expected record: "+title)
   capture(name+"-expected-result-unavailable")
   try snapshot(name+"-expected-result-unavailable")
   return
  }
  openTitle(title,name+" result")
  capture(name+"-opened")
  XCTAssertEqual(app.staticTexts["record-title"].label,title)
  XCTAssertEqual(app.staticTexts["record-note"].label,try original(noteKey))
  try snapshot(name)
 }

 var variant = ""
 func observedOrder(_ name:String,firstTitle:String) throws {
  home()
  let rows=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH %@","visit-row-")).allElementsBoundByIndex
  log("Home display order "+name+": "+rows.map { $0.identifier+" = "+$0.label }.joined(separator:" | "))
  XCTAssertEqual(rows.count,2)
  XCTAssertTrue(rows.first?.label.contains(firstTitle) == true,"Unexpected hero: "+name)
  capture(name)
  try snapshot(name)
 }
 func changeDate(title:String,month:String,day:String,name:String) throws {
  openTitle(title,"edit date for "+title)
  tap(app.buttons["edit-record"],"edit exhibition")
  if !app.buttons["visit-date"].exists || !app.buttons["visit-date"].isHittable {
   let toggle=app.descendants(matching:.any).matching(identifier:"details-toggle").firstMatch
   tap(toggle,"open exhibition metadata")
  }
  tap(app.buttons["visit-date"],"visit date")
  let wheels=app.pickerWheels.allElementsBoundByIndex
  XCTAssertEqual(wheels.count,3,"Native date wheel count")
  for wheel in wheels {
   let value=wheel.value as? String ?? ""
   if value.contains("年") { wheel.adjust(toPickerWheelValue:"2026年") }
   else if value.contains("月") { wheel.adjust(toPickerWheelValue:month+"月") }
   else if value.contains("日") { wheel.adjust(toPickerWheelValue:day+"日") }
  }
  log("Date selected through native wheels: 2026-"+month+"-"+day)
  capture(name+"-native-wheels")
  tap(app.buttons["finish-date"],"finish date edit")
  tap(app.buttons["save-record"],"save edited date")
  home()
 }
 func chronology() throws {
  variant=try controller("/variant")["variant"] as! String
  _ = try controller("/text-size?value=large")
  app.terminate();launch();home()
  let tides=try original("exhibitions.0.title")
  let night=try original("exhibitions.1.title")
  try observedOrder("50-ordinary-date-order",firstTitle:variant == "after" ? tides : night)
  try changeDate(title:night,month:"12",day:"6",name:"51-same-day")
  try observedOrder("52-same-day-order",firstTitle:night)
  app.terminate();launch()
  try observedOrder("53-same-day-relaunch",firstTitle:night)
  try changeDate(title:tides,month:"12",day:"7",name:"54-newer-date")
  try observedOrder("55-newer-date-order",firstTitle:variant == "after" ? tides : night)
  try changeDate(title:tides,month:"12",day:"6",name:"56-restore-tides")
  try changeDate(title:night,month:"11",day:"29",name:"57-restore-night")
  try observedOrder("58-restored-date-order",firstTitle:variant == "after" ? tides : night)
 }
 func sealedOriginalIdentity() throws {
  app.terminate()
  _ = try controller("/seed?case=original-final")
  launch();capture("60-sealed-original-open")
  try snapshot("60-sealed-original-open")
  home()
  openTitle(try original("exhibitions.1.title"),"sealed original second exhibition")
  openTitle(try original("interruption.title"),"sealed original authored blank paragraphs")
  capture("61-sealed-original-reader")
  let expected=try original("interruption.text")+"\n\n"+original("interruption.continued")
  XCTAssertEqual(app.staticTexts["record-note"].label,expected)
  tap(app.buttons["edit-record"],"edit complete original note")
  let note=app.textViews["note-field"]
  XCTAssertEqual(note.value as? String,expected)
  note.tap();capture("62-sealed-original-editor")
  tap(app.buttons["save-record"],"save full unchanged original note")
  try snapshot("63-sealed-original-saved")
  app.terminate();launch();capture("64-sealed-original-relaunch")
  XCTAssertEqual(app.staticTexts["record-note"].label,expected)
  try snapshot("64-sealed-original-relaunch")
  home();capture("65-sealed-original-home")
  try snapshot("65-sealed-original-home")
 }
 func sealedDraftRecovery() throws {
  app.terminate()
  _ = try controller("/seed?case=original-draft")
  launch()
  let resume=app.buttons["resume-new-work"]
  for _ in 0..<5 {
   if resume.exists && resume.isHittable { break }
   app.swipeUp()
  }
  tap(resume,"resume sealed original draft")
  capture("70-sealed-draft-recovered")
  let expected=try original("interruption.text")+"\n\n"+original("interruption.continued")
  XCTAssertEqual(app.textViews["note-field"].value as? String,expected)
  try snapshot("70-sealed-draft-recovered")
  tap(app.buttons["save-record"],"save sealed original draft")
  capture("71-sealed-draft-saved")
  try snapshot("71-sealed-draft-saved")
  app.terminate();launch()
  capture("72-sealed-draft-relaunch")
  XCTAssertEqual(app.staticTexts["record-note"].label,expected)
  try snapshot("72-sealed-draft-relaunch")
 }

 func testJourney() throws {
  continueAfterFailure=false;launch();capture("01-initial")
  _ = try controller("/text-size")
  try createVisit(0);try createArtwork(0);try snapshot("01-first-complete-records")
  home();capture("10-home-one-exhibition")
  try createVisit(1);try createArtwork(1);try snapshot("02-two-complete-records")
  _ = try controller("/network?mode=status")
  let offline=try controller("/network?mode=offline")
  XCTAssertNotEqual((offline["probe"] as? [String:Any])?["exit_code"] as? Int,0,"External network must be unavailable for offline trial")
  tap(app.buttons["BackButton"],"return to second exhibition")
  tap(app.buttons["add-work"],"new offline interrupted thought")
  try paste("interruption.title",into:app.textFields["title-field"])
  try paste("interruption.continued&prefix=interruption.text",into:app.textViews["note-field"])
  capture("20-offline-unsaved-draft-keyboard")
  try snapshot("03-before-interruption")
  log("Press Home, terminate, and relaunch while external network is blocked")
  XCUIDevice.shared.press(.home);app.terminate();launch()
  capture("21-offline-interruption-relaunch")
  if !app.textViews["note-field"].exists {
   let resume=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH %@ OR label BEGINSWITH %@","resume","繼續寫")).firstMatch
   tap(resume,"resume interrupted draft")
  }
  capture("22-offline-draft-recovered")
  try snapshot("03b-recovered-draft")
  let draftExpected=try original("interruption.text")+"\n\n"+original("interruption.continued")
  XCTAssertEqual(app.textViews["note-field"].value as? String,draftExpected)
  tap(app.buttons["save-record"],"save recovered offline draft")
  capture("23-offline-recovered-saved")
  try snapshot("04-offline-saved")
  app.terminate();launch();capture("24-offline-saved-relaunch")
  XCTAssertEqual(app.staticTexts["record-note"].label,draftExpected)
  try snapshot("05-offline-relaunch")
  _ = try controller("/network?mode=online")
  home();capture("30-home-two-exhibitions")
  try search("exhibitions.0.search",titleKey:"exhibitions.0.title",noteKey:"exhibitions.0.thought","31-exhibition-memory")
  try search("artworks.0.search",titleKey:"artworks.0.title",noteKey:"artworks.0.thought","32-work-memory")
  try search("artworks.1.artist",titleKey:"artworks.1.title",noteKey:"artworks.1.thought","33-multilingual-artist")
  home()
  if revealSearch("34-empty-search") {
   clearSearch()
   try paste("search.absent",into:searchField());currentSearch=try original("search.absent")
   capture("34-empty-search")
   let absentTitle=try original("artworks.0.title")
   XCTAssertFalse(app.buttons.matching(NSPredicate(format:"label CONTAINS %@",absentTitle)).firstMatch.exists)
   clearSearch();capture("35-search-cleared")
  }
  try snapshot("06-normal-final")
  _ = try controller("/text-size?value=accessibility-extra-extra-extra-large")
  app.terminate();launch();capture("40-largest-home");_ = try controller("/text-size")
  openTitle(try original("exhibitions.0.title"),"first exhibition at largest text")
  capture("41-largest-exhibition")
  openTitle(try original("artworks.0.title"),"first artwork at largest text")
  capture("42-largest-artwork-top");log("Swipe up through large artwork text");app.swipeUp();capture("43-largest-artwork-reading")
  XCTAssertEqual(app.staticTexts["record-note"].label,try original("artworks.0.thought"))
  tap(app.buttons["BackButton"],"largest text return to exhibition")
  tap(app.buttons["add-work"],"new artwork at largest text")
  capture("44-largest-editor-form")
  try paste("accessibility.title",into:app.textFields["title-field"])
  try paste("accessibility.artist",into:app.textFields["place-field"])
  let write=app.buttons["write-note"];if write.exists && write.isHittable { tap(write,"write thought at largest text") }
  try paste("accessibility.thought",into:app.textViews["note-field"])
  capture("45-largest-editor-keyboard")
  tap(app.buttons["save-record"],"save at largest text")
  capture("46-largest-created-record")
  XCTAssertEqual(app.staticTexts["record-title"].label,try original("accessibility.title"))
  XCTAssertEqual(app.staticTexts["record-note"].label,try original("accessibility.thought"))
  try snapshot("07-largest-saved")
  app.terminate();launch();capture("47-largest-final-relaunch")
  try snapshot("08-final-relaunch")
  try chronology()
  try sealedOriginalIdentity()
  try sealedDraftRecovery()
 }
}
