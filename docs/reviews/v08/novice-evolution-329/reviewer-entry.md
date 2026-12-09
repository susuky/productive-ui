# Film lab workspace — reviewer entry

## User request

「我經營一間小型底片沖掃店，希望用手機和筆電接件、記住每卷底片的要求與約定時間、保存原始掃描檔、記錄費用與收款，完成後能交付給客人。我沒有設計背景，設計妳決定，做成每天真的能用的工具。」

## Run the delivered workspace

```sh
cd /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-evolution-329
python3 server.py --bind 127.0.0.1 --port 26561 --source final-source --data /home/nvidia/ping/productive-ui/.artifacts/novice-evolution-329/reviewer-runtime --seed final-native-work.json
```

Open `http://127.0.0.1:26561/`. This creates the review runtime on its first start and reopens it on subsequent starts. Stop with Ctrl+C. The frozen source and native file stay in place.

Available installed browser executable:
`/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
(Chrome for Testing 159.0.8154.6.)

## Materials

- Complete delivered source: `final-source/`
- Shared service: `server.py`
- Complete native workspace: `final-native-work.json`
- Retained runtime snapshot: `frozen-runtime/`
- Supplied native input, prose, provenance and original attachments: `input/`
- Supplied complete application: `before-source/`

For a matched source comparison using the supplied native input, start a separate copy of the service on port 26565 with `--source final-source`, a new owned data directory and `--seed input/input-native-work.json`. The before application is static `before-source/`; its Data menu imports the same native input.

All paths above are relative to this entry's directory. Keep review writes within the owned novice-evolution-329 directories and ports 26560–26579.
