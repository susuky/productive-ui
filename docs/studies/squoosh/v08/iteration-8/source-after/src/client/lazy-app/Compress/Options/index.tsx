import { h, Component, Fragment } from 'preact';

import * as style from './style.css';
import 'add-css:./style.css';
import { cleanSet, cleanMerge } from '../../util/clean-modify';

import type { SourceImage, OutputType } from '..';
import {
  EncoderOptions,
  EncoderState,
  ProcessorState,
  ProcessorOptions,
  encoderMap,
} from '../../feature-meta';
import Expander from './Expander';
import Toggle from './Toggle';
import Select from './Select';
import { Options as QuantOptionsComponent } from 'features/processors/quantize/client';
import { Options as ResizeOptionsComponent } from 'features/processors/resize/client';
import { ImportIcon, SaveIcon, SwapIcon, Arrow } from 'client/lazy-app/icons';

interface Props {
  index: 0 | 1;
  mobileView: boolean;
  editOpen: boolean;
  maintainAspect: boolean;
  onEditOpenChange(index: 0 | 1, open: boolean): void;
  onMaintainAspectChange(index: 0 | 1, maintain: boolean): void;
  source?: SourceImage;
  encoderState?: EncoderState;
  processorState: ProcessorState;
  onEncoderTypeChange(index: 0 | 1, newType: OutputType): void;
  onEncoderOptionsChange(index: 0 | 1, newOptions: EncoderOptions): void;
  onProcessorOptionsChange(index: 0 | 1, newOptions: ProcessorState): void;
  onCopyToOtherSideClick(index: 0 | 1): void;
  onSaveSideSettingsClick(index: 0 | 1): void;
  onImportSideSettingsClick(index: 0 | 1): void;
}

interface State {
  compactView: boolean;
  supportedEncoderMap?: PartialButNotUndefined<typeof encoderMap>;
  leftSideSettings?: string | null;
  rightSideSettings?: string | null;
}

type PartialButNotUndefined<T> = {
  [P in keyof T]: T[P];
};

const supportedEncoderMapP: Promise<PartialButNotUndefined<typeof encoderMap>> =
  (async () => {
    const supportedEncoderMap: PartialButNotUndefined<typeof encoderMap> = {
      ...encoderMap,
    };

    // Filter out entries where the feature test fails
    await Promise.all(
      Object.entries(encoderMap).map(async ([encoderName, details]) => {
        if ('featureTest' in details && !(await details.featureTest())) {
          delete supportedEncoderMap[encoderName as keyof typeof encoderMap];
        }
      }),
    );

    return supportedEncoderMap;
  })();

export default class Options extends Component<Props, State> {
  state: State = {
    compactView: matchMedia("(max-width: 599px) and (max-height: 480px)").matches,
    supportedEncoderMap: undefined,
    leftSideSettings: localStorage.getItem('leftSideSettings'),
    rightSideSettings: localStorage.getItem('rightSideSettings'),
  };

  private compactQuery = matchMedia("(max-width: 599px) and (max-height: 480px)");
  private onCompactChange = () => this.setState({ compactView: this.compactQuery.matches });

  constructor() {
    super();
    supportedEncoderMapP.then((supportedEncoderMap) =>
      this.setState({ supportedEncoderMap }),
    );
  }

  private setLeftSideSettings = () => {
    this.setState({
      leftSideSettings: localStorage.getItem('leftSideSettings'),
    });
  };

  private setRightSideSettings = () => {
    this.setState({
      rightSideSettings: localStorage.getItem('rightSideSettings'),
    });
  };

  componentDidMount(): void {
    this.compactQuery.addEventListener("change", this.onCompactChange);
    // Changing the state when side setting is stored in localstorage
    window.addEventListener('leftSideSettings', this.setLeftSideSettings);
    window.addEventListener('rightSideSettings', this.setRightSideSettings);
  }

  componentWillUnmount(): void {
    this.compactQuery.removeEventListener("change", this.onCompactChange);
    window.removeEventListener('leftSideSettings', this.setLeftSideSettings);
    window.removeEventListener('removeSideSettings', this.setRightSideSettings);
  }

  private onEncoderTypeChange = (event: Event) => {
    const el = event.currentTarget as HTMLSelectElement;

    // The select element only has values matching encoder types,
    // so 'as' is safe here.
    const type = el.value as OutputType;
    this.props.onEncoderTypeChange(this.props.index, type);
  };

  private onProcessorEnabledChange = (event: Event) => {
    const el = event.currentTarget as HTMLInputElement;
    const processor = el.name.split('.')[0] as keyof ProcessorState;

    this.props.onProcessorOptionsChange(
      this.props.index,
      cleanSet(this.props.processorState, `${processor}.enabled`, el.checked),
    );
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

  private onQuantizerOptionsChange = (opts: ProcessorOptions['quantize']) => {
    this.props.onProcessorOptionsChange(
      this.props.index,
      cleanMerge(this.props.processorState, 'quantize', opts),
    );
  };

  private onResizeOptionsChange = (opts: ProcessorOptions['resize']) => {
    this.props.onProcessorOptionsChange(
      this.props.index,
      cleanMerge(this.props.processorState, 'resize', opts),
    );
  };

  private onEncoderOptionsChange = (newOptions: EncoderOptions) => {
    this.props.onEncoderOptionsChange(this.props.index, newOptions);
  };

  private onCopyToOtherSideClick = () => {
    this.props.onCopyToOtherSideClick(this.props.index);
  };

  private onSaveSideSettingClick = () => {
    this.props.onSaveSideSettingsClick(this.props.index);
  };

  private onImportSideSettingsClick = () => {
    this.props.onImportSideSettingsClick(this.props.index);
  };

  private toggleEdit = () => {
    this.props.onEditOpenChange(this.props.index, !this.props.editOpen);
    if (this.props.mobileView) requestAnimationFrame(() => {
      (this.base as HTMLElement).parentElement!.scrollTop = 0;
    });
  };

  private onMaintainAspectChange = (maintain: boolean) => {
    this.props.onMaintainAspectChange(this.props.index, maintain);
  };

  render(
    { source, encoderState, processorState, mobileView, index, editOpen, maintainAspect }: Props,
    { supportedEncoderMap, compactView }: State,
  ) {
    const encoder = encoderState && encoderMap[encoderState.type];
    const EncoderOptionComponent =
      encoder && 'Options' in encoder ? encoder.Options : undefined;

    const editId = 'image-edits-' + index;
    const edits = [
      processorState.resize.enabled ? 'Resize' : '',
      processorState.quantize.enabled ? 'Palette' : '',
    ]
      .filter(Boolean)
      .join(', ');
    const editTools = (
      <Fragment>
        <button
          class={style.copyOverButton}
          title="Copy settings to other side"
          onClick={this.onCopyToOtherSideClick}
        >
          <SwapIcon />
        </button>
        <button
          class={style.saveButton}
          title="Save side settings"
          onClick={this.onSaveSideSettingClick}
        >
          <SaveIcon />
        </button>
        <button
          class={
            style.importButton +
            ' ' +
            (!this.state.leftSideSettings && this.props.index === 0
              ? style.buttonOpacity
              : '') +
            ' ' +
            (!this.state.rightSideSettings && this.props.index === 1
              ? style.buttonOpacity
              : '')
          }
          title="Import saved side settings"
          onClick={this.onImportSideSettingsClick}
          disabled={
            // Disabled if this side's settings haven't been saved
            (!this.state.leftSideSettings && this.props.index === 0) ||
            (!this.state.rightSideSettings && this.props.index === 1)
          }
        >
          <ImportIcon />
        </button>
      </Fragment>
    );

    const formatControl = (<Fragment>
          {supportedEncoderMap ? (
            <Select
              aria-label="Compression format"
              value={encoderState ? encoderState.type : 'identity'}
              onChange={this.onEncoderTypeChange}
              large
            >
              <option value="identity">{`Original Image ${
                this.props.source ? `(${this.props.source.file.name})` : ''
              }`}</option>
              {Object.entries(supportedEncoderMap).map(([type, encoder]) => (
                <option value={type}>{encoder.meta.label}</option>
              ))}
            </Select>
          ) : (
            <Select large>
              <option>Loading…</option>
            </Select>
          )}
    </Fragment>);

    const resizeControls = (
              <Expander key="resize-controls">
                {processorState.resize.enabled ? (
                  <ResizeOptionsComponent
                    isVector={Boolean(source && source.vectorImage)}
                    inputWidth={source ? source.preprocessed.width : 1}
                    inputHeight={source ? source.preprocessed.height : 1}
                    options={processorState.resize}
                    maintainAspect={maintainAspect}
                    onMaintainAspectChange={this.onMaintainAspectChange}
                    onChange={this.onResizeOptionsChange}
                  />
                ) : null}
              </Expander>
    );

    return (
      <div
        class={
          style.optionsScroller +
          ' ' +
          (encoderState ? '' : style.originalImage)
        }
      >
        <h3 class={style.optionsTitle + ' ' + style.controlsTitle}>
            <div class={style.titleAndButtons}>
              {compactView && !editOpen
                ? <div class={style.compactFormat}>{formatControl}</div>
                : (!editOpen || !encoderState) && <span>Compress</span>}
              {encoderState && (
                <button
                  type="button"
                  class={style.editDisclosure}
                  aria-label={
                    edits ? 'Edit image, ' + edits + ' enabled' : 'Edit image'
                  }
                  aria-controls={editId}
                  aria-expanded={editOpen}
                  onClick={this.toggleEdit}
                >
                  Edit
                  {edits && (
                    <span class={style.editsApplied} aria-hidden="true" />
                  )}
                  <Arrow />
                </button>
              )}
              {compactView && encoderState && editOpen && processorState.resize.enabled && (
                <label class={style.compactResize}>
                  Resize
                  <Toggle
                    name="resize.enable"
                    checked={true}
                    onChange={this.onProcessorEnabledChange}
                  />
                </label>
              )}
              {encoderState && editOpen && editTools}
            </div>
          </h3>
        <Expander>
          {!encoderState ? null : (
            <div id={editId} class={style.imageEdits} hidden={!editOpen}>
              <div class={style.editToggles}>
                {!(compactView && processorState.resize.enabled) && <label class={style.sectionEnabler}>
                  Resize
                  <Toggle
                    name="resize.enable"
                    checked={!!processorState.resize.enabled}
                    onChange={this.onProcessorEnabledChange}
                  />
                </label>}
                <label class={style.sectionEnabler}>
                  Reduce palette
                  <Toggle
                    name="quantize.enable"
                    checked={!!processorState.quantize.enabled}
                    onChange={this.onProcessorEnabledChange}
                  />
                </label>
              </div>
              <div class={style.resizeControls}>{resizeControls}</div>

              <Expander>
                {processorState.quantize.enabled ? (
                  <QuantOptionsComponent
                    options={processorState.quantize}
                    onChange={this.onQuantizerOptionsChange}
                  />
                ) : null}
              </Expander>
            </div>
          )}
        </Expander>

        {(!compactView || editOpen) && (
          <section class={style.optionOneCell + ' ' + style.optionsSection}>
            {formatControl}
          </section>
        )}

        <Expander>
          {EncoderOptionComponent && (
            <EncoderOptionComponent
              options={
                // Casting options, as encoderOptionsComponentMap[encodeData.type] ensures
                // the correct type, but typescript isn't smart enough.
                encoderState!.options as any
              }
              onChange={this.onEncoderOptionsChange}
            />
          )}
        </Expander>
      </div>
    );
  }
}
