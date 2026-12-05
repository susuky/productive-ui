# Native first-delivery evidence

This folder records actual GitHub-hosted macOS / iOS Simulator execution for Afterlight. Failed runs remain part of the first-delivery history.

| Run | Tested commit | Outcome | Evidence |
| --- | --- | --- | --- |
| 01 — native alternatives | b4f6cf5b4031775f8c8199201f1bac6ecc1aff92 | Native composition test passed | [Run 01](run-01/) |
| 02 — full authored workflow | 989546374bcf0f2266128ef2e21ea71186c92f2f | Built and operated; focus/audit failures retained | [Run 02](run-02/) |
| 03 — completed authored flow | 3e098b49554431c7a74a226ea6011c34e675f26c | Functional journeys completed; reading-title Dynamic Type findings retained | [Run 03](run-03/) |

Each run retains its workflow metadata, complete workflow log, actual runner/SDK/device inventory, XCTest result artifacts and exported attachments. The largest result bundles are packaged as ZIP files; unzip them to open the original .xcresult in Xcode. Screenshots are exported native XCTest attachments.

## Run 02 inspected failure frames

- [Library](run-02/native-first-20-47505353167/normal-attachments/F6E8EEC8-7ECB-44F6-9003-3396FC9C97B2.png)
- [Existing-record editor](run-02/native-first-20-47505353167/normal-attachments/0DBDDA43-1846-42F3-AA94-3682460C1BBF.png)
- [Authored exhibition saved](run-02/native-first-20-47505353167/normal-attachments/6BC06538-33EF-4DAA-B6D5-8436C0F427F7.png)
- [Work note obscured by keyboard](run-02/native-first-20-47505353167/normal-attachments/06DF52AC-303A-4CDE-9137-4332F54BC400.png)
- [Actual enlarged selected exhibition](run-02/native-first-20-47505353167/large-attachments/262A5CBC-BF94-4D9A-BF91-443753FDEDA3.png)
- [Actual persisted data](run-02/native-first-20-47505353167/authored-library-normal.json)
- [Comparison with the authored text](run-02/native-first-20-47505353167/observed-data-comparison.json)

Accessibility audits are automated XCUIAutomation operations. Actual VoiceOver operation has not been performed in these runs. The app's local data flow has no network calls; the Simulator's radio/network connectivity was not switched off.

The 9:41 status bar, full battery and Wi-Fi glyph are standardized by simctl for consistent screenshots; they are not network-connectivity evidence.
