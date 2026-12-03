# DSA: keep the reading rhythm, simplify navigation

The DSA reader keeps its warm paper palette, green outline, exercise blocks and existing phone layout. The desktop page gains 64 px of reading space by removing a second unit-navigation strip, and the reader controls become easier to read. The actual bookmark, note, offline and playback workflows were exercised after the CSS changes. [Comparison](products/dsa/comparison.json) · [Source patch](products/dsa/change.patch)

[Compare the desktop and phone views](https://susuky.github.io/productive-ui/cases/?case=dsa).

## The task and the existing strengths

A learner opens a topic, works through an explanation or algorithm, checks the reasoning, and saves enough context to continue later. The original app already had a strong reading identity: a restrained paper background, comfortable body text, a named chapter outline, expandable reasoning and progress tools.

The desktop layout repeated that named outline with a numeric strip directly above the topic. Reading controls were much smaller than the body text. On a phone the page was already compact, so the useful change was to improve control legibility while keeping the composition.

## What changed

The numbered unit strip is hidden at desktop widths where the full topic outline is visible. The anchor offset follows the shorter reader header. Chapter and unit labels in the sidebar increase in size, and the toolbar uses 14 px text on desktop and 13 px on a phone. Existing 44 px toolbar targets remain. [Applied CSS](products/dsa/change.patch)

| Same first topic | Before | After |
| --- | ---: | ---: |
| Desktop visible heading, top position | 225 px | 161 px |
| Desktop unit/chapter text | 12.16 px | 14 px |
| Desktop bookmark/completion text | 11.84 px | 14 px |
| Phone unit/chapter text | 11.68 px | 13 px |
| Phone completion text | 11.2 px | 13 px |
| Phone visible heading, top position | 132 px | 132 px |

The body text, exercise treatment and phone reading width remain intact. Longer sidebar labels can wrap naturally at the larger size. The measured views report no horizontal overflow or JavaScript errors. [Geometry and styles](products/dsa/comparison.json)

## What iteration required

DSA has both a legacy algorithm player and a topic player. Its desktop playback layout already put the related actions together. The revision preserves that layout, raises legacy playback buttons from 40 to 44 px, and gives topic-player buttons 13 px text with a 44 px minimum in both dimensions.

Follow-up checks covered both actual renderers at desktop and phone widths. Next, previous, direct step selection, reset, play and pause passed. Desktop controls stayed on one row; phone controls could wrap while retaining usable targets. [Playback results](products/dsa/playback-results.json)

The shared host also needed to serve the course's published assets and offline edition correctly. The final reading flow therefore started at the actual Course Hub entry and continued through exact-topic search and chapter changes. That caught the delivery layer alongside the reader itself. The host repair and its server tests are documented in the [Course Hub case](coursehub.md).

## Verified continuity

Six existing scenarios passed for DSA: `index.html` and `offline.html` at 1440, 390 and 320 px. The tests saved and reopened exact bookmarks and notes, checked the mobile toolbar, exported progress and imported it into a fresh browser context, then removed a bookmark and merged an older export. [Continuity output](products/dsa/continuity-results.txt)

The final Course Hub flows passed at 1440 and 390 px. They opened the course, navigated chapters, selected an exact search result, reloaded with bookmarks and notes, and changed between unit and whole-chapter views. Both finished with no HTTP or JavaScript errors. [Real-entry workflow results](products/dsa/workflow-results.json)

## Capture and source availability

The public screenshots use an original exercise about choosing a return value and resolving duplicate maxima. The heading, three paragraphs, question and answer are fixed across both versions. The app's navigation, exercise container and controls remain in place. Before loads a reconstructed bundle containing the saved original reader and topic-player CSS; after loads the tested final CSS. The phone pair is intentionally close because its reading structure was retained. [Original fixture](products/dsa/fixtures.json)

The comparison JSON measures the same original first topic with both stylesheets. Only visible heading geometry and relevant control styles are published, alongside the separate public-fixture screenshots.

Source revisions: `be7996be6725d15e42fecf39f885508bad447d7a` → `9b724801b551f93d56c43160092bfbd20490617a`.

The course source is maintained in the owner's checkout. This case publishes `source/reader.css` and `source/topic-labs.css` as a patch, plus original fixture copy, paired screenshots and observed workflow results. Full course content stays in the source checkout. [Source details](products/dsa/source.json) · [Independent visual review](products/dsa/independent-review.md)
