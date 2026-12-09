from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
p=D/"after/scripts/capture-design.mjs";s=p.read_text()
old="""      if (item.popover && !node.matches(':popover-open')) attempt(item.id, 'showPopover', () => node.showPopover());
      if ('indeterminate' in item) node.indeterminate = item.indeterminate;"""
new="""      if (item.popover && !node.matches(':popover-open')) attempt(item.id, 'showPopover', () => node.showPopover());
      // Classic and overlay scrollbars leave different widths for native text.
      // Retain the sampled line wrapping before restoring its caret and scroll.
      if (node instanceof HTMLTextAreaElement && node.hasAttribute('data-pui-text-width')) {
        const style = getComputedStyle(node);
        const padding = parseFloat(style.paddingRight);
        const available = node.clientWidth - parseFloat(style.paddingLeft) - padding;
        const extra = available - Number(node.getAttribute('data-pui-text-width'));
        if (extra > 0) node.style.paddingRight = (padding + extra) + 'px';
      }
      if ('indeterminate' in item) node.indeterminate = item.indeterminate;"""
assert old in s;s=s.replace(old,new)
old="""      if (from instanceof HTMLTextAreaElement) {
        item.value = from.value;"""
new="""      if (from instanceof HTMLTextAreaElement) {
        to.setAttribute('data-pui-text-width', String(from.clientWidth -
          parseFloat(computed.paddingLeft) - parseFloat(computed.paddingRight)));
        item.value = from.value;"""
assert old in s;p.write_text(s.replace(old,new))
print("Captured native text width before restoring caret and scroll.")
