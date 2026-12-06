import XCTest
import Foundation
final class ReviewerUITests: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "com.productiveui.afterlight")
 func capture(_ name: String) {
  let s=XCTAttachment(screenshot:app.screenshot());s.name=name;s.lifetime = .keepAlways;add(s)
  let h=XCTAttachment(string:app.debugDescription);h.name=name+"-hierarchy";h.lifetime = .keepAlways;add(h)
 }
 func testInitial() throws {
  continueAfterFailure=false
  app.launchArguments=["-AppleLanguages","(zh-Hant)","-AppleLocale","zh_TW"]
  app.launch()
  capture("01-initial")
  let candidates=app.buttons.matching(NSPredicate(format:"label CONTAINS %@ OR label CONTAINS %@ OR label CONTAINS %@", "新增", "Add", "記錄"))
  if candidates.count > 0 { candidates.firstMatch.tap();capture("02-first-entry") }
 }
}
