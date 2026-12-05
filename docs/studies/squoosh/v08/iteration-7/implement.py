from pathlib import Path
BASE=Path('.artifacts/v08/squoosh-options/src')
p=BASE/'client/lazy-app/Compress/Options/index.tsx';s=p.read_text()
s=s.replace('  editOpen: boolean;','  editOpen: boolean;\n  compactView: boolean;')
s=s.replace('    editOpen: false,','    editOpen: false,\n    compactView: matchMedia("(max-width: 599px) and (max-height: 480px)").matches,')
s=s.replace('  constructor() {','  private compactQuery = matchMedia("(max-width: 599px) and (max-height: 480px)");\n  private onCompactChange = () => this.setState({ compactView: this.compactQuery.matches });\n\n  constructor() {')
s=s.replace('  componentDidMount(): void {','  componentDidMount(): void {\n    this.compactQuery.addEventListener("change", this.onCompactChange);')
s=s.replace('  componentWillUnmount(): void {','  componentWillUnmount(): void {\n    this.compactQuery.removeEventListener("change", this.onCompactChange);')
s=s.replace("    );\n  };\n\n  private onQuantizerOptionsChange",'''    );
    if (this.state.compactView && processor === 'resize') {
      const enabled = el.checked;
      requestAnimationFrame(() => {
        const root = this.base as HTMLElement;
        const next = root.querySelector<HTMLInputElement>(
          enabled ? 'input[name="width"]' : 'input[name="resize.enable"]',
        );
        next?.focus();
        if (root.parentElement) root.parentElement.scrollTop = 0;
      });
    }
  };

  private onQuantizerOptionsChange''')
s=s.replace('{ supportedEncoderMap, editOpen }: State','{ supportedEncoderMap, editOpen, compactView }: State')
start=s.index('        <section class={' + chr(96) + '${style.optionOneCell} ${style.optionsSection}' + chr(96) + '}>')
end=s.index('        </section>',start)+len('        </section>')
section=s[start:end]
inner=section[section.index('\n')+1:section.rindex('        </section>')]
format_var='    const formatControl = (<Fragment>\n'+inner+'    </Fragment>);\n\n'
s=s[:start]+'''        {(!compactView || editOpen) && (
          <section class={style.optionOneCell + ' ' + style.optionsSection}>
            {formatControl}
          </section>
        )}'''+s[end:]
resize_start=s.index('              <Expander>\n                {processorState.resize.enabled ? (')
resize_end=s.index('              </Expander>',resize_start)+len('              </Expander>')
resize=s[resize_start:resize_end].replace('                    isVector=', '                    compact={compactView}\n                    isVector=')
s=s[:resize_start]+'''              {!(compactView && processorState.resize.enabled) && resizeControls}'''+s[resize_end:]
s=s.replace('            <div id={editId} hidden={!editOpen}>','''            <div id={editId} hidden={!editOpen}>
              {compactView && processorState.resize.enabled && resizeControls}''')
s=s.replace('''                <label class={style.sectionEnabler}>
                  Resize''','''                {!(compactView && processorState.resize.enabled) && <label class={style.sectionEnabler}>
                  Resize''',1)
s=s.replace('''                </label>
                <label class={style.sectionEnabler}>
                  Reduce palette''','''                </label>}
                <label class={style.sectionEnabler}>
                  Reduce palette''',1)
s=s.replace('''              {(!editOpen || !encoderState) && <span>Compress</span>}''','''              {compactView && !editOpen
                ? <div class={style.compactFormat}>{formatControl}</div>
                : (!editOpen || !encoderState) && <span>Compress</span>}''')
s=s.replace('''              {encoderState && editOpen && editTools}''','''              {compactView && encoderState && editOpen && processorState.resize.enabled && (
                <label class={style.compactResize}>
                  Resize
                  <Toggle
                    name="resize.enable"
                    checked={true}
                    onChange={this.onProcessorEnabledChange}
                  />
                </label>
              )}
              {encoderState && editOpen && editTools}''')
pos=s.index('    return (',s.index('    const editTools ='))
s=s[:pos]+format_var+'    const resizeControls = (\n'+resize+'\n    );\n\n'+s[pos:]
p.write_text(s)

p=BASE/'features/processors/resize/client/index.tsx';s=p.read_text()
s=s.replace('  isVector: Boolean;','  isVector: Boolean;\n  compact?: boolean;')
s=s.replace('  render({ options, isVector }: Props, { maintainAspect }: State) {','  render({ options, isVector, compact }: Props, { maintainAspect }: State) {')
start=s.index('        <label class={style.optionTextFirst}>\n          Width:')
end=s.index('        <Expander>',start)
dims=s[start:end]
s=s[:start]+'''        {!compact && dimensions}
'''+s[end:]
pos=s.index('    return (',s.index('  render({ options'))
s=s[:pos]+'''    const dimensions = (
      <div class={style.resizeDimensions} key="dimensions">
'''+dims+'''      </div>
    );
'''+s[pos:]
s=s.replace('''        onSubmit={preventDefault}
      >
        <label''','''        onSubmit={preventDefault}
      >
        {compact && dimensions}
        <label''',1)
p.write_text(s)

p=BASE/'features/encoders/webP/client/index.tsx';s=p.read_text()
qstart=s.index('''        <div class={style.optionOneCell}>
          <Range
            name="quality"''')
qend=s.index('        </div>',qstart)+len('        </div>')
quality=s[qstart:qend]
s=s[:qstart]+s[qend:]
s=s.replace('''      <form class={style.optionsSection} onSubmit={preventDefault}>
        <label''','''      <form class={style.optionsSection} onSubmit={preventDefault}>
        {!options.lossless && (
'''+quality+'''
        )}
        <label''',1)
p.write_text(s)

p=BASE/'client/lazy-app/Compress/style.css';s=p.read_text()
s=s.replace('grid-template-rows: max-content minmax(clamp(40px, calc(100vh - 320px), 80px), 1fr) minmax(0, max-content);','grid-template-rows: max-content minmax(clamp(160px, calc(100vh - 200px), 200px), 1fr) minmax(0, max-content);')
s+='''
/* Short windows keep the photograph above the current parameter and both outputs. */
@media (max-width: 599px) and (max-height: 480px) {
  .multi-panel {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: minmax(0, 1fr) 50px;
    gap: 0;
  }
  .multi-panel > :nth-child(1) { grid-area: 2 / 1 / 3 / 2; margin: 0; }
  .multi-panel > :nth-child(3) { grid-area: 2 / 2 / 3 / 3; margin: 0; }
  .multi-panel > :nth-child(2),
  .multi-panel > :nth-child(4) {
    grid-area: 1 / 1 / 2 / 3;
    min-height: 0;
    max-height: 100%;
  }
  .multi-panel > [aria-expanded='false'] { display: none; }
}
'''
p.write_text(s)

p=BASE/'client/lazy-app/Compress/Results/style.css';s=p.read_text()
s+='''
@media (max-width: 599px) and (max-height: 480px) {
  multi-panel > :nth-child(odd) .results,
  multi-panel:has([content-expanded]) > :not([content-expanded]) .results {
    box-sizing: border-box;
    min-height: 50px;
    grid-template-columns: 18px [bubble] minmax(0, 1fr) [download] 44px;
    gap: 2px;
    padding: 0;
    border-radius: 0;
    border-top: 2px solid var(--main-theme-color);
  }
  .expand-arrow { margin: 0 2px; }
  .byte-value,
  multi-panel:has([content-expanded]) > :not([content-expanded]) .byte-value { font-size: 18px; }
  .type-label,
  multi-panel:has([content-expanded]) > :not([content-expanded]) .type-label {
    display: block;
    margin: 0;
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .percent-info { display: none; }
  .download { border-radius: 4px; }
}
'''
p.write_text(s)

p=BASE/'client/lazy-app/Compress/Options/style.css';s=p.read_text()
s+='''
.resize-dimensions { display: contents; }
.compact-format { min-width: 0; }
.compact-resize {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
@media (max-width: 599px) and (max-height: 480px) {
  .controls-title { padding: 0 8px; }
  .controls-title .title-and-buttons { gap: 4px; }
  .edit-disclosure { min-width: 52px; gap: 4px; padding: 0 4px; }
  .compact-format select {
    height: 44px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 600;
  }
  .compact-format svg { fill: currentColor; }
  .resize-dimensions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .resize-dimensions .option-text-first {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 4px;
    padding: 4px;
    font-size: 13px;
  }
  .resize-dimensions .text-field { min-height: 44px; font-size: 16px; }
  .option-one-cell { padding: 4px 8px; }
}
'''
p.write_text(s)

p=BASE/'client/lazy-app/Compress/Options/Range/style.css';s=p.read_text()
s+='''
@media (max-width: 599px) and (max-height: 480px) {
  .range {
    grid-template-columns: max-content minmax(0, 1fr) 54px;
    align-items: center;
    gap: 8px;
    min-height: 44px;
  }
  .label-text { grid-area: 1 / 1; }
  .range-wc-container { grid-area: 1 / 2; }
  .text-input { grid-area: 1 / 3; left: 0; min-height: 44px; font-size: 16px; }
}
'''
p.write_text(s)

p=BASE/'shared/custom-els/snack-bar/index.ts';s=p.read_text()
s=s.replace('  timeout?: number;', '  timeout?: number;\n  placement?: "corner";')
s=s.replace("  el.className = style.snackbar;", '  el.className = style.snackbar;\n  if (options.placement) el.setAttribute("data-placement", options.placement);')
p.write_text(s)
p=BASE/'client/lazy-app/sw-bridge/index.ts';s=p.read_text().replace("showSnack('Ready to work offline', { timeout: 5000 });", "showSnack('Ready to work offline', { timeout: 5000, placement: 'corner' });");p.write_text(s)
p=BASE/'shared/prerendered-app/Intro/index.tsx';s=p.read_text().replace('<div class={style.intro}>','<div class={style.intro} data-squoosh-intro="">');p.write_text(s)
p=BASE/'shared/custom-els/snack-bar/styles.css';s=p.read_text()
s+='''
.snackbar[data-placement='corner'] {
  top: 24px;
  right: 24px;
  bottom: auto;
  left: auto;
  margin-left: 0;
  border-radius: 6px;
}
.snackbar[data-placement='corner'] .button { min-height: 44px; }
@media (max-width: 599px) {
  .snackbar[data-placement='corner'] {
    top: 58px;
    left: 12px;
    right: 12px;
    width: calc(100% - 24px);
  }
  body:has([data-squoosh-intro]) .snackbar[data-placement='corner'] { top: 90px; }
}
'''
p.write_text(s)
print('Implemented focused compact settings, paired dimensions, combined output footer, and first-launch notice placement in 11 handwritten source files.')
