from pathlib import Path
if 'candidate' not in globals():
 import argparse
 parser=argparse.ArgumentParser()
 parser.add_argument('candidate',type=Path)
 candidate=parser.parse_args().candidate
p = candidate/'src/client/lazy-app/Compress/index.tsx'
s = p.read_text()
def replace(old,new,count=1):
 global s
 assert s.count(old)==count,(old[:100],s.count(old),count)
 s=s.replace(old,new,count)
replace('  encodedSettings?: SideSettings;','  encodedSettings?: SideSettings;\n  // Settings for the downloadable file; intermediate preview settings may differ.\n  fileSettings?: SideSettings;')
replace('  onBack: () => void;','  onBack: () => void;\n  onFile: (file: File) => void;')
replace('  source?: SourceImage;\n  sides:', '  source?: SourceImage;\n  sourceError?: string;\n  sides:')
replace('    newState = cleanMerge(state, `sides.${i}`, {','    newState = cleanMerge(newState, `sides.${i}`, {')
replace('      encodedSettings: undefined,\n    });','      encodedSettings: undefined,\n      fileSettings: undefined,\n    });')
replace('      this.sourceFile = nextProps.file;\n      this.queueUpdateImage({ immediate: true });','      this.sourceFile = nextProps.file;\n      this.setState({ sourceError: undefined, loading: true }, () => {\n        this.queueUpdateImage({ immediate: true });\n      });')
replace('    this.mainAbortController.abort();\n    for (const controller', '    clearTimeout(this.updateImageTimeout);\n    this.mainAbortController.abort();\n    for (const controller')
old="""    const wasLoading =
      prevState.loading ||
      prevState.sides[0].loading ||
      prevState.sides[1].loading;
    const isLoading =
      this.state.loading ||
      this.state.sides[0].loading ||
      this.state.sides[1].loading;"""
new="""    const wasLoading = !prevState.sourceError && (
      prevState.loading ||
      prevState.sides.some((side) => !this.isResultCurrent(side, prevState))
    );
    const isLoading = !this.state.sourceError && (
      this.state.loading ||
      this.state.sides.some((side) => !this.isResultCurrent(side))
    );"""
replace(old,new)
marker='  private onCopyToOtherClick = async (index: 0 | 1) => {'
insert="""  private isResultCurrent(side: Side, state: State = this.state): boolean {
    const settings = side.fileSettings;
    const latest = side.latestSettings;
    return !!(
      side.file && side.downloadUrl && settings && state.source &&
      state.source.file === this.sourceFile &&
      !state.loading &&
      state.encodedPreprocessorState === state.preprocessorState &&
      settings.encoderState === latest.encoderState &&
      processorStateEquivalent(
        settings.processorState,
        latest.encoderState ? latest.processorState : defaultProcessorState,
      )
    );
  }

  private onReplacementFile = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.props.onFile(file);
    input.value = '';
  };

"""
replace(marker,insert+marker)
replace('    const currentState = this.state;\n\n    // State of the last completed job', '    const currentState = this.state;\n    if (currentState.sourceError && !currentState.source) return;\n\n    // State of the last completed job')
replace('          source: undefined,\n          loading: true,','          loading: true,')
replace("""        this.props.showSnack(`Source decoding error: ${err}`);
        throw err;""","""        this.mainAbortController.abort();
        this.sideAbortControllers.forEach((controller) => controller.abort());
        this.activeMainJob = undefined;
        this.activeSideJobs = [undefined, undefined];
        // A failed replacement leaves the last valid photograph and view intact.
        this.sourceFile = currentState.source?.file || mainJobState.file;
        this.setState((state) => ({
          loading: false,
          sourceError: `Couldn’t open “${mainJobState.file.name}”.`,
          sides: state.sides.map((side) => ({ ...side, loading: false })) as [Side, Side],
        }));
        return;""")
replace("""            encodedSettings: {
              processorState: jobState.processorState,
              encoderState: jobState.encoderState,
            },""","""            encodedSettings: {
              processorState: jobState.processorState,
              encoderState: jobState.encoderState,
            },
            fileSettings: {
              processorState: jobState.processorState,
              encoderState: jobState.encoderState,
            },""")
replace('{ loading, sides, source, mobileView, preprocessorState }: State,','{ loading, sides, source, sourceError, mobileView, preprocessorState }: State,')
replace('        downloadUrl={side.downloadUrl}', '        downloadUrl={this.isResultCurrent(side) ? side.downloadUrl : undefined}')
replace('        loading={loading || side.loading}', '        loading={loading || !this.isResultCurrent(side)}')
replace('        <Output\n','        {(!sourceError || source) && <Output\n')
replace('          onPreprocessorChange={this.onPreprocessorChange}\n        />','          onPreprocessorChange={this.onPreprocessorChange}\n        />}')
replace('        {mobileView ? (',"""        {sourceError && (
          <div class={style.sourceError + (!source ? ' ' + style.emptyError : '')} role="alert">
            <span>{sourceError}</span>
            <label class={style.pickImage}>
              Choose image
              <input type="file" accept="image/*" onChange={this.onReplacementFile} />
            </label>
          </div>
        )}
        {(!sourceError || source) && (mobileView ? (""")
replace('        )}\n      </div>\n    );','        ))}\n      </div>\n    );')
p.write_text(s)
p = candidate/'src/client/initial-app/App/index.tsx'
s = p.read_text().replace('<Compress file={file!} showSnack={this.showSnack} onBack={back} />','<Compress file={file!} showSnack={this.showSnack} onBack={back} onFile={this.onIntroPickFile} />')
p.write_text(s)
p = candidate/'src/client/lazy-app/Compress/Results/index.tsx'
s = p.read_text()
start=s.index('interface State {')
end=s.index('  private onDownload',start)
s=s[:start]+"""export default class Results extends Component<Props> {
"""+s[end:]
s=s.replace('  private onDownload = () => {',"""  private onDownload = (event: MouseEvent) => {
    if (this.props.loading || !this.props.downloadUrl || !this.props.imageFile || !this.props.source) {
      event.preventDefault();
      return;
    }""")
s=s.replace("""    { source, imageFile, downloadUrl, flipSide, typeLabel }: Props,
    { showLoadingState }: State,""","""    { source, imageFile, downloadUrl, flipSide, typeLabel, loading }: Props,""")
s=s.replace('        <div class={style.bubble}>','        <div class={style.bubble} aria-live="polite" aria-busy={loading}>')
s=s.replace('                {prettySize ? (',"""                {loading ? (
                  <span class={style.pending}>Updating…</span>
                ) : prettySize ? (""")
s=s.replace('            <div class={style.percentInfo}>','            {!loading && <div class={style.percentInfo}>')
s=s.replace('            </div>\n          </div>\n        </div>\n        <a','            </div>}\n          </div>\n        </div>\n        <a')
s=s.replace('class={showLoadingState ? style.downloadDisable : style.download}','class={loading || !downloadUrl ? style.downloadDisable : style.download}')
s=s.replace('          href={downloadUrl}','          href={loading ? undefined : downloadUrl}\n          role="link"\n          tabIndex={0}\n          aria-disabled={loading || !downloadUrl}\n          aria-busy={loading}')
s=s.replace('          title="Download"','          title={loading ? "Updating " + typeLabel : "Download"}')
s=s.replace('{showLoadingState && <loading-spinner />}','{loading && <loading-spinner />}')
p.write_text(s)
p=candidate/'src/client/lazy-app/Compress/Results/style.css'
s=p.read_text().replace('--size: 23px;', '--size: 23px;\n  --delay: 0ms;').replace('.download-disable { composes: download; pointer-events: none; }','.download-disable { composes: download; cursor: progress; }')
s+='\n.pending { font-size: 14px; line-height: 1.25; color: #e7edef; overflow-wrap: anywhere; }\n'
p.write_text(s)
p=candidate/'src/client/lazy-app/Compress/style.css'
s=p.read_text()+"""
/* Source failures stay with the input and clear on the next selection. */
.source-error {
  position: absolute;
  z-index: 5;
  top: 74px;
  left: 50%;
  transform: translateX(-50%);
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100% - 32px);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 12px 16px;
  border: 1px solid #686d72;
  border-radius: 8px;
  color: #fff;
  background: #25282b;
  font-size: 16px;
  line-height: 1.45;
}
.source-error > span { flex: 1 1 240px; overflow-wrap: anywhere; }
.empty-error { top: 50%; transform: translate(-50%, -50%); max-width: min(440px, calc(100% - 32px)); }
.pick-image {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 5px;
  background: var(--blue);
  color: #152329;
  font-weight: 600;
  cursor: pointer;
}
.pick-image:focus-within { outline: 2px solid white; outline-offset: 3px; }
.pick-image input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
"""
p.write_text(s)
print('CHANGED',*[str(p.relative_to(candidate)) for p in [
 candidate/'src/client/lazy-app/Compress/index.tsx',
 candidate/'src/client/initial-app/App/index.tsx',
 candidate/'src/client/lazy-app/Compress/Results/index.tsx',
 candidate/'src/client/lazy-app/Compress/Results/style.css',
 candidate/'src/client/lazy-app/Compress/style.css']])
