# Complete portable materials

The complete portable archive is:

`.artifacts/cue-shoe-refinement-346/cue-shoe-refinement-346-materials.tar.xz`

It contains the entire `docs/reviews/v08/cue-shoe-refinement-346` and `evidence/v08/cue-shoe-refinement-346` trees. All full native transfer snapshots, embedded original photos, original PNG/SVG files, source files, earlier source copies, original unfinished drafts, full-value comparisons, actual renders, font measurements and first failures are retained.

The archive also includes the unmodified reference paths used by `compare-full-values.py`: both 310 product source and reviewer-input directories, the two complete 316 transfer files, and the complete 60-file frozen 342 Skill. This makes the direct comparison runnable from the unpacked materials root.

Chrome profiles, browser credentials, private caches, installed runtimes and repository dependencies are excluded. The standard XZ container is written with its optional check field disabled. No additional digest, verification manifest or file-integrity layer is introduced.

Use a new directory when unpacking:

```sh
tar -xJf cue-shoe-refinement-346-materials.tar.xz
```

The two products run directly from their complete source directories with a local HTTP server. Native input and output files are linked in [README.md](README.md). The neutral [REVIEWER-START.md](REVIEWER-START.md) routes directly to the two product briefs.

[LARGE-FILES.tsv](LARGE-FILES.tsv) enumerates every documentation/evidence file above 1 MiB with exact byte counts. The complete media-bearing snapshots remain inside the downloadable materials; the source preview and comparison images can be published separately.
