import datetime, http.server, json, os, pathlib, re, subprocess, sys, threading, time
out = pathlib.Path("followup21-output")
routes = []
for family in ["inet", "inet6"]:
    r = subprocess.run(["route","-n","get","-" + family,"default"],capture_output=True,text=True)
    (out / ("route-before-" + family + ".txt")).write_text(r.stdout + r.stderr)
    if r.returncode == 0:
        gateway = re.search(r"gateway:\s*(\S+)", r.stdout)
        if gateway:
            routes.append({"remove":["sudo","route","-n","delete","-" + family,"default"],
                "restore":["sudo","route","-n","add","-" + family,"default",gateway.group(1)]})
config = out / "route-restore-commands.json"
config.write_text(json.dumps(routes, indent=2))
if not routes: raise RuntimeError("No default route recorded; offline manipulation not attempted")
timer = None
timer_log = None
started = False
restored = False
def restore():
    global restored
    if not started or restored: return
    result = []
    for route in routes:
        r = subprocess.run(route["restore"],capture_output=True,text=True)
        result.append({"command":route["restore"],"exit":r.returncode,"stdout":r.stdout,"stderr":r.stderr})
    (out / "direct-restore.json").write_text(json.dumps(result,indent=2))
    (out / "offline-window-end.txt").write_text(str(datetime.datetime.now(datetime.timezone.utc)))
    if timer and timer.poll() is None: timer.terminate()
    if timer_log: timer_log.close()
    restored = True
class Control(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        global timer, timer_log, started
        try:
            if self.path == "/begin":
                if started: raise RuntimeError("Offline window already began")
                timer_log = (out / "automatic-restore.log").open("w")
                timer = subprocess.Popen(["python3",str(pathlib.Path(__file__).with_name("restore_routes.py")),
                    str(config),"90"],start_new_session=True,stdin=subprocess.DEVNULL,
                    stdout=timer_log,stderr=subprocess.STDOUT)
                for _ in range(30):
                    if "SCHEDULED" in (out / "automatic-restore.log").read_text(): break
                    time.sleep(0.1)
                else: raise RuntimeError("Independent restore did not acknowledge scheduling")
                (out / "automatic-restore-scheduled.txt").write_text("pid=" + str(timer.pid) + "\n" + str(datetime.datetime.now(datetime.timezone.utc)))
                started = True
                removed = []
                for route in routes:
                    r = subprocess.run(route["remove"],capture_output=True,text=True)
                    removed.append({"command":route["remove"],"exit":r.returncode,"stdout":r.stdout,"stderr":r.stderr})
                    if r.returncode: raise RuntimeError("Route removal failed")
                (out / "route-removal.json").write_text(json.dumps(removed,indent=2))
                (out / "offline-window-start.txt").write_text(str(datetime.datetime.now(datetime.timezone.utc)))
                for family in ["inet","inet6"]:
                    r = subprocess.run(["route","-n","get","-" + family,"default"],capture_output=True,text=True)
                    (out / ("route-off-" + family + ".txt")).write_text(r.stdout + r.stderr)
            elif self.path == "/end": restore()
            else:
                self.send_error(404); return
            self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
        except Exception as e:
            (out / "control-error.txt").write_text(repr(e))
            self.send_error(500,str(e))
    def log_message(self, fmt, *args):
        print("LOCAL_CONTROL",datetime.datetime.now(datetime.timezone.utc),fmt % args,flush=True)
server = http.server.ThreadingHTTPServer(("127.0.0.1",49731),Control)
threading.Thread(target=server.serve_forever,daemon=True).start()
base = ["xcodebuild","test-without-building","-project",os.environ["RUNNER_TEMP"] + "/followup21-project/Afterlight.xcodeproj",
    "-scheme","Afterlight","-destination","platform=iOS Simulator,id=" + os.environ["UDID"],
    "-derivedDataPath",os.environ["RUNNER_TEMP"] + "/followup21-derived","-parallel-testing-enabled","NO",
    "-resultBundlePath",str(out / "Offline.xcresult"),"CODE_SIGNING_ALLOWED=NO"]
status = 1
try:
    with (out / "Offline-test.log").open("w") as f:
        process = subprocess.Popen(base,stdout=f,stderr=subprocess.STDOUT)
        try: status = process.wait(timeout=420)
        except subprocess.TimeoutExpired:
            process.terminate()
            (out / "native-timeout.txt").write_text("Native test process exceeded 420 seconds; Internet outage is independently limited to 90 seconds.")
finally:
    restore()
    server.shutdown()
    for attempt in range(6):
        probe = subprocess.run(["curl","--connect-timeout","3","--max-time","5","-I","https://www.apple.com/"],capture_output=True,text=True)
        (out / "restored-network-probe.txt").write_text("exit=" + str(probe.returncode) + "\n" + probe.stdout + probe.stderr)
        if probe.returncode == 0: break
        time.sleep(1)
print((out / "Offline-test.log").read_text(),flush=True)
(out / "offline-test-exit.txt").write_text(str(status))
sys.exit(status)
