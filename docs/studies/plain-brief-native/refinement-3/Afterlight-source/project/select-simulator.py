import json, pathlib, re, sys
out = pathlib.Path(sys.argv[1])
devices = json.loads((out / "available-devices.json").read_text())["devices"]
runtime_keys = sorted((k for k in devices if ".iOS-" in k), key=lambda k: tuple(map(int, re.findall(r"\d+", k))), reverse=True)
for runtime in runtime_keys:
    phones = [d for d in devices[runtime] if d.get("isAvailable") and d["name"].startswith("iPhone")]
    if phones:
        regular = [d for d in phones if all(x not in d["name"] for x in ["Pro", "Max", "Plus", "Air"])]
        chosen = sorted(regular or phones, key=lambda d: d["name"])[0]
        (out / "device-udid.txt").write_text(chosen["udid"] + "\n")
        (out / "selected-device.json").write_text(json.dumps({"runtime": runtime, **chosen}, indent=2) + "\n")
        print(json.dumps({"runtime": runtime, **chosen}, indent=2))
        break
else:
    raise SystemExit("No available iPhone Simulator was reported by simctl")
