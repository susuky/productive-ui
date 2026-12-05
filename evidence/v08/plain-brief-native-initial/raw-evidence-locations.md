# Complete raw evidence locations

All rows refer to actual downloaded GitHub Actions artifacts. The complete contents remain in the isolated worktree at /home/nvidia/ping/productive-ui/.artifacts/native-build-20/first/ followed by the directory below.

The narrow integration file list retains native PNG screenshots, action/audit text, logs, JSON summaries, actual persisted app data and the original export manifests. Full xcresult bundles, automatic recordings and binary event snapshots remain in the complete artifact location. Existing committed run 01–03 history is unchanged.

| Run | Artifact | Archive bytes | CI retention ends (UTC) | Downloaded contents |
| --- | --- | ---: | --- | --- |
| [run-01](https://github.com/susuky/productive-ui/actions/runs/47504009381) | [15925294298](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15925294298/zip) | 1,477,225 | 2026-12-08T09:30:45Z | evidence/v08/plain-brief-native-initial/run-01/native-first-20-47504009381/ |
| [run-02](https://github.com/susuky/productive-ui/actions/runs/47505353167) | [15927280839](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15927280839/zip) | 191,301,674 | 2026-12-08T09:52:41Z | evidence/v08/plain-brief-native-initial/run-02/native-first-20-47505353167/ |
| [run-03](https://github.com/susuky/productive-ui/actions/runs/47507503613) | [15927838316](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15927838316/zip) | 382,297,782 | 2026-12-08T10:22:40Z | evidence/v08/plain-brief-native-initial/run-03/native-first-20-47507503613/ |
| [run-04](https://github.com/susuky/productive-ui/actions/runs/47509531478) | [15928603185](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15928603185/zip) | 176,052,176 | 2026-12-08T10:45:15Z | evidence/v08/plain-brief-native-initial/run-04/native-first-20-47509531478/ |
| [run-05](https://github.com/susuky/productive-ui/actions/runs/47511613810) | [15929521288](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15929521288/zip) | 209,852,230 | 2026-12-08T11:08:34Z | evidence/v08/plain-brief-native-initial/run-05/native-first-20-47511613810/ |
| [run-06](https://github.com/susuky/productive-ui/actions/runs/47513746594) | [15930900221](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15930900221/zip) | 353,864,758 | 2026-12-08T11:34:37Z | evidence/v08/plain-brief-native-initial/run-06/native-first-20-47513746594/ |
| [run-07](https://github.com/susuky/productive-ui/actions/runs/47516523478) | [15931517586](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15931517586/zip) | 322,723,804 | 2026-12-08T12:05:12Z | evidence/v08/plain-brief-native-initial/run-07/native-first-20-47516523478/ |
| [run-08](https://github.com/susuky/productive-ui/actions/runs/47518663567) | [15931734749](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15931734749/zip) | 106,941,820 | 2026-12-08T12:28:06Z | evidence/v08/plain-brief-native-initial/run-08/native-first-20-47518663567/ |
| [run-09](https://github.com/susuky/productive-ui/actions/runs/47520709455) | [15933926296](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15933926296/zip) | 108,522,477 | 2026-12-08T12:51:17Z | evidence/v08/plain-brief-native-initial/run-09/native-first-20-47520709455/ |
| [run-10](https://github.com/susuky/productive-ui/actions/runs/47523339530) | [15934337863](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15934337863/zip) | 196,989,554 | 2026-12-08T13:22:40Z | evidence/v08/plain-brief-native-initial/run-10/native-first-20-47523339530/ |
| [run-11](https://github.com/susuky/productive-ui/actions/runs/47525316444) | [15934489450](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15934489450/zip) | 164,321,290 | 2026-12-08T13:44:29Z | evidence/v08/plain-brief-native-initial/run-11/native-first-20-47525316444/ |
| [run-12](https://github.com/susuky/productive-ui/actions/runs/47528458923) | [15936268251](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15936268251/zip) | 158,707,960 | 2026-12-08T14:17:41Z | evidence/v08/plain-brief-native-initial/run-12/native-first-20-47528458923/ |
| [run-13](https://github.com/susuky/productive-ui/actions/runs/47530492472) | [15937775754](https://api.github.com/repos/susuky/productive-ui/actions/artifacts/15937775754/zip) | 58,846,480 | 2026-12-08T14:37:34Z | evidence/v08/plain-brief-native-initial/run-13/native-first-20-47530492472/ |

Run 02 normal-tests.xcresult.zip is 98,189,470 bytes. It contains the complete original normal-size result bundle, including all three tests and their failures. Run 02 large-tests.xcresult.zip is 47,833,106 bytes. The unpacked originals also remain in .artifacts/native20-run02-unpacked/ beneath this isolated worktree. Run 03 and later result bundles remain expanded in their downloaded artifact directories.

GitHub artifacts have the recorded three-day retention. The downloaded originals are preserved locally for long-term attachment storage; the root integrator controls that publication. The source branch retains the already committed earlier originals.

Re-download one still-retained original artifact into a new directory with:

    gh run download RUN_ID --repo susuky/productive-ui --dir DESTINATION

Open an expanded .xcresult on macOS with Xcode. The saved export manifests map native screenshots, audit attachments and action text to each test and capture time.

## Published original archives

The original GitHub Actions ZIP containers are published at [https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence](https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence). These are the original downloaded containers. The release snapshot and exact asset metadata are retained in release-assets.json.

| Original archive | Download | Bytes |
| --- | --- | ---: |
| run-01-artifact-15925294298.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-01-artifact-15925294298.zip) | 1477225 |
| run-02-artifact-15927280839.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-02-artifact-15927280839.zip) | 191301674 |
| run-03-artifact-15927838316.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-03-artifact-15927838316.zip) | 382297782 |
| run-04-artifact-15928603185.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-04-artifact-15928603185.zip) | 176052176 |
| run-05-artifact-15929521288.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-05-artifact-15929521288.zip) | 209852230 |
| run-06-artifact-15930900221.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-06-artifact-15930900221.zip) | 353864758 |
| run-07-artifact-15931517586.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-07-artifact-15931517586.zip) | 322723804 |
| run-08-artifact-15931734749.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-08-artifact-15931734749.zip) | 106941820 |
| run-09-artifact-15933926296.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-09-artifact-15933926296.zip) | 108522477 |
| run-10-artifact-15934337863.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-10-artifact-15934337863.zip) | 196989554 |
| run-11-artifact-15934489450.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-11-artifact-15934489450.zip) | 164321290 |
| run-12-artifact-15936268251.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-12-artifact-15936268251.zip) | 158707960 |
| run-13-artifact-15937775754.zip | [Download](https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-13-artifact-15937775754.zip) | 58846480 |

Runs01–11 were extracted with gh run download in this isolated builder worktree. The root integrator retained their separately downloaded original ZIP containers. Starting with run12, the builder preserves each original GitHub ZIP before extraction and uploads that same file. Exact local ZIP/result directories and release URLs are recorded in original-artifact-locations.json.
