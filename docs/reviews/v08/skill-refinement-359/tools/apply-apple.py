import json,re
from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
E=ROOT/"evidence/v08/skill-refinement-359"
p=D/"after/scripts/apple-guidance.py"
s=p.read_text()
old='def words(value):\n    return set(re.findall(r"[a-z0-9]+|[\\u3400-\\u9fff]+", value.casefold())) - STOP'
new='''INFLECTIONS = {
    "editing": "edit", "editable": "edit", "edited": "edit", "editors": "editor",
    "saving": "save", "saved": "save", "changes": "change",
    "windows": "window", "documents": "document", "fields": "field",
    "views": "view", "keyboards": "keyboard", "menus": "menu", "buttons": "button",
}


def words(value):
    tokens = re.findall(r"[a-z0-9]+|[\\u3400-\\u9fff]+", value.casefold())
    return {INFLECTIONS.get(token, token) for token in tokens} - STOP'''
assert old in s
s=s.replace(old,new)
old='''        keywords = " ".join(entry["keywords"]).casefold()
        title = entry["title"].casefold()
        detail = (entry["applies_when"] + " " + " ".join(entry["review_actions"])).casefold()
        found = sorted(t for t in terms if t in keywords or t in title or t in detail)'''
new='''        keywords = words(" ".join(entry["keywords"]))
        title = words(entry["title"])
        detail = words(entry["applies_when"] + " " + " ".join(entry["review_actions"]))
        found = sorted(terms & (keywords | title | detail))'''
assert old in s
p.write_text(s.replace(old,new))
official=json.loads((E/"apple-official-http/index.json").read_text())
byurl={x["url"]:x for x in official}
indexp=D/"after/data/apple-guidance.json"
data=json.loads(indexp.read_text())
base="https://developer.apple.com/"
common=["multiline","text","editing","edit","editor","long","note","paragraph","write","多行","文字","編輯","多行文字編輯"]
def add(eid,title,platforms,framework,topics,keywords,applies,actions,path):
 u=base+path;response=byurl[u+".md"];assert response["http_status"]==200
 raw=Path(response["body_path"]).read_text()
 metadata=json.loads(re.match(r"\s*<!--\s*(\{.*?\})\s*-->",raw,re.S).group(1))
 assert eid not in {e["id"] for e in data["entries"]}
 data["entries"].append(dict(id=eid,title=title,platforms=platforms,framework=framework,topics=topics,keywords=keywords,applies_when=applies,review_actions=actions,source_url=u,reading_url=u+".md",verified_at=response["read_at"],source_availability=metadata.get("availability",[])))
add("text-views","Text views",["ios","ipados","macos"],"design",["input","text-views","components"],common,
 "Use for reading or editing complete multiline text, with selection and scrolling appropriate to the content.",
 ["Choose a text view for the complete note; preserve useful text selection, original paragraphs and line breaks.",
 "Read and edit at supported text sizes with the keyboard open; keep the current line and completion action reachable.",
 "Operate native text Undo/Redo and the product's saved-correction Undo/Redo through their actual commands."],
 "design/human-interface-guidelines/text-views")
for eid,title,platforms,framework,api,actions in [
 ("nstextview","AppKit multiline text editing",["macos"],"appkit","NSTextView",
 ["Read NSTextView and allowsUndo for the actual text control and supported SDK.",
 "Type a complete paragraph, replace a selection, and operate standard Edit-menu Undo and Redo in the focused text view.",
 "For document edits, use the document's UndoManager; save, change another record, return, Undo and Redo the intended correction."]),
 ("uitextview","UIKit multiline text editing",["ios","ipados"],"uikit","UITextView",
 ["Bind the complete text and retain native selection, keyboard and editing commands.",
 "Read UITextView's delegate and text-container behavior before changing storage or layout.",
 "Operate the full correction at supported text sizes with the keyboard visible, including Undo/Redo and return to the saved note."]),
 ("swiftui-texteditor","SwiftUI multiline text editing",["ios","ipados","macos"],"swiftui","TextEditor",
 ["Read TextEditor's current text and selection initializers against the deployment target.",
 "Keep the edited string, selection and focus associated with the same record through save and return.",
 "Use the environment UndoManager for supported app actions and preserve the text control's native Undo/Redo."])]:
 add(eid,title,platforms,framework,["input","text-views"],common+[api.lower(),"selection"],
     "Use "+api+" for complete multiline "+framework+" text editing and selection.",actions,"documentation/"+framework+"/"+api.lower())
add("undo-and-redo","Undo and redo",["ios","ipados","macos"],"design",["input","system","undo-and-redo"],
 ["undo","redo","reverse","revert","correction","saved","changes","復原","重做","撤銷"],
 "Use for reversible typing, document edits and committed product actions.",
 ["Identify the affected object and action in the existing Undo/Redo menu or tool group.",
 "Undo and Redo a saved correction; visit another record and return, retaining unrelated work and drafts.",
 "Keep standard shortcuts and gestures, and show each operation's result at the affected content."],
 "design/human-interface-guidelines/undo-and-redo")
data["reviewed_at"]=max(x["read_at"] for x in official)
indexp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
routep=D/"after/data/apple-frameworks.json";routes=json.loads(routep.read_text())
routes.update({
 "appkit":{"boundary":"AppKit owns native text views, Edit-menu commands, windows and document lifecycle. Use NSTextView for multiline text and the document or responder UndoManager for reversible changes.","review_actions":["Inspect NSTextView's allowsUndo and the actual responder/document UndoManager.","Operate native text Undo/Redo, then Undo/Redo a committed document correction through the standard Edit menu and shortcuts.","With two document windows, verify commands target the focused document; save, close and reopen the complete work."],"sources":[base+p for p in ["documentation/appkit/nstextview","documentation/appkit/nstextview/allowsundo","documentation/appkit/nsdocument/undomanager","documentation/foundation/undomanager"]]},
 "uikit":{"boundary":"UIKit text controls own native editing, selection and keyboard behavior. Use UITextView for multiline content and existing view-controller/responder state for the surrounding task.","review_actions":["Read UITextView and its delegate/text-container APIs against the installed SDK.","Use the existing keyboard layout guide and Dynamic Type settings; operate the last line and Save with the keyboard present.","Keep native Undo/Redo and selection while committing the complete value to its intended record, then return."],"sources":[base+p for p in ["documentation/uikit/uitextview","documentation/uikit/uikeyboardlayoutguide","documentation/uikit/scaling-fonts-automatically"]]},
 "swiftui":{"boundary":"SwiftUI owns view state, selection and navigation. Use TextEditor for multiline editing and the environment UndoManager for reversible actions supported by the native host.","review_actions":["Read TextEditor's binding and selection APIs against the deployment target.","Keep text, focus and selection associated with the record's stable identity while navigation adapts.","Operate native editing and committed-action Undo/Redo, then save, navigate away and return to the complete value."],"sources":[base+p for p in ["documentation/swiftui/texteditor","documentation/swiftui/environmentvalues/undomanager","documentation/swiftui/navigationsplitview"]]}
})
routep.write_text(json.dumps(routes,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"focused_entries":len(data["entries"]),"native_routes":[k for k in ("appkit","uikit","swiftui") if k in routes]}))
