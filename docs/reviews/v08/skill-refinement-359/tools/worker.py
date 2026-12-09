import sys,json,traceback,io,contextlib,pathlib,subprocess,os,time
ROOT=pathlib.Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
E=ROOT/"evidence/v08/skill-refinement-359"
A=ROOT/".artifacts/skill-refinement-359"
for p in (D,E,A,E/"worker-runs"): p.mkdir(parents=True,exist_ok=True)
children={}
print(json.dumps({"ready":True,"pid":os.getpid(),"task":"skill-refinement-359"}),flush=True)
for raw in sys.stdin:
    request=json.loads(raw)
    rid=request["id"]
    (E/"worker-input.jsonl").open("a").write(raw)
    capture=io.StringIO()
    error=None
    started=time.time()
    try:
        with contextlib.redirect_stdout(capture), contextlib.redirect_stderr(capture):
            exec(compile(request["code"],"worker:"+rid,"exec"),globals())
    except BaseException:
        error=traceback.format_exc()
        capture.write(error)
    out=capture.getvalue()
    record={"id":rid,"started":started,"finished":time.time(),"error":error,"output":out}
    (E/"worker-runs"/(rid+".json")).write_text(json.dumps(record,ensure_ascii=False,indent=2))
    print(json.dumps(record,ensure_ascii=False),flush=True)
print(json.dumps({"eof":True,"pid":os.getpid(),"children":{k:p.poll() for k,p in children.items()}}),flush=True)
