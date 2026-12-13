# Venue coordinates and inspection files

The supplied wrapper uses Leaflet 1.9.4 with L.CRS.Simple, latLng = [y,x], image bounds [[0,0],[600,900]] and local SVG floorplans. X increases rightward; Y increases upward. The building outline has two entrance labels to distinguish the east and west sides. Keep both original base layers, pan/zoom, keyboard movement, map attribution and the original Home action. Clicking or tapping a map position should still reveal its X and Y values. Do not replace Leaflet with a lookalike.

Inspection files are JSON:
{format:"map-rounds/v1",venue:"海風展館",points:[{id,name,x,y,note,done}],selectedId,view:{center:[y,x],zoom,layer}}.
Names may repeat; IDs are stable. Preserve decimal coordinates, text and point order on import/export. Keep the map view and active point in complete work. New IDs may use a counter or UUID. Store the complete work locally and allow a fresh browser to receive it through the ordinary UI.

Add points at a chosen map position. Let users correct names, multiline notes, completion and exact x/y values. Removing a point should be reversible without changing its neighbors. Provide ordinary access to a point's record from its marker and a list. A native map popup alone may be sufficient when it supports the whole operation.

The complete file is the handoff artifact. Also export a CSV of all points with columns id,name,x,y,note,done. Sample data includes two points named 入口 and neighboring points with small coordinate differences; do not merge them.
