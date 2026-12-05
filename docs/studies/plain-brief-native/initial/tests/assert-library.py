"""Compare the actual Simulator JSON with the text authored through XCUITest."""
import json
import pathlib
import sys

actual_path, expected_path = map(pathlib.Path, sys.argv[1:3])
actual = json.loads(actual_path.read_text())
expected = json.loads(expected_path.read_text())
checks = []

def equal(label, value, intended):
    ok = value == intended
    checks.append({"check": label, "passed": ok})
    if not ok:
        raise AssertionError(label)

try:
    equal("One authored exhibition", len(actual["visits"]), 1)
    visit = actual["visits"][0]
    equal("Full mixed-language exhibition title", visit["title"], expected["visitTitle"])
    equal("Corrected venue", visit["venue"], expected["correction"])
    equal("Complete exhibition prose", visit["note"], expected["visitBody"])
    equal("One linked work", len(visit["works"]), 1)
    work = visit["works"][0]
    equal("Full mixed-language work title", work["title"], expected["workTitle"])
    equal("Artist", work["artist"], expected["artist"])
    equal("Complete work prose and both authored continuations", work["note"],
          expected["workBody"] + expected["draftContinuation"] + expected["largeContinuation"])
    equal("Completed draft removed", actual["drafts"], [])
    equal("Cleared query retained", actual["query"], "")
    equal("Selected exhibition retained", actual["path"][0]["visit"]["_0"], visit["id"])
    equal("Selected linked work retained", actual["path"][1]["work"]["work"], work["id"])
    equal("Selected work parent retained", actual["path"][1]["work"]["visit"], visit["id"])
except (AssertionError, KeyError, IndexError) as error:
    print(json.dumps({"source": str(actual_path), "checks": checks, "error": str(error)}, ensure_ascii=False, indent=2))
    raise SystemExit(1)
print(json.dumps({"source": str(actual_path), "checks": checks}, ensure_ascii=False, indent=2))
