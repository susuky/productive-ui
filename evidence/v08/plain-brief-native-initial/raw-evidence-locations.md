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

Run 02 normal-tests.xcresult.zip is 98,189,470 bytes. It contains the complete original normal-size result bundle, including all three tests and their failures. Run 02 large-tests.xcresult.zip is 47,833,106 bytes. The unpacked originals also remain in .artifacts/native20-run02-unpacked/ beneath this isolated worktree. Run 03 and later result bundles remain expanded in their downloaded artifact directories.

GitHub artifacts have the recorded three-day retention. The downloaded originals are preserved locally for long-term attachment storage; the root integrator controls that publication. The source branch retains the already committed earlier originals.

Re-download one still-retained original artifact into a new directory with:

    gh run download RUN_ID --repo susuky/productive-ui --dir DESTINATION

Open an expanded .xcresult on macOS with Xcode. The saved export manifests map native screenshots, audit attachments and action text to each test and capture time.

## Original archive container status

All nine artifacts were downloaded with gh run download, which extracted the complete artifact contents into the listed directories. The outer GitHub artifact ZIP containers were not retained as local files. The recorded archive_download_url retrieves each original GitHub ZIP while retained.

The only complete result ZIPs retained as original files are:
- /home/nvidia/ping/productive-ui/.artifacts/native-build-20/first/evidence/v08/plain-brief-native-initial/run-02/native-first-20-47505353167/normal-tests.xcresult.zip — 98,189,470 bytes.
- /home/nvidia/ping/productive-ui/.artifacts/native-build-20/first/evidence/v08/plain-brief-native-initial/run-02/native-first-20-47505353167/large-tests.xcresult.zip — 47,833,106 bytes.

All other complete original result bundles remain as downloaded directories, including their automatic recordings. No result bundle was recompressed for this handoff.
