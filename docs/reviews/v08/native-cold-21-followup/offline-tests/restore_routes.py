import datetime, json, pathlib, subprocess, sys, time
config = pathlib.Path(sys.argv[1])
delay = float(sys.argv[2])
print("SCHEDULED", datetime.datetime.now(datetime.timezone.utc).isoformat(), "delay", delay, flush=True)
time.sleep(delay)
data = json.loads(config.read_text())
print("RESTORE_START", datetime.datetime.now(datetime.timezone.utc).isoformat(), flush=True)
for item in data:
    result = subprocess.run(item["restore"], capture_output=True, text=True)
    print(json.dumps({"command": item["restore"], "exit":result.returncode,
                      "stdout":result.stdout,"stderr":result.stderr}), flush=True)
print("RESTORE_END", datetime.datetime.now(datetime.timezone.utc).isoformat(), flush=True)
