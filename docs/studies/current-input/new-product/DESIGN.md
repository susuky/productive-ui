# Aftertaste — coffee tasting journal

## Working brief
A home coffee drinker wants to remember which beans and brewing decisions made a cup worth repeating. First action: write a coffee note. Finished result: a durable note connecting the bean, preparation, taste, preference and repeatable recipe. The same person should later find it by flavor or bean and start another cup without reconstructing settings. Primary devices: phone and laptop. Essential continuity: saved notes, unfinished form, search, selected note and return position.

## Visual directions to render
A. Editorial specimen: a featured coffee occupies a broad warm cover above a collection of note cards. The coffee and origin lead; recipe numbers sit beside the object.
B. Tasting folio: a compact note index shares a spread with a complete selected coffee. The selected note has a dark botanical surface, the open page uses warm paper and serif CJK titles, and repeat brewing is attached to its recipe.

Same original records and first action in both previews. Render at 1440 × 900 and 390 × 844. Compare normal views and thumbnails before expanding either.

## Reference inspection
- BeanConqueror, official Brew Overview and Brew Details images: https://beanconqueror.com/ . Inspected actual screenshots saved in evidence/references/. Craft standard: brewing values retain explicit units and stable grouping. Our task advantage: flavor and the desire to repeat appear in the record itself; copying a recipe starts a new observation.
- Day One, official timeline screenshot: https://dayoneapp.com/ . Actual image saved in evidence/references/. Craft standard: strong title and compact date grouping make personal entries recognizable; quiet dividers establish the sequence. Our task advantage: taste, preference and complete brewing parameters are tied to a searchable coffee record.

References inform hierarchy and continuity. All shipped content, drawing, geometry and code are original.

## Runtime
Static HTML, CSS and JavaScript, native dialog, localStorage for notes and draft. No runtime packages. Existing docs server on port 5840 remains unchanged. Playwright is the installed browser test runtime.

## Scope
Create, inspect, edit, repeat, favorite, search/filter/sort, archive with Undo, export and import. Keep occasional archive/data actions in one existing menu. Local storage language appears in the data menu and successful-save feedback. Original examples are visibly labeled and removable. All controls must complete their outcome.

## Selected direction and visible reasons

Selected B, the tasting folio. In the rendered A cover, the selected coffee occupied a broad repeated feature above the collection. B lets a person recognize the shortlist while reading one complete preparation. Its dark selected note remains recognizable at thumbnail size and the open page gives the coffee a clear focal position. The warm paper, restrained terracotta and original brewer illustration from the specimen exploration carry into the selected folio.

The exploration's phone initialization opened the default detail automatically. The final app instead starts at the coffee list and opens one note deliberately. Back retains the current query, filter and list context. Desktop keeps adjacent index and detail; phones use one active pane.

The visual grammar is encoded in `app/styles.css`: serif CJK bean titles, quiet sans-serif controls, warm paper canvas, dark botanical selection, terracotta actions, ruled recipe values, short corners and one consistent icon stroke. Secondary data actions share the existing menu. The final pass removed the repeated brand tagline, duplicated English origin and repeated sample footer.

## Challenge and reference comparison

The next decision is either “which cup should I repeat?” or “what do I need to do again?” The selected note keeps flavor, preference, dose, liquid, temperature, time and grind together. “Repeat this cup” copies the bean and recipe, then clears the new tasting observations, rating and favorite state.

Day One's strongest craft advantage in the inspected entry was visual recognition through photos and a stable entry rhythm. The resulting app uses distinctive CJK bean titles, flavor words, a persistent selected surface and original brewer drawings appropriate to each preparation family. Its list exposes the facts relevant to buying or repeating coffee.

BeanConqueror's strongest inspected active-state advantage was precise association between measured brewing values and units. The selected recipe preserves explicit dose, liquid, temperature and time; espresso changes the liquid label to output and uses the corresponding ratio wording. The flavor and desire to repeat stay in the same record.

Actual reference views and final app views were inspected individually and in `evidence/reference-entry-comparison.png` and `evidence/reference-active-comparison.png`. The two compositions were inspected at 1440 × 900, 390 × 844 and thumbnail size. These are recorded design observations, not participant preference-study scores.

## Observed repairs

1. Initial audit found low contrast in the date/method slash separator. It now inherits the actual metadata foreground.
2. A repeated keyboard Tab reached the browser body after the modal's last button. The final dialog loops at its actual first and last controls; the replay exercises 45 Tab presses and Escape return.
3. Saving an edit added a redundant detail history entry. On phone, the Back action then stayed on the same note. Detail updates now replace their current destination and preserve the originating list entry; the same failing path passes in the final replay.
4. Closing after an actual draft-write failure keeps the form open and displays its unsaved state. Retry persists the draft; reload restores it.
5. Mobile short-height feedback stays in the form footer. Save, Close and Keep Draft were each pointer-hit-tested while the actual failed-save message was present.

## Final inspection

The entry has one recognizable selected coffee, a discoverable record action, and visible flavor/preference facts on every note. The active note carries the same type and material through its recipe. At 390 × 844 the measured collection shows four fully reachable record rows. Long CJK names and 200% text produce no horizontal page overflow. The 320 × 568 and 1280 × 640 checks also pass the rendered audit.

All 18 primary journey groups pass; the bounded additional checks pass; the browser recorded zero page errors. No independent-review score or desired score was supplied to the builder. The independent review is a subsequent stage.

## Provenance event after implementation

An exec transport failure returned no process identifier. While recovering it, the shared task's process listing exposed no command or owner. A candidate process read at 2026-12-04T22:16:27Z returned another worker's journey-check output. The read was stopped; no other study source or review file was opened or used. The UI design, implementation and final navigation fix had already been written by 2026-12-04T22:15:59Z. This incidental post-implementation output exposure is recorded in `evidence/run.json`. Subsequent exec calls use stable request identifiers; the final replay observed only its returned process.
