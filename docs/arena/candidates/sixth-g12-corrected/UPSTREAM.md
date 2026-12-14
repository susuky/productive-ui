# GraphvizOnline

[Original project](https://github.com/dreampuf/GraphvizOnline) · [master revision ecaf161aade6111e60f49abf03a5442a6f6beec5](https://github.com/dreampuf/GraphvizOnline/tree/ecaf161aade6111e60f49abf03a5442a6f6beec5) · 2026-03-16 · [BSD 3-Clause](LICENSE)

## Run

From the Productive UI repository root, serve the published site:

    python3 -m http.server 8000 --bind 127.0.0.1 --directory docs

Open [Graph Review](http://127.0.0.1:8000/arena/candidates/sixth-g12-corrected/).
The supplied [example graph](dependencies.dot) can be opened locally.
Stop the server with Ctrl+C.

## Distribution

This is the independently reviewed Graph Review extension and search correction.
Its [complete standalone source and runtime](https://github.com/susuky/productive-ui/tree/main/arena/transfer-sixth/follow-up/graph-search/reviewed-v1/site)
remain in the recorded version. For a standalone copy, download that complete
directory and serve it over local HTTP.

The published website shares unchanged libraries from
[the local Graphviz runtime](../../shared/graphviz-ecaf161/) across the recorded
products. Keep that directory at its relative location when copying the published
site. The original [README](README.md), [license](LICENSE) and
[third-party notices](third-party/) are included here.

The original Share action requests a short URL through AllOrigins and is.gd and
uses its local compressed-URL fallback on network failure. Loading a graph through
a remote URL requests that URL. Ordinary editing, layout and image exports run
locally.

## Dependencies and notices

All runtime scripts except lz-string come directly from the pinned GraphvizOnline revision. The following links identify the sources of the accompanying [license files](third-party/).

| Component | Files in the app | Source |
| --- | --- | --- |
| Ace 1.4.1 | `ace/` | [ace-builds release, package/LICENSE](https://registry.npmjs.org/ace-builds/-/ace-builds-1.4.1.tgz) |
| Viz.js 3.17.0 | `viz-global.js` | [Viz.js license](https://github.com/mdaines/viz-js/blob/release-viz-3.17.0/LICENSE) · [build and embedded versions](https://github.com/mdaines/viz-js/blob/release-viz-3.17.0/packages/viz/backend/Dockerfile) |
| Graphviz 13.1.2 | bundled in Viz.js | [source](https://gitlab.com/api/v4/projects/4207231/packages/generic/graphviz-releases/13.1.2/graphviz-13.1.2.tar.gz) · [EPL 1.0](https://gitlab.com/graphviz/graphviz/-/raw/13.1.2/LICENSE) |
| Expat 2.7.1 | bundled in Viz.js | [source](https://github.com/libexpat/libexpat/releases/download/R_2_7_1/expat-2.7.1.tar.gz) · [COPYING](https://github.com/libexpat/libexpat/blob/R_2_7_1/expat/COPYING) |
| svg-pan-zoom 3.6.1 | `svg-pan-zoom.min.js` | [release, package/LICENSE](https://registry.npmjs.org/svg-pan-zoom/-/svg-pan-zoom-3.6.1.tgz) |
| Hammer.js 2.0.8 | `hammer.min.js` | [release, package/LICENSE.md](https://registry.npmjs.org/hammerjs/-/hammerjs-2.0.8.tgz) |
| lz-string 1.5.0 | `lz-string.min.js` | [release, package/LICENSE](https://registry.npmjs.org/lz-string/-/lz-string-1.5.0.tgz) |
