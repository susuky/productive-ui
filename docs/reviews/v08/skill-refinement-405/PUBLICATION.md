# Publication405 — complete source, current cases and install branch

The product work and fixed Skill were published in [c183db298e3861692f937d8da46c4c9031ec612a](https://github.com/susuky/productive-ui/commit/c183db298e3861692f937d8da46c4c9031ec612a).

## Observed checks

| Check | Observed result |
| --- | --- |
| [Check](https://github.com/susuky/productive-ui/actions/runs/48362679730) | Success |
| [Publish site](https://github.com/susuky/productive-ui/actions/runs/48362679970) | Success |
| [Publish install branch](https://github.com/susuky/productive-ui/actions/runs/48362680218) | Success |
| Public source and shipping files | 26 complete HTTP 200 responses; each equals its recorded source |
| Current website | Cases, evidence, work and llms.txt each return HTTP 200 with current content in the initial response |
| Case page with JavaScript disabled | Current Atlas result and work checks readable; no 390 px overflow |
| Kanso portable source | 566 files; 19,092,251-byte archive; actual build exit 0 in 8.48 seconds |
| Kanso portable runtime | Unpacked source started with the supplied launcher; HTTP 200 served the built application; normal shutdown exit 0 |

The full [source and install observations](../../../../evidence/v08/skill-refinement-405/public-source-and-install.json), [initial website responses](../../../../evidence/v08/skill-refinement-405/public-pages-initial-response.json), [portable startup](../../../../evidence/v08/skill-refinement-405/portable-runtime-result.json) and [case rendering](../../../../evidence/v08/skill-refinement-405/case-render/static-case-render.json) retain the exact observed results.

## Complete replay material

- [Training Atlas396 public source and replay](../actual-refinement-396/PORTABLE.md)
- [Kanso400 complete portable source and startup](../skill-cold-400/PORTABLE.md)
- [Cue402 complete static candidate and work](../actual-refinement-402/README.md)
- [Fixed60-file Skill405](PUBLIC-PACKAGE.md)

The first local check exposed incomplete links in the captured prior Skill and raw source HTML. The prior Skill now includes its complete referenced package; Kanso's build source is delivered as an ordinary archive. The first staged publication check exposed three missing siblings of the copied398 verdict; their unchanged originals were included. Original check logs and first results remain with the corrected results.

The completed temporary portable build, source extraction and runtime were removed after verification, reclaiming 98,148,352 bytes. The earlier Cue runtime cleanup reclaimed another 52,154,368 bytes. Unique source, complete native work and original evidence remain.
