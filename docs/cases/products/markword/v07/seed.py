from pathlib import Path
import json, urllib.request
fixtures = json.loads((Path(__file__).parent / "fixtures.json").read_text())
for port in (39875,39876):
    for identifier, content, metadata in fixtures:
        data = json.dumps({"content":content,"metadata":{"mode":"markdown","theme":"Light",**metadata},"expectedVersion":None}).encode()
        request = urllib.request.Request(f"http://127.0.0.1:{port}/api/workspace/drafts/{identifier}", data=data, headers={"Content-Type":"application/json"}, method="POST")
        with urllib.request.urlopen(request) as response:
            assert response.status == 200
    print(f"Seeded eight original synthetic drafts on {port}.")
