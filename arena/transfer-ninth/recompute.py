#!/usr/bin/env python3
"""Recompute the frozen ninth study from preserved, anonymous first judgments."""
from collections import Counter
from datetime import datetime
from itertools import combinations
from pathlib import Path
import json
import statistics

ROOT = Path(__file__).resolve().parent
load = lambda p: json.loads(p.read_text())
protocol = load(ROOT / "protocol.json")
mapping = load(ROOT / "identity-reveal.json")
assert len(mapping) == protocol["plannedSubmissions"] == 36
raw_core_counts = Counter()
conditions = protocol["conditions"]
tasks = protocol["tasks"]
metrics = ("visual", "ease", "overall")
others = [c for c in conditions if c != "candidate"]
prefixes = {"warp": "W", "translate": "T", "svg": "S"}
empty = lambda: dict(wins=0, ties=0, losses=0, unobserved=0, plannedPairs=0)
preference = {m: {c: empty() for c in others} for m in metrics}
by_task = {t: {m: {c: empty() for c in others} for m in metrics} for t in tasks}
functions = {t: {c: {
    "passed": 0, "failed": 0, "blocked": 0, "unobserved": 0, "total": 0,
    "perCheck": {f"{prefixes[t]}{i:02}": Counter() for i in range(1, 13)},
    "workingSeconds": [], "elapsedSeconds": [], "majorDataLoss": []
} for c in conditions} for t in tasks}
pairs = []
all_condition_pairs = []
all_checks = []
timing = []
review_sources = []
viewport_observations = []

def ordering(value, aliases):
    if isinstance(value, dict):
        value = value["order"]
    assert isinstance(value, list), "Ordering must be an array."
    flattened = [x for tier in value for x in tier]
    assert len(flattened) == len(set(flattened)), "An alias appeared twice in an ordering."
    assert set(flattened) <= set(aliases), "Ordering contains an unknown alias."
    return {alias: i for i, tier in enumerate(value) for alias in tier}

def result(order, a, b, unknown):
    if a not in order or b not in order:
        return "unobserved"
    if any(set(p) == {a, b} for p in unknown):
        return "unobserved"
    if order[a] == order[b]:
        return "ties"
    return "wins" if order[a] < order[b] else "losses"

def elapsed(delivery):
    start = delivery.get("startedAt")
    end = delivery.get("endedAt", delivery.get("completedAt"))
    if not start or not end:
        return None
    try:
        value = (datetime.fromisoformat(end.replace("Z", "+00:00")) -
                 datetime.fromisoformat(start.replace("Z", "+00:00"))).total_seconds()
        return value if value >= 0 else None
    except (ValueError, TypeError):
        return None

for task in tasks:
    for rep in range(1, 4):
        group = [r for r in mapping if r["task"] == task and r["repetition"] == rep]
        assert len(group) == 4 and {r["condition"] for r in group} == set(conditions)
        aliases = {r["alias"] for r in group}
        folder = ROOT / "reviews" / task / f"group-{rep}"
        visual = load(folder / "visual.json")
        ranks = load(folder / "rankings.json")
        rank_values = {m: ranks[m + "Order"] if m + "Order" in ranks else ranks[m] for m in ("ease", "overall")}
        observed = load(folder / "results.json")
        assert observed["task"] == task and observed["group"] == rep
        products = {p["alias"]: p for p in observed["products"]}
        assert set(products) == aliases and len(observed["products"]) == 4
        review_sources.append(str(folder.relative_to(ROOT)))
        orders = {"visual": ordering(visual["order"], aliases)}
        for metric in ("ease", "overall"):
            orders[metric] = ordering(rank_values[metric], aliases)
        unknown = {"visual": visual.get("unobservedPairs", [])}
        root_unknown = ranks.get("unobservedPairs", {})
        for metric in ("ease", "overall"):
            nested = rank_values[metric].get("unobservedPairs", []) if isinstance(rank_values[metric], dict) else []
            unknown[metric] = (root_unknown.get(metric, []) if isinstance(root_unknown, dict) else root_unknown) + nested
        for left_condition, right_condition in combinations(conditions, 2):
            left = next(r["alias"] for r in group if r["condition"] == left_condition)
            right = next(r["alias"] for r in group if r["condition"] == right_condition)
            for metric in metrics:
                all_condition_pairs.append(dict(task=task, repetition=rep, metric=metric,
                    leftCondition=left_condition, rightCondition=right_condition,
                    leftAlias=left, rightAlias=right,
                    resultForLeft=result(orders[metric], left, right, unknown[metric]),
                    source=str(folder.relative_to(ROOT))))
        candidate = next(r["alias"] for r in group if r["condition"] == "candidate")
        for other in others:
            alias = next(r["alias"] for r in group if r["condition"] == other)
            for metric in metrics:
                verdict = result(orders[metric], candidate, alias, unknown[metric])
                for bucket in (preference[metric][other], by_task[task][metric][other]):
                    bucket[verdict] += 1
                    bucket["plannedPairs"] += 1
                pairs.append(dict(task=task, repetition=rep, metric=metric,
                    candidate=candidate, comparison=alias, condition=other,
                    result=verdict, source=str(folder.relative_to(ROOT))))
        expected = {f"{prefixes[task]}{i:02}" for i in range(1, 13)}
        for row in group:
            product = products[row["alias"]]
            checks = product["checks"]
            assert len(checks) == 12 and {c["id"] for c in checks} == expected, (row["alias"], "fixed checks")
            target = functions[task][row["condition"]]
            for check in checks:
                status = {"passed": "pass", "failed": "fail"}.get(check["status"], check["status"])
                assert status in {"pass", "fail", "blocked", "unobserved"}
                raw_core_counts[status] += 1
                original = dict(status=status, observation=check.get("observation", ""),
                    evidence=check.get("evidence", []),
                    source=str((folder / "results.json").relative_to(ROOT)))
                effective = dict(original)
                observations = check.get("designatedViewportObservations", [])
                required = protocol["viewports"]
                required = {tuple(v) for v in required}
                observed_sizes = set()
                for observation in observations:
                    viewport = observation["viewport"]
                    size = tuple(map(int, viewport.split("x"))) if isinstance(viewport, str) else tuple(viewport)
                    assert size not in observed_sizes, (row["alias"], check["id"], "duplicate viewport")
                    observed_sizes.add(size)
                    observed_status = {"passed": "pass", "failed": "fail"}.get(observation["status"], observation["status"])
                    assert observed_status in {"pass", "fail", "blocked", "unobserved"}
                    if status == "pass":
                        assert observed_status == "pass", (row["alias"], check["id"], "core pass with incomplete viewport")
                    if observed_status == "fail":
                        assert status == "fail", (row["alias"], check["id"], "viewport failure must fail the core item")
                    viewport_observations.append(dict(id=row["id"], alias=row["alias"], task=task,
                        condition=row["condition"], repetition=rep, check=check["id"], viewport=list(size),
                        status=observed_status, observation=observation.get("observation", ""),
                        evidence=observation.get("evidence", []), source=original["source"]))
                assert observed_sizes == required, (row["alias"], check["id"], observed_sizes, required)
                viewport_statuses = [{"passed": "pass", "failed": "fail"}.get(o["status"], o["status"]) for o in observations]
                if "fail" in viewport_statuses:
                    assert status == "fail", (row["alias"], check["id"], "an observed failure fails the core")
                elif all(s == "pass" for s in viewport_statuses):
                    assert status == "pass", (row["alias"], check["id"], "three passes require an observed core pass")
                else:
                    assert status in {"blocked", "unobserved"}, (row["alias"], check["id"], "unresolved viewports are not an observed failure")
                status = effective["status"]
                field = {"pass": "passed", "fail": "failed"}.get(status, status)
                target[field] += 1
                target["total"] += 1
                target["perCheck"][check["id"]][field] += 1
                all_checks.append(dict(id=row["id"], alias=row["alias"], task=task,
                    condition=row["condition"], repetition=rep, check=check["id"], **effective))
            loss = product.get("majorDataLoss", {})
            if isinstance(loss, list):
                if loss:
                    target["majorDataLoss"].append(dict(id=row["id"], alias=row["alias"], observed=True, observations=loss))
            elif loss.get("observed"):
                target["majorDataLoss"].append(dict(id=row["id"], alias=row["alias"], **loss))
            delivery = load(ROOT / "firsts" / row["id"] / "delivery.json")
            seconds = delivery.get("observedWorkingSeconds")
            full = elapsed(delivery)
            if isinstance(seconds, (float, int)) and seconds >= 0:
                target["workingSeconds"].append(seconds)
            if full is not None:
                target["elapsedSeconds"].append(full)
            timing.append(dict(id=row["id"], startedAt=delivery.get("startedAt"),
                endedAt=delivery.get("endedAt", delivery.get("completedAt")),
                elapsedSeconds=full, workingSeconds=seconds,
                observedQueueSeconds=delivery.get("observedQueueSeconds"),
                actualTokens=None, costUSD=None,
                source=f"firsts/{row['id']}/delivery.json"))

regressions = []
unresolved_comparisons = []
confirmed_all_fail = []
for task in tasks:
    for check in sorted(functions[task]["release"]["perCheck"]):
        release = functions[task]["release"]["perCheck"][check]["passed"]
        candidate = functions[task]["candidate"]["perCheck"][check]["passed"]
        if candidate < release:
            regressions.append(dict(task=task, check=check, candidate=candidate, release=release))
        observed = {}
        for condition in ("release", "candidate"):
            counts = functions[task][condition]["perCheck"][check]
            observed[condition] = counts["passed"] + counts["failed"]
            if observed[condition] == 0:
                unresolved_comparisons.append(dict(task=task, check=check, condition=condition,
                    passed=counts["passed"], failed=counts["failed"],
                    blocked=counts["blocked"], unobserved=counts["unobserved"]))
        if release == candidate == 0 and all(observed.values()):
            confirmed_all_fail.append(dict(task=task, check=check, observedAttempts=observed))

    for condition in conditions:
        f = functions[task][condition]
        assert f["total"] == 36
        f["medianWorkingSeconds"] = statistics.median(f["workingSeconds"]) if f["workingSeconds"] else None
        f["medianElapsedSeconds"] = statistics.median(f["elapsedSeconds"]) if f["elapsedSeconds"] else None
        f["observedTimeCount"] = len(f["workingSeconds"])
        for check, counts in f["perCheck"].items():
            f["perCheck"][check] = {s: counts[s] for s in ("passed", "failed", "blocked", "unobserved")}

adoption = protocol["adoption"]
checks = {
    "visualVsOil": preference["visual"]["oil-ui"]["wins"] >= adoption["visual"]["minimumWins"],
    "overallVsRelease": preference["overall"]["release"]["wins"] >= adoption["overall"]["minimumWins"],
    "overallEachTask": all(by_task[t]["overall"]["release"]["wins"] >= adoption["overall"]["minimumWinsPerTask"] for t in tasks),
    "comparativeEvidenceResolved": not unresolved_comparisons,
    "everyCoreCheckNondecreasing": not regressions,
    "everyTaskTotalNondecreasing": all(functions[t]["candidate"]["passed"] >= functions[t]["release"]["passed"] for t in tasks),
    "noObservedCandidateMajorDataLoss": not any(functions[t]["candidate"]["majorDataLoss"] for t in tasks),
}
summary = dict(
    protocol="protocol.json", firstSubmissions=len(mapping), plannedComparisons=9,
    plannedCoreObservations=432, observedCoreRecords=len(all_checks),
    rawCoreStatusCounts=dict(raw_core_counts),
    plannedDesignatedViewportObservations=1296, observedDesignatedViewportRecords=len(viewport_observations),
    designatedViewportStatusCounts=dict(Counter(r["status"] for r in viewport_observations)),
    designatedViewportObservations=viewport_observations,
    preference=preference, preferenceByTask=by_task, functions=functions,
    pairs=pairs, allConditionPairs=all_condition_pairs, coreObservations=all_checks, timing=timing, reviewSources=review_sources,
    adoption=dict(checks=checks, eligibleForIndependentAdoptionReview=all(checks.values()),
                  regressions=regressions,
                  unresolvedComparativeEvidence=unresolved_comparisons,
                  confirmedAllFailComparisons=confirmed_all_fail,
                  comparativeEvidencePolicy=adoption["comparativeEvidence"],
                  fullUpstreamAndOriginalFeatureReview="Independent adoption reviewer confirms source and original workflow preservation."),
    usage=protocol["usage"], interpretation=protocol["interpretation"])
summary["adoption"]["initialEligibilityScope"] = "The original nine blinded reviews with every designated viewport preserved. Additional matched observations are recorded by the independent adoption reviewer."
decision_path = ROOT / "decision.json"
if decision_path.is_file():
    decision = load(decision_path)
    summary["adoption"]["independentDecision"] = dict(
        source="decision.json", decision=decision["decision"],
        gates=decision["gates"], supplementalMajorDataLoss=decision.get("supplementalMajorDataLoss"))
assert len(all_condition_pairs) == 162
assert len(all_checks) == 432
assert len(viewport_observations) == 1296
(ROOT / "results.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(dict(firstSubmissions=36, coreRecords=len(all_checks),
    visualVsOil=preference["visual"]["oil-ui"], overallVsRelease=preference["overall"]["release"],
    adoption=summary["adoption"]), ensure_ascii=False, indent=2))
