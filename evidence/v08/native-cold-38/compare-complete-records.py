#!/usr/bin/env python3
"""Compare complete reviewer-authored native records, keeping every original value."""
import datetime, json, pathlib, sys
run = pathlib.Path(sys.argv[1])
inputs = json.loads((run / "inputs.json").read_text())
dump = json.loads((run / "native-data-complete.json").read_text())
reference = datetime.datetime(2001,1,1,tzinfo=datetime.timezone.utc)
documents = {name: files["Documents/afterlight.json"]["json"] for name,files in dump.items() if "Documents/afterlight.json" in files}
rows=[]
identities={}
for snapshot,doc in documents.items():
    for index,original in enumerate(inputs["exhibitions"]):
        matches=[v for v in doc.get("visits",[]) if v["title"]==original["title"]]
        if not matches: continue
        visit=matches[0]
        expected={"title":original["title"],"venue":original["venue"],"note":original["thought"]}
        actual={key:visit[key] for key in expected}
        date_iso=(reference+datetime.timedelta(seconds=visit["date"])).isoformat()
        rows.append({"snapshot":snapshot,"record_kind":"exhibition","native_id":visit["id"],"full_expected_fields":expected,"full_actual_fields":actual,"fields_equal":actual==expected,"expected_calendar_date":original["date"],"native_date_value":visit["date"],"native_date_iso8601":date_iso,"calendar_date_equal":date_iso[:10]==original["date"]})
        identities.setdefault("exhibition:"+original["title"],[]).append({"snapshot":snapshot,"id":visit["id"]})
        artwork=inputs["artworks"][index]
        for work in visit.get("works",[]):
            if work["title"]!=artwork["title"]: continue
            expected_work={"title":artwork["title"],"artist":artwork["artist"],"note":artwork["thought"]}
            actual_work={key:work[key] for key in expected_work}
            rows.append({"snapshot":snapshot,"record_kind":"artwork","native_id":work["id"],"parent_exhibition_id":visit["id"],"parent_exhibition_title":visit["title"],"full_expected_fields":expected_work,"full_actual_fields":actual_work,"fields_equal":actual_work==expected_work})
            identities.setdefault("artwork:"+artwork["title"],[]).append({"snapshot":snapshot,"id":work["id"],"parent_exhibition_id":visit["id"]})
    if "interruption" in inputs:
        expected_draft={"title":inputs["interruption"].get("title",""),"artist":"","note":inputs["interruption"]["text"]+"\n\n"+inputs["interruption"]["continued"]}
        for visit in doc.get("visits",[]):
            for work in visit.get("works",[]):
                if work["title"]!=expected_draft["title"]: continue
                actual={key:work[key] for key in expected_draft}
                rows.append({"snapshot":snapshot,"record_kind":"recovered_offline_artwork","native_id":work["id"],"parent_exhibition_id":visit["id"],"parent_exhibition_title":visit["title"],"expected_parent_title":inputs["exhibitions"][1]["title"],"parent_equal":visit["title"]==inputs["exhibitions"][1]["title"],"full_expected_fields":expected_draft,"full_actual_fields":actual,"fields_equal":actual==expected_draft})
                identities.setdefault("artwork:"+work["title"],[]).append({"snapshot":snapshot,"id":work["id"],"parent_exhibition_id":visit["id"]})
    if "accessibility" in inputs:
        original=inputs["accessibility"]
        expected={"title":original["title"],"artist":original["artist"],"note":original["thought"]}
        for visit in doc.get("visits",[]):
            for work in visit.get("works",[]):
                if work["title"]!=original["title"]: continue
                actual={key:work[key] for key in expected}
                rows.append({"snapshot":snapshot,"record_kind":"largest_text_artwork","native_id":work["id"],"parent_exhibition_id":visit["id"],"parent_exhibition_title":visit["title"],"expected_parent_title":inputs["exhibitions"][0]["title"],"parent_equal":visit["title"]==inputs["exhibitions"][0]["title"],"full_expected_fields":expected,"full_actual_fields":actual,"fields_equal":actual==expected})
                identities.setdefault("artwork:"+work["title"],[]).append({"snapshot":snapshot,"id":work["id"],"parent_exhibition_id":visit["id"]})
stable={name:{"observations":values,"stable_id":len({x["id"] for x in values})==1,"stable_parent":len({x.get("parent_exhibition_id") for x in values})==1} for name,values in identities.items()}
result={"full_original_inputs":inputs,"field_comparisons":rows,"native_id_and_relationship_comparisons":stable,"complete_native_documents":documents}
(run/"complete-field-comparison.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"run":str(run),"comparisons":len(rows),"all_observed_fields_equal":all(x["fields_equal"] for x in rows),"all_observed_dates_equal":all(x.get("calendar_date_equal",True) for x in rows),"all_observed_ids_and_parents_stable":all(x["stable_id"] and x["stable_parent"] for x in stable.values())}))
