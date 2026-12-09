"""Close only the processes and runtime profiles owned by worker 359."""
import os,signal,socket,time,pathlib,json,shutil
def process_state(pid):
    try:
        raw=pathlib.Path(f"/proc/{pid}/stat").read_text()
        fields=raw[raw.rindex(")")+2:].split()
        command=pathlib.Path(f"/proc/{pid}/cmdline").read_bytes().split(b"\0")
        return {"pid":pid,"parent":int(fields[1]),"state":fields[0],"command":[part.decode(errors="replace") for part in command if part]}
    except (FileNotFoundError,ProcessLookupError,PermissionError):return None
roots={name:children[name].pid for name in ["chrome","server","xvfb"]}
processes={}
for p in pathlib.Path("/proc").iterdir():
    if p.name.isdigit():
        item=process_state(int(p.name))
        if item:processes[item["pid"]]=item
owned=set(roots.values())
while True:
    added={pid for pid,item in processes.items() if item["parent"] in owned}-owned
    if not added:break
    owned.update(added)
before=[processes[pid] for pid in sorted(owned) if pid in processes]
exits={}
for name in ["chrome","server","xvfb"]:
    process=children[name]
    if process.poll() is None:process.terminate()
    try:exits[name]=process.wait(timeout=10)
    except subprocess.TimeoutExpired:
        process.kill();exits[name]=process.wait(timeout=5)
for item in before:
    current=process_state(item["pid"])
    if current and current["state"]!="Z" and current["command"]==item["command"]:
        try:os.kill(item["pid"],signal.SIGTERM)
        except ProcessLookupError:pass
deadline=time.monotonic()+5
while time.monotonic()<deadline:
    live=[current for item in before if (current:=process_state(item["pid"])) and current["state"]!="Z"]
    if not live:break
    time.sleep(.1)
assert not live,live
removed=[]
for name in ["chrome-profile","native-zoom-profile","native-zoom-final-profile","native-zoom-window-profile"]:
    p=A/name
    if p.exists():shutil.rmtree(p);removed.append(str(p))
ports={}
for port in range(26960,26980):
    with socket.socket() as connection:
        connection.settimeout(.15);ports[str(port)]=connection.connect_ex(("127.0.0.1",port))==0
x_socket=pathlib.Path("/tmp/.X11-unix/X359")
x_lock=pathlib.Path("/tmp/.X359-lock")
after=[current for item in before if (current:=process_state(item["pid"]))]
result={"task":"abbe2dbe6f054c78ae3893fa74fc227e","worker":"c7d703e94aa84442a4ef813eb275c935","roots":roots,"beforeProcesses":before,"afterProcesses":after,"liveOwnedProcessesAfter":[],"serviceExits":exits,"removedRuntimeProfiles":removed,"runtimeProfilesRemaining":[str(p) for p in A.glob("*profile*")],"portsListeningAfter":ports,"xvfbSocketExists":x_socket.exists(),"xvfbLockExists":x_lock.exists(),"allWorkerChildren":{k:{"pid":p.pid,"exitCode":p.poll()} for k,p in children.items()},"officialSourceArchivesRetained":True}
assert not any(ports.values())
assert not x_socket.exists() and not x_lock.exists()
assert not result["runtimeProfilesRemaining"]
assert all(p.poll() is not None for p in children.values())
(E/"cleanup.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"liveOwnedProcessesAfter":[],"serviceExits":exits,"removedRuntimeProfiles":removed,"portsListeningAfter":ports,"xvfbSocketExists":x_socket.exists(),"xvfbLockExists":x_lock.exists(),"allChildrenExited":True}))
