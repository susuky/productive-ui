# Frozen Kanso 461 source

The public chain begins with the existing complete 427 source archive, applies the exact 433 and 443 layers, then adds the five frozen 461 replacements. The author’s [source map](KANSO461-SOURCE-MAP.json) records 573 total source files, 568 unchanged files and five changed files. The [public file list](KANSO461-PUBLIC-SOURCE.json) names every 461 replacement and byte size.

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/prepare-kanso461.py evidence/v08/actual-refinement-427/candidate-source.zip .artifacts/kanso461-public-source
```

The destination must be a new directory. [PUBLIC-RUN.md](PUBLIC-RUN.md) gives the original public 427 download, dependency setup, ordinary build and isolated launcher used by this chain. The resulting 461 project retains the same source layout and build route as 443.

The five delivered files are src/App.tsx, src/components/BlockEditor.tsx, src/components/MarkdownEditor.css, src/lib/documentUndo.ts and src/visual-direction-444.css. Their complete contents total 415,985 bytes. The original 443 branch remains independently reconstructable through prepare-kanso.py.
