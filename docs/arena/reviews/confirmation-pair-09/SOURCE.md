# SvgPathEditor source

Yann Armelin and contributors, [Yqnn/svg-path-editor](https://github.com/Yqnn/svg-path-editor/tree/4db97162c13937802868ee6edd0825ab4ea98c7a), Git revision `4db97162c13937802868ee6edd0825ab4ea98c7a`, committed 2026-11-14 at 20:56:18 UTC. The [license at this revision](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/upstream/LICENSE) is Apache 2.0. The [original source archive](https://codeload.github.com/Yqnn/svg-path-editor/tar.gz/4db97162c13937802868ee6edd0825ab4ea98c7a) includes the Angular application, SVG library, dependency lockfile and tests.

## Study preparation on 12 December 2026

The study uses the original editor and engine. In [src/index.html](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/upstream/src/index.html) the study replaces Google Fonts requests with a local stylesheet and omits Google Analytics. [original-index.html.txt](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/original-index.html.txt) contains the unmodified entry document. Copy it over the study entry document and omit `public/assets/typography/` to recover the upstream source tree. Both arms receive the same offline adaptation.

The added [typography directory](https://github.com/susuky/productive-ui/tree/main/docs/arena/candidates/path-alternatives-frontend-design-3/upstream/public/assets/typography) contains the original font files and their licenses. Its stylesheet uses the regular Material Icons face and local Roboto declarations.

- [Roboto Latin 300, 400 and 500](https://registry.npmjs.org/@fontsource/roboto/-/roboto-5.2.7.tgz), Google Inc., from @fontsource/roboto 5.2.7 under the [SIL Open Font License 1.1](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/upstream/public/assets/typography/LICENSE-roboto.txt).
- [Material Icons regular](https://registry.npmjs.org/material-icons/-/material-icons-1.13.14.tgz), Google, from material-icons 1.13.14 under the [Apache License 2.0](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/upstream/public/assets/typography/LICENSE-material-icons.txt).

The study's original [notch.svg](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/path-alternatives-frontend-design-3/notch.svg) is an example drawing under this repository's MIT license.
