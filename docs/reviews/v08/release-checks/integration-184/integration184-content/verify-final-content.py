from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import ast, datetime, json, re, subprocess

R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/release-checks/integration-184/integration184-content"
E=R/"evidence/v08/release-checks/integration-184/integration184-content"
FILES=["README.md","README.zh-TW.md","docs/reviews/v08/README.md","docs/compare/index.html","docs/evidence/index.html","docs/llms.txt"]
SOURCES=["atlas-cold-161/phase1-report.md","kanso-cold-169/phase1-sealed.md","ordinary-cold-172/report-phase1.md","ordinary-cold-180/phase1-report.md","release-checks/integration-171/final-report.md","release-checks/integration-168/README.md","release-checks/integration-181/README.md","ordinary-evolution-182/report.md"]

class HTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[];self.ids=[];self.structured=[];self.in_json=False;self.json_text=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        self.links.extend(v for k,v in attrs if k in {"href","src"} and v)
        if a.get("id"):self.ids.append(a["id"])
        if tag=="script" and a.get("type")=="application/ld+json":self.in_json=True;self.json_text=""
    def handle_data(self,data):
        if self.in_json:self.json_text+=data
    def handle_endtag(self,tag):
        if tag=="script" and self.in_json:
            self.structured.append(json.loads(self.json_text));self.in_json=False

def refs(text, suffix):
    if suffix==".html":
        p=HTML();p.feed(text);return p.links
    return re.findall(r"!?\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)",text)

result={"at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"files":[],"missing":[],"historicalBenchmarks":[],"structuredData":[]}
for name in FILES:
    p=R/name;before=(E/"preimages"/name).read_text();after=p.read_text()
    assert (E/"postimages"/name).read_bytes()==p.read_bytes(),name
    oldrefs=set(refs(before,p.suffix));newrefs=set(refs(after,p.suffix))
    assert oldrefs<=newrefs,(name,oldrefs-newrefs)
    assert not any("atlas-cold-176/" in u for u in newrefs),name
    assert "ordinary-cold-180/phase1-report.md" in after and "ordinary-cold-172/report-phase1.md" in after,name
    assert "165 source" in after and re.search(r"Kanso\s*168",after),name
    assert "97.5" in after and "98.5" in after and "469" in after,name
    rows=re.findall(r"<tr\b[^>]*>.*?</tr>",before,re.S) if p.suffix==".html" else re.findall(r"^\|.*\|$",before,re.M)
    context_changes={
      "README.md":{
        "| Product | Current implemented gain | Inspect |":"| Product | Gain at the recorded stage | Inspect |",
        "Evolution153 is deployed:":"Evolution153 was deployed:",
        "Evolution155 is deployed:":"Evolution155 was deployed:",
        "| Most recently independently operated input | Original score | Reviewer’s judgment |":"| Earlier independently operated input | Original score | Reviewer’s judgment |"},
      "README.zh-TW.md":{
        "| 產品 | 目前實作的改善 | 證據 |":"| 產品 | 該階段實作的改善 | 證據 |",
        "Evolution153 已上線：":"Evolution153 當時已上線：",
        "Evolution155 已上線：":"Evolution155 當時已上線：",
        "| 最近一次獨立操作的版本 | 原始分數 | Reviewer 的判斷 |":"| 較早獨立操作的版本 | 原始分數 | Reviewer 的判斷 |"}}
    mapped_rows=[]
    for row in rows:
        changed=row
        for old,new in context_changes.get(name,{}).items():changed=changed.replace(old,new)
        mapped_rows.append(changed)
    assert all(row in after for row in mapped_rows),(name,[row for row in mapped_rows if row not in after])
    checked=[]
    for ref in sorted(newrefs):
        parts=urlsplit(ref);local=None
        prefix="/susuky/productive-ui/blob/main/"
        if parts.netloc=="github.com" and parts.path.startswith(prefix):local=R/unquote(parts.path[len(prefix):])
        elif not parts.scheme and not parts.netloc and parts.path:local=(p.parent/unquote(parts.path)).resolve()
        if local is not None:
            ok=local.exists();checked.append({"ref":ref,"path":str(local.relative_to(R)) if local.is_relative_to(R) else str(local),"exists":ok})
            if not ok:result["missing"].append({"file":name,"ref":ref})
    result["files"].append({"path":name,"preimageBytes":len(before.encode()),"postimageBytes":len(after.encode()),"postimageMatches":True,"allOriginalLinksRetained":True,"originalTableRowsRetained":len(rows),"no176PublicLink":True,"cold169LabelsActual168Source165":True,"checkedLocalLinks":checked})
    if p.suffix==".html":
        old=HTML();old.feed(before);new=HTML();new.feed(after)
        assert len(new.ids)==len(set(new.ids)),name
        assert len(old.structured)==len(new.structured)==1,name
        a=old.structured[0];b=new.structured[0]
        assert set(a)==set(b),name
        assert b["citation"][:len(a["citation"])]==a["citation"],name
        expected=["https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/"+s for s in SOURCES]
        assert all(url in b["citation"] for url in expected),name
        for key in a:
            if key not in {"citation","dateModified"}:assert a[key]==b[key],(name,key)
        if "dateModified" in b:assert b["dateModified"]=="2026-12-07",name
        result["structuredData"].append({"path":name,"jsonParses":True,"originalFieldSetRetained":True,"originalCitationCount":len(a["citation"]),"finalCitationCount":len(b["citation"]),"allOriginalCitationsRetainedInOrder":True,"eightCurrentReportsAdded":expected,"dateModified":b.get("dateModified"),"uniqueIds":True})
        sections=re.findall(r"<section\b[^>]*>.*?</section>",before,re.S)
        headings=["New first outputs, judged anonymously.","The original, shared task."] if "compare" in name else ["Read the original comparison."]
        for heading in headings:
            matches=[s for s in sections if heading in s]
            assert len(matches)==1 and matches[0] in after,(name,heading)
            result["historicalBenchmarks"].append({"path":name,"section":heading,"entireOriginalSectionUnchanged":True})
review_old=(E/"preimages/docs/reviews/v08/README.md").read_text()
review_new=(R/"docs/reviews/v08/README.md").read_text()
tail=review_old[review_old.index("## Earlier ordinary product review and canonical integration130"):]
assert review_new.endswith(tail)
result["reviewRegisterHistoricalTailUnchanged"]=True
for name in ["update-six-entries.py","verify-public-layout.py","verify-final-content.py"]:
    ast.parse((D/name).read_text(),filename=name)
result["pythonSyntaxFiles"]=3
result["caseReports"]=[{"path":p,"exists":(R/p).exists()} for p in ["docs/cases/products/training-atlas/v08/iteration-171/README.md","docs/cases/products/kanso/v08/iteration-165/README.md"]]
assert all(v["exists"] for v in result["caseReports"])
result["df"]=subprocess.check_output(["df","-P","/"],text=True)
assert int(result["df"].splitlines()[-1].split()[-2].strip("%"))<80
assert not result["missing"]
result["passed"]=True
(E/"final-content-and-link-checks.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"passed":True,"files":len(FILES),"localLinks":sum(len(f["checkedLocalLinks"]) for f in result["files"]),"originalRows":sum(f["originalTableRowsRetained"] for f in result["files"]),"historicalBenchmarkSections":len(result["historicalBenchmarks"]),"jsonLd":len(result["structuredData"]),"syntaxFiles":3}))
