#!/usr/bin/env python3
"""Read saved downloads and rendered shopping lists from this group only."""
from pathlib import Path
from decimal import Decimal
import csv,json,re,sys
work=Path(__file__).resolve().parent
root=work.parent.parent
def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))
def save(name, val):
    (work / name).write_text(json.dumps(val,ensure_ascii=False,indent=2)+'\n',encoding="utf-8")
def rel(p):
    return str(p.relative_to(work))
frozen=read(root/"kitchen-expectations.json")
aliases=[a["alias"] for a in read(root/"comparison.json")["groups"][2]["entries"]]
inputs=[read(root/"original"/"samples"/(n+".json")) for n in frozen["initialPlan"]]+[read(root/"lime-egg.json")]
reference={r["id"]:r for r in inputs}
types={v["itemId"]+'|'+v["unit"]:(v["name"], v["variant"]) for r in inputs for v in r["ingredients"]}
header="itemId,name,variant,quantity,unit".split(",")
def parse_csv(p):
    stage=p.parent.name
    expected=frozen[{"backToOne":"initialTotals","undo":"initialTotals"}.get(stage,stage)]
    with p.open("r",encoding="utf-8-sig",errors="strict",newline="") as f:
        heading,*lines=list(csv.reader(f,strict=True))
    items={}
    diffs=[]
    if heading!=header:
        diffs.append(["header",heading])
    for row in lines:
        if len(row)!=5:
            diffs.append(["fields",row])
            continue
        item,name,variant,amount,unit=row
        key=item+"|"+unit
        if key in items: diffs.append(["duplicate",key])
        items[key]=amount
        if types.get(key)!=(name,variant): diffs.append(["identity",row])
        if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)?",amount) or key not in expected or Decimal(amount)!=Decimal(expected[key]):
            diffs.append(["amount",key,amount,expected.get(key)])
    for key in expected:
        if key not in items: diffs.append(["missing",key])
    stem=p.parent.parent.name
    txt=work/"operations"/p.parent.parent.parent.name/(stem+"-"+stage+".txt")
    ui=txt.read_text(encoding='utf-8')
    visible=re.findall(r'checkbox "([^"]+)"',ui)
    normalized=lambda text: re.sub(r'\s+','',text)
    needed=[normalized("".join(types[k])+format(Decimal(n),"f")+k.split("|")[1]) for k,n in expected.items()]
    missing=[n for n in needed if n not in [normalized(label) for label in visible]]
    return {"file":rel(p),"header":heading,"rows":len(lines),"amounts":items,"differences":diffs,"rendered":rel(txt),"labels":visible,"missingLabels":missing}
def parse_json(p):
    data=read(p)
    if p.parent.name=="recipe":
        return {"file":rel(p),"allOriginalFields":data==reference["egg-rice"],"recipe":data}
    recipes={v["id"]:v for v in data["recipes"]}
    plan=({k:data['portions'][k] for k in data["plan"]} if "portions" in data else {v["id"]:v["servings"] for v in data["plan"]})
    return {"file":rel(p),"active":data["activeId"],"plan":plan,"yields":{k:v["servings"] for k,v in recipes.items()},
            "allOriginalFields":recipes==reference and len(data["recipes"])==len(reference),
            "correctPlan":plan==frozen["initialPlan"] and len(data['plan'])==4,"correctActive":data["activeId"]=="egg-rice"}
def read_portions(txt):
    raw=txt.read_text(encoding="utf-8")
    result={}
    for n in inputs:
        name=n["title"]
        m=(re.search(r'spinbutton "'+name+r'[^"]*": "(\d+)"',raw)
            or re.search(r'button "'+name+r'(?: 原方 [0-9]+ 份)? ([0-9]+) 份"',raw))
        if m: result[n["id"]]=int(m.group(1))
    return result
def reopened():
    for alias in aliases:
        trial="run2" if alias=="V10" and (work/"operations"/"run2"/"V10-1440x900-reopened.txt").exists() else "run1"
        for w,h in read(root/"review.json")["viewports"]:
            key=f"{alias}-{w}x{h}"
            f=work/"operations"/trial/(key+"-reopened.txt")
            all_dishes=f.with_name(key+"-reopened-plan.txt")
            if all_dishes.exists(): f=all_dishes
            want=dict(frozen["initialPlan"])
            if w<800: want.update({"egg-rice":3,"lime-egg":1})
            actual=read_portions(f)
            yield {"file":rel(f),"expected":want,"actual":actual,"matches":actual==want}
if __name__=="__main__":
    d=work/"downloads"
    report={"csv":[parse_csv(p) for p in sorted(d.glob("*/*/*/*.csv"))],
            "json":[parse_json(p) for p in sorted(d.glob("*/*/*/*.json"))],
            "reopened":list(reopened())}
    save("parsed.json",report)
    print("CSV",len(report['csv']),"JSON",len(report['json']),"reopened",len(report['reopened']))
    for v in report["csv"]:
        if v["differences"] or v["missingLabels"] or len(v['labels'])!=v['rows']:
            print(v["file"],v["differences"],v["missingLabels"],len(v["labels"]))
    for v in report["json"]: print(v['file'],v['allOriginalFields'],v.get('correctPlan','-'),v.get('correctActive','-'))
    for v in report["reopened"]:
        if not v["matches"]: print(v)

