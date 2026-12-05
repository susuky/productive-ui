import os, pathlib, subprocess, sys
out = pathlib.Path("cold21-output")
(out / "network-condition.txt").write_text("Host networking left enabled for this native journey.\n")
base = ["xcodebuild", "test-without-building",
        "-project", os.environ["RUNNER_TEMP"] + "/cold21-project/Afterlight.xcodeproj",
        "-scheme", "Afterlight", "-destination", "platform=iOS Simulator,id=" + os.environ["UDID"],
        "-derivedDataPath", os.environ["RUNNER_TEMP"] + "/cold21-derived",
        "-parallel-testing-enabled", "NO", "CODE_SIGNING_ALLOWED=NO"]
results = {}
for mode, test, size in [("Normal", "test10OriginalJourney", "large"),
                         ("Large", "test20LargeReading", "accessibility-extra-extra-extra-large")]:
    setting = subprocess.run(["xcrun", "simctl", "ui", os.environ["UDID"], "content_size", size],
                             capture_output=True, text=True)
    (out / (mode + "-text-size.txt")).write_text(size + "\n" + setting.stdout + setting.stderr)
    with (out / (mode + "-test.log")).open("w") as f:
        process = subprocess.Popen(base + ["-only-testing:AfterlightUITests/Cold21UITests/" + test,
            "-resultBundlePath", str(out / (mode + ".xcresult"))],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for line in process.stdout:
            f.write(line); f.flush(); print(line, end="", flush=True)
        results[mode] = process.wait()
    print(mode, "test exit", results[mode], flush=True)
(out / "test-exit-codes.txt").write_text(str(results))
sys.exit(0 if all(x == 0 for x in results.values()) else 1)
