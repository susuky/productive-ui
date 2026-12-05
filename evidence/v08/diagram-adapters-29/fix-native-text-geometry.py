from pathlib import Path
p=Path('skills/productive-ui/scripts/read-diagram-native.mjs');s=p.read_text()
needle="    const route = element => {"
insert=r"""    const textBounds = (container, belongs) => {
      const svg = container.ownerSVGElement, origin = svg.getBoundingClientRect(), view = svg.viewBox.baseVal;
      const scaleX = view.width && origin.width ? view.width / origin.width : 1;
      const scaleY = view.height && origin.height ? view.height / origin.height : 1;
      const rectangles = [];
      for (const text of container.querySelectorAll('text')) {
        if (!belongs || belongs(text)) rectangles.push(text.getBoundingClientRect());
      }
      for (const foreign of container.querySelectorAll('foreignObject')) {
        if (belongs && !belongs(foreign)) continue;
        const walker = document.createTreeWalker(foreign, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          if (!walker.currentNode.textContent.length) continue;
          const range = document.createRange(); range.selectNodeContents(walker.currentNode);
          rectangles.push(...range.getClientRects()); range.detach();
        }
      }
      const boxes = rectangles.filter(b => b.width || b.height).map(b => ({
        x: view.x + (b.x - origin.x) * scaleX, y: view.y + (b.y - origin.y) * scaleY,
        width: b.width * scaleX, height: b.height * scaleY}));
      if (!boxes.length) return null;
      const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
      return {x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x,
        height: Math.max(...boxes.map(b => b.y + b.height)) - y};
    };
"""
s=s.replace(needle,insert+needle)
s=s.replace("const labelBounds = combine(g.querySelectorAll(drawio ? 'foreignObject, text' : ':scope > text'));","const labelBounds = textBounds(g, el => drawio ? el.closest('[data-cell-id]') === g : el.parentElement === g);")
s=s.replace("} else if (isLabel) record.rendered_bounds = combine(g.querySelectorAll('foreignObject, text')) || bounds(g);","} else if (isLabel) record.rendered_bounds = textBounds(g, el => drawio ? el.closest('[data-cell-id]') === g : true) || bounds(g);")
start=s.index("          const shape = drawio\n")
end=s.index("\n        }\n      }\n    }",start)
s=s[:start]+"""          const belongs = el => drawio ? el.closest('[data-cell-id]') === g : el.closest('g.entity, g.cluster') === g;
          const shapes = drawio
            ? [...g.querySelectorAll('rect, ellipse, polygon, path')].filter(el => belongs(el) && !el.closest('foreignObject'))
            : [...g.querySelectorAll(':scope > rect, :scope > ellipse, :scope > polygon, :scope > path')];
          record.rendered_bounds = combine(shapes);
          record.rendered_label_bounds = textBounds(g, belongs);
          if (!record.rendered_bounds && drawio && record.style && Object.hasOwn(record.style, 'text')) record.rendered_bounds = record.rendered_label_bounds;"""+s[end:]
p.write_text(s)
print('Native SVG geometry now measures owned shapes and actual text ranges, not foreignObject canvases.')
