import json, os, pathlib, subprocess, sys, time
out = pathlib.Path("cold21-output")
def call(args):
    return subprocess.run(args, capture_output=True, text=True)
listed = call(["networksetup", "-listallnetworkservices"])
(out / "network-services-before.txt").write_text(listed.stdout + listed.stderr)
services = []
for name in listed.stdout.splitlines()[1:]:
    if name and not name.startswith("*"):
        state = call(["networksetup", "-getnetworkserviceenabled", name])
        if state.stdout.strip() == "Enabled":
            services.append(name)
(out / "offline-services.json").write_text(json.dumps(services))
results = {}
try:
    for name in services:
        r = call(["sudo", "networksetup", "-setnetworkserviceenabled", name, "off"])
        if r.returncode: raise RuntimeError(r.stderr)
    after = call(["networksetup", "-listallnetworkservices"])
    (out / "network-services-off.txt").write_text(after.stdout + after.stderr)
    probe = call(["curl", "--connect-timeout", "4", "--max-time", "8", "-I", "https://www.apple.com/"])
    (out / "offline-probe.txt").write_text("exit=" + str(probe.returncode) + "\n" + probe.stdout + probe.stderr)
    if probe.returncode == 0: raise RuntimeError("Network-off environment was not achieved")
    base = ["xcodebuild", "test-without-building",
            "-project", os.environ["RUNNER_TEMP"] + "/cold21-project/Afterlight.xcodeproj",
            "-scheme", "Afterlight", "-destination", "platform=iOS Simulator,id=" + os.environ["UDID"],
            "-derivedDataPath", os.environ["RUNNER_TEMP"] + "/cold21-derived",
            "-parallel-testing-enabled", "NO", "CODE_SIGNING_ALLOWED=NO"]
    for mode, test, size in [("Normal", "test10OriginalJourney", "large"),
                             ("Large", "test20LargeReading", "accessibility-extra-extra-extra-large")]:
        r = call(["xcrun", "simctl", "ui", os.environ["UDID"], "content_size", size])
        (out / (mode + "-text-size.txt")).write_text(size + "\n" + r.stdout + r.stderr)
        if r.returncode: raise RuntimeError(r.stderr)
        with (out / (mode + "-test.log")).open("w") as f:
            process = subprocess.Popen(base + ["-only-testing:AfterlightUITests/Cold21UITests/" + test,
                "-resultBundlePath", str(out / (mode + ".xcresult"))], stdout=f, stderr=subprocess.STDOUT)
            results[mode] = process.wait()
        print(mode, "test exit", results[mode], flush=True)
finally:
    restored = {}
    for name in services:
        r = call(["sudo", "networksetup", "-setnetworkserviceenabled", name, "on"])
        restored[name] = {"exit": r.returncode, "stdout": r.stdout, "stderr": r.stderr}
    (out / "network-restored.json").write_text(json.dumps(restored, indent=2))
    (out / "test-exit-codes.json").write_text(json.dumps(results, indent=2))
sys.exit(0 if len(results) == 2 and all(x == 0 for x in results.values()) else 1)
