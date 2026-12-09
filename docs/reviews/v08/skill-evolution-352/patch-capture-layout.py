from pathlib import Path
target=Path(__file__).resolve().parent/'after/scripts/capture-design.mjs'
s=target.read_text()
s=s.replace("""    scrollTo(state.window.x, state.window.y);
  };""","""    scrollTo(state.window.x, state.window.y);
    // Freeze small flex/layout rounding differences at the sampled viewport.
    for (const item of state.nodes) {
      const node = element(item.id);
      if (!node || !item.rect.width || !item.rect.height) continue;
      let rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      if (style.transform !== 'none' || style.scale !== 'none' || style.rotate !== 'none') continue;
      if (style.boxSizing === 'border-box' && Math.abs(rect.width-item.rect.width) < 1 &&
          rect.width !== item.rect.width) {
        node.setAttribute('style', node.getAttribute('style') + ';width:'+item.rect.width+
          'px;inline-size:'+item.rect.width+'px;flex-shrink:0;');
        rect = node.getBoundingClientRect();
      }
      const dx = item.rect.x-rect.x, dy = item.rect.y-rect.y;
      if (style.translate === 'none' && Math.abs(dx)<1 && Math.abs(dy)<1 && (dx || dy))
        node.setAttribute('style',node.getAttribute('style')+';translate:'+dx+'px '+dy+'px;');
    }
  };""")
target.write_text(s)
print('Kept sampled subpixel positions through fixed presentation replay.')
