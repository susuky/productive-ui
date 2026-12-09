from pathlib import Path
target=Path(__file__).resolve().parent/'after/scripts/capture-design.mjs'
s=target.read_text()
old="""      const rect = from.getBoundingClientRect();
      const item"""
new="""      const rect = from.getBoundingClientRect();
      // CSSOM shortens used pixel sizes. Keep DOMRect precision for untransformed boxes.
      let untransformed = true;
      for (let ancestor = from; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        if (style.transform !== 'none' || style.scale !== 'none' || style.rotate !== 'none'
            || Number(style.zoom) !== 1) { untransformed = false; break; }
      }
      if (untransformed) {
        for (const [physical, logical, size, sides] of [
          ['width','inline-size',rect.width,['left','right']],
          ['height','block-size',rect.height,['top','bottom']]
        ]) {
          if (!computed.getPropertyValue(physical).endsWith('px')) continue;
          const edges = computed.boxSizing === 'border-box' ? 0 : sides.reduce((total,side) =>
            total + parseFloat(computed.getPropertyValue('padding-'+side)) +
                    parseFloat(computed.getPropertyValue('border-'+side+'-width')),0);
          const value = Math.max(0,size-edges)+'px';
          to.style.setProperty(physical,value);
          if (computed.writingMode === 'horizontal-tb') to.style.setProperty(logical,value);
        }
      }
      const item"""
assert old in s
s=s.replace(old,new)
s=s.replace("await recipient.waitForFunction(() => window.__puiCaptureReplay?.status !== 'pending');",
            "await recipient.waitForFunction(() => ['replayed','partial'].includes(window.__puiCaptureReplay?.status));")
target.write_text(s)
print('Preserved DOMRect precision for untransformed CSS boxes.')
