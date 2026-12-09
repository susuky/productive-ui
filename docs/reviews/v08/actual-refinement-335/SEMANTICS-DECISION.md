# Semantic decisions

The existing search button already contains its visible translated label and the current keyboard shortcut. Remove its overriding aria-label so the browser derives the accessible name from that complete content. Keep the existing click handler and title tooltip.

The existing document-title-field owns a controlled textarea, expansion control, measured height and scroll/focus behavior. Give that same container role=heading, aria-level=1 and the full current title as its accessible name. Keep the editable textbox role and label on the textarea. This adds no visible element, styling, margin, row or duplicate title, and the heading name updates with the existing value.

Verify the actual Chrome accessibility tree, title input behavior and full-page axe in the real complete workspace. Source changes are limited to App.tsx and NoteSurface.tsx. Reuse328 data/CRDT/native-transfer/offline evidence for unchanged implementations.

## Reproduced narrow native-zoom search

During actual Chrome 200% at 320 physical / 160 CSS, the command header's fixed icons, controls and gaps consumed the entire input width. The original failure was preserved, and the parent added this concrete defect to335. The final writing-desk.css change is confined to max-width:240px. It retains input/filter/close in one row, reduces spacing, and gives full result text space by hiding noninteractive glyphs. All event handlers and data paths remain unchanged.
