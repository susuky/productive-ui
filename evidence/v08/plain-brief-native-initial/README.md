# Native first-delivery evidence

Application: Afterlight / 餘光. Study material: docs/studies/plain-brief-native/initial/.

- run-history.json: exact run IDs, tested commits, job times, invocation outcomes and original artifact metadata.
- screenshot-index.json: every exported native PNG, with original test/attachment name and capture time.
- raw-evidence-locations.md: full downloaded xcresult/recording locations and original CI archive IDs, URLs, bytes and expiry.
- run-NN/observations.json where present: builder observations tied to actual images, data and unmodified original findings.

## Completed runs

| Run | Tested source | CI result | Job seconds | Original artifact bytes |
| --- | --- | --- | ---: | ---: |
| [run-01](https://github.com/susuky/productive-ui/actions/runs/47504009381) | b4f6cf5b4031775f8c8199201f1bac6ecc1aff92 | success | 484 | 1,477,225 |
| [run-02](https://github.com/susuky/productive-ui/actions/runs/47505353167) | 989546374bcf0f2266128ef2e21ea71186c92f2f | failure | 860 | 191,301,674 |
| [run-03](https://github.com/susuky/productive-ui/actions/runs/47507503613) | 3e098b49554431c7a74a226ea6011c34e675f26c | failure | 1148 | 382,297,782 |
| [run-04](https://github.com/susuky/productive-ui/actions/runs/47509531478) | 01b1f844fd90721b178e44c3138e07708a2bf1d0 | failure | 1053 | 176,052,176 |
| [run-05](https://github.com/susuky/productive-ui/actions/runs/47511613810) | f982790d16d4c695025dc22132bae09e294fbe30 | failure | 981 | 209,852,230 |
| [run-06](https://github.com/susuky/productive-ui/actions/runs/47513746594) | 92500f44a15ec04e4386ced1f55ad928d7bffc03 | failure | 1041 | 353,864,758 |
| [run-07](https://github.com/susuky/productive-ui/actions/runs/47516523478) | b393af3cfd2c204ef43ab9267cd39c01574e0e73 | failure | 906 | 322,723,804 |
| [run-08](https://github.com/susuky/productive-ui/actions/runs/47518663567) | 19566e506adc54ecfba74cd5fbace09d008ba7dc | success | 806 | 106,941,820 |
| [run-09](https://github.com/susuky/productive-ui/actions/runs/47520709455) | c587b9745f9f004b3834fd29ec28bab86d53cda5 | success | 827 | 108,522,477 |
| [run-10](https://github.com/susuky/productive-ui/actions/runs/47523339530) | 698b70c6a5210180a7d994d87a530ee83871d964 | failure | 918 | 196,989,554 |

Run 06 completed the full authored exhibition/work lifecycle and all 13 actual-data comparisons. Its final normal audit assertion failed. Run 07 completed reading/editor/save assertions and all 13 data comparisons; the four native-clear boundary taps succeeded. Its final reading audit assertions failed. Run 08 completed both editor tests and all 13 data comparisons; actual image inspection still found the final-line obstruction. All these outcomes remain unchanged.

Run 09 (47520709455), source c587b9745f9f004b3834fd29ec28bab86d53cda5, repeats only the editor test with a native content bottom margin. Both editor assertions and all 13 data comparisons pass. Normal final sentence and caret are visible; AX5 final line and caret remain outside the viewport. run-09/FACTS.md fixes these results while first delivery continues.

The integration manifest includes the small original evidence and native screenshots. Full xcresult bundles, automatic recordings and binary event snapshots remain at the raw locations. The run 02 normal-tests.xcresult.zip is 98,189,470 bytes and is excluded from the narrow integration list.

Automated accessibility audits and active accessibility trees are recorded. Actual VoiceOver operation was not performed.

Run10 built successfully, but the planned DEBUG-only geometry probe was excluded by a missing Swift Debug compilation condition. Both tests stopped reading the missing probe before save. Original immediate/later images, failed results and retained draft remain. run-10/FACTS.md records this author setup error and exact scope.
