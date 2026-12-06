import XCTest
import Foundation

final class ReviewerUITests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
 var actions: [String] = []
 func log(_ message: String) {
  actions.append("\(Date().ISO8601Format()) — \(message)")
  print("NC38_ACTION: " + message)
 }
 func controller(_ route: String) throws -> [String: Any] {
  let data = try Data(contentsOf: URL(string:"http://127.0.0.1:8766"+route)!)
  let result = try JSONSerialization.jsonObject(with:data) as! [String:Any]
  if let error=result["error"] as? String {
   throw NSError(domain:"ReviewerController",code:1,userInfo:[NSLocalizedDescriptionKey:error])
  }
  log("Controller " + route + " -> " + String(data:data,encoding:.utf8)!)
  return result
 }
 func capture(_ name: String) {
  log("Capture " + name)
  let s=XCTAttachment(screenshot:app.screenshot());s.name=name;s.lifetime = .keepAlways;add(s)
  let h=XCTAttachment(string:app.debugDescription);h.name=name+"-hierarchy";h.lifetime = .keepAlways;add(h)
 }
 override func tearDown() {
  let a=XCTAttachment(string:actions.joined(separator:"\n"));a.name="complete-actions";a.lifetime = .keepAlways;add(a)
  super.tearDown()
 }
 func button(_ names: [String]) -> XCUIElement {
  app.buttons.matching(NSPredicate(format:"label IN %@", names)).firstMatch
 }
 func paste(_ key: String, into field: XCUIElement) throws {
  let original=try controller("/clipboard?key="+key)["value"] as! String
  XCTAssertTrue(field.waitForExistence(timeout:5), "Input absent for "+key)
  log("Focus input for "+key)
  field.tap()
  field.press(forDuration:1.2)
  let pasteButton=button(["Paste","貼上"])
  let pasteMenu=app.menuItems.matching(NSPredicate(format:"label IN %@", ["Paste","貼上"])).firstMatch
  if pasteButton.waitForExistence(timeout:2) { pasteButton.tap() }
  else if pasteMenu.waitForExistence(timeout:2) { pasteMenu.tap() }
  else { capture("paste-menu-missing-"+key.replacingOccurrences(of:".",with:"-"));throw NSError(domain:"NativePasteMissing",code:1) }
  let allow=button(["Allow Paste","允許貼上"])
  if allow.waitForExistence(timeout:1) { allow.tap() }
  log("Native paste "+key+" = "+original+"; observed field value = "+String(describing:field.value))
 }
 func tap(_ element: XCUIElement, _ name: String) {
  XCTAssertTrue(element.waitForExistence(timeout:5), name+" absent")
  log("Tap "+name);element.tap()
 }
 func snapshot(_ name: String) throws { _ = try controller("/snapshot?name="+name) }
 func launch() {
  app.launchArguments=["-AppleLanguages","(zh-Hant)","-AppleLocale","zh_TW"]
  app.launch()
 }
 func testJourney() throws {
  continueAfterFailure=false
  launch()
  capture("01-initial")
  tap(app.buttons["add-visit"], "記下第一場展覽")
  capture("02-exhibition-form")
  log("Exhibition fields: "+app.textFields.allElementsBoundByIndex.map { "\($0.identifier) | \($0.label) | \(String(describing:$0.value))" }.joined(separator:"; "))
  if app.textFields.count > 0 { try paste("exhibitions.0.title", into:app.textFields.element(boundBy:0)) }
  if app.textFields.count > 1 { try paste("exhibitions.0.venue", into:app.textFields.element(boundBy:1)) }
  capture("03-exhibition-filled")
  let saveVisit=app.buttons.matching(NSPredicate(format:"label IN %@", ["儲存","完成","建立","開始記錄","記下展覽","Save","Done"])).firstMatch
  if saveVisit.exists && saveVisit.isHittable { tap(saveVisit,"save exhibition") }
  else {
   let navButtons=app.navigationBars.buttons.allElementsBoundByIndex.filter { $0.isEnabled && $0.isHittable && !["取消","關閉","返回","Cancel","Close"].contains($0.label) }
   if let b=navButtons.last { tap(b,"navigation primary "+b.label) }
   else { capture("no-exhibition-save-selection");return }
  }
  capture("04-exhibition-saved")
  try snapshot("01-exhibition-saved")
  log("Working buttons: "+app.buttons.allElementsBoundByIndex.map { "\($0.identifier) | \($0.label)" }.joined(separator:"; "))
  let ownVisitTitle=try controller("/original?key=exhibitions.0.title")["value"] as! String
  let ownVisit=app.buttons.matching(NSPredicate(format:"label CONTAINS %@",ownVisitTitle)).firstMatch
  if ownVisit.exists && ownVisit.isHittable { tap(ownVisit,"open saved exhibition");capture("04b-exhibition-open") }
  let addNote=app.buttons.matching(NSPredicate(format:"identifier CONTAINS %@ OR label CONTAINS %@ OR label CONTAINS %@", "add-note", "記下作品", "新增作品")).firstMatch
  if addNote.exists && addNote.isHittable { tap(addNote,"add artwork/thought");capture("05-artwork-form") }
  else { capture("working-no-artwork-button-selection");return }
  log("Artwork fields: "+app.textFields.allElementsBoundByIndex.map { "\($0.identifier) | \($0.label) | \(String(describing:$0.value))" }.joined(separator:"; "))
  if app.textFields.count > 0 { try paste("artworks.0.title",into:app.textFields.element(boundBy:0)) }
  if app.textFields.count > 1 { try paste("artworks.0.artist",into:app.textFields.element(boundBy:1)) }
  if app.textViews.count > 0 { try paste("artworks.0.thought&prefix=exhibitions.0.thought",into:app.textViews.firstMatch) }
  capture("06-artwork-filled")
  let saveNote=app.buttons.matching(NSPredicate(format:"label IN %@", ["儲存","完成","記下","Save","Done"])).firstMatch
  if saveNote.exists && saveNote.isHittable { tap(saveNote,"save artwork") }
  capture("07-artwork-saved")
  try snapshot("02-artwork-saved")
  _ = try controller("/text-size?value=accessibility-extra-extra-extra-large")
  app.terminate();launch()
  capture("08-accessibility-largest")
  _ = try controller("/text-size")
  try snapshot("03-largest-relaunch")

 }
}
