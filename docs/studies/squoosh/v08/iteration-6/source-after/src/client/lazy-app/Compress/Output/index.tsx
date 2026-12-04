// Productive UI v08: keep fitted images framed across viewport and image changes.
import { h, Component, Fragment } from 'preact';
import type PinchZoom from './custom-els/PinchZoom';
import type MultiPanel from '../custom-els/MultiPanel';
import type { ScaleToOpts } from './custom-els/PinchZoom';
import './custom-els/PinchZoom';
import './custom-els/TwoUp';
import * as style from './style.css';
import 'add-css:./style.css';
import { shallowEqual, isSafari } from '../../util';
import {
  ToggleAliasingIcon,
  ToggleAliasingActiveIcon,
  ToggleBackgroundIcon,
  AddIcon,
  RemoveIcon,
  ToggleBackgroundActiveIcon,
  RotateIcon,
} from '../../icons';
import { twoUpHandle } from './custom-els/TwoUp/styles.css';
import type { PreprocessorState } from '../../feature-meta';
import { cleanSet } from '../../util/clean-modify';
import type { SourceImage } from '../../Compress';
import { linkRef } from 'shared/prerendered-app/util';
import { drawDataToCanvas } from 'client/lazy-app/util/canvas';
interface Props {
  source?: SourceImage;
  preprocessorState?: PreprocessorState;
  mobileView: boolean;
  leftCompressed?: ImageData;
  rightCompressed?: ImageData;
  leftImgContain: boolean;
  rightImgContain: boolean;
  onPreprocessorChange: (newState: PreprocessorState) => void;
}

interface State {
  scale: number;
  editingScale: boolean;
  altBackground: boolean;
  aliasing: boolean;
  fitFeedback: string;
  fitted: boolean;
  viewOptionsOpen: boolean;
}

const scaleToOpts: ScaleToOpts = {
  originX: '50%',
  originY: '50%',
  relativeTo: 'container',
  allowChangeEvent: true,
};

export default class Output extends Component<Props, State> {
  state: State = {
    scale: 1,
    editingScale: false,
    altBackground: false,
    aliasing: false,
    fitFeedback: '',
    fitted: false,
    viewOptionsOpen: false,
  };
  canvasLeft?: HTMLCanvasElement;
  canvasRight?: HTMLCanvasElement;
  pinchZoomLeft?: PinchZoom;
  pinchZoomRight?: PinchZoom;
  scaleInput?: HTMLInputElement;
  controls?: HTMLDivElement;
  viewOptions?: HTMLDivElement;
  viewOptionsToggle?: HTMLButtonElement;
  private fitFeedbackTimer = 0;
  private fitFrame = 0;
  private fitObserver?: ResizeObserver;
  retargetedEvents = new WeakSet<Event>();

  componentDidMount() {
    document.addEventListener("pointerdown", this.onOutsideViewOptions);
    document.addEventListener("keydown", this.onViewOptionsKeyDown);
    this.fitObserver = new ResizeObserver(this.queueFit);
    this.observeFitArea();
    const leftDraw = this.leftDrawable();
    const rightDraw = this.rightDrawable();

    // Reset the pinch zoom, which may have an position set from the previous view, after pressing
    // the back button.
    this.pinchZoomLeft!.setTransform({
      allowChangeEvent: true,
      x: 0,
      y: 0,
      scale: 1,
    });

    if (this.canvasLeft && leftDraw) {
      drawDataToCanvas(this.canvasLeft, leftDraw);
    }
    if (this.canvasRight && rightDraw) {
      drawDataToCanvas(this.canvasRight, rightDraw);
    }
  }

  componentWillUnmount() {
    document.removeEventListener("pointerdown", this.onOutsideViewOptions);
    document.removeEventListener("keydown", this.onViewOptionsKeyDown);
    window.clearTimeout(this.fitFeedbackTimer);
    cancelAnimationFrame(this.fitFrame);
    this.fitObserver?.disconnect();
  }

  componentDidUpdate(prevProps: Props, prevState: State) {
    const prevLeftDraw = this.leftDrawable(prevProps);
    const prevRightDraw = this.rightDrawable(prevProps);
    const leftDraw = this.leftDrawable();
    const rightDraw = this.rightDrawable();
    const sourceFileChanged =
      // Has the value become (un)defined?
      !!this.props.source !== !!prevProps.source ||
      // Or has the file changed?
      (this.props.source &&
        prevProps.source &&
        this.props.source.file !== prevProps.source.file);

    const oldSourceData = prevProps.source && prevProps.source.preprocessed;
    const newSourceData = this.props.source && this.props.source.preprocessed;
    const pinchZoom = this.pinchZoomLeft!;

    if (sourceFileChanged) {
      // A new image begins framed; later manual zoom/pan remains the user's choice.
      this.setState({ fitted: true, fitFeedback: '' }, this.queueFit);
    } else if (
      oldSourceData &&
      newSourceData &&
      oldSourceData !== newSourceData
    ) {
      // Since the pinch zoom transform origin is the top-left of the content, we need to flip
      // things around a bit when the content size changes, so the new content appears as if it were
      // central to the previous content.
      const scaleChange = 1 - pinchZoom.scale;
      const oldXScaleOffset = (oldSourceData.width / 2) * scaleChange;
      const oldYScaleOffset = (oldSourceData.height / 2) * scaleChange;

      pinchZoom.setTransform({
        allowChangeEvent: true,
        x: pinchZoom.x - oldXScaleOffset + oldYScaleOffset,
        y: pinchZoom.y - oldYScaleOffset + oldXScaleOffset,
      });
    }

    if (leftDraw && leftDraw !== prevLeftDraw && this.canvasLeft) {
      drawDataToCanvas(this.canvasLeft, leftDraw);
    }
    if (rightDraw && rightDraw !== prevRightDraw && this.canvasRight) {
      drawDataToCanvas(this.canvasRight, rightDraw);
    }
    if (this.props.mobileView !== prevProps.mobileView) this.observeFitArea();
    if (!sourceFileChanged && (oldSourceData !== newSourceData || this.props.mobileView !== prevProps.mobileView)) this.queueFit();
  }

  shouldComponentUpdate(nextProps: Props, nextState: State) {
    return (
      !shallowEqual(this.props, nextProps) ||
      !shallowEqual(this.state, nextState)
    );
  }

  private leftDrawable(props: Props = this.props): ImageData | undefined {
    return props.leftCompressed || (props.source && props.source.preprocessed);
  }

  private rightDrawable(props: Props = this.props): ImageData | undefined {
    return props.rightCompressed || (props.source && props.source.preprocessed);
  }

  private toggleViewOptions = () => {
    this.setState({ viewOptionsOpen: !this.state.viewOptionsOpen });
  };

  private onOutsideViewOptions = (event: PointerEvent) => {
    if (this.state.viewOptionsOpen && !this.viewOptions?.contains(event.target as Node)) {
      this.setState({ viewOptionsOpen: false });
    }
  };

  private onViewOptionsKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.state.viewOptionsOpen) return;
    event.preventDefault();
    this.setState({ viewOptionsOpen: false }, () => this.viewOptionsToggle?.focus());
  };

  private toggleAliasing = () => {
    this.setState((state) => ({
      aliasing: !state.aliasing,
    }));
  };

  private toggleBackground = () => {
    this.setState({
      altBackground: !this.state.altBackground,
    });
  };

  private manualZoom = () => {
    cancelAnimationFrame(this.fitFrame);
    if (this.state.fitted) this.setState({ fitted: false, fitFeedback: '' });
  };

  private observeFitArea = () => {
    this.fitObserver?.disconnect();
    if (this.pinchZoomLeft) this.fitObserver?.observe(this.pinchZoomLeft);
    if (this.controls) this.fitObserver?.observe(this.controls);
    this.controls?.parentElement?.querySelectorAll('[data-fit-panel]').forEach((panel) => {
      this.fitObserver?.observe(panel);
    });
  };

  private queueFit = () => {
    if (!this.state.fitted) return;
    cancelAnimationFrame(this.fitFrame);
    this.fitFrame = requestAnimationFrame(() => {
      if (this.state.fitted) void this.applyFit(false);
    });
  };

  private zoomIn = () => {
    this.manualZoom();
    if (!this.pinchZoomLeft) throw Error('Missing pinch-zoom element');
    this.pinchZoomLeft.scaleTo(this.state.scale * 1.25, scaleToOpts);
  };

  private zoomOut = () => {
    this.manualZoom();
    if (!this.pinchZoomLeft) throw Error('Missing pinch-zoom element');
    this.pinchZoomLeft.scaleTo(this.state.scale / 1.25, scaleToOpts);
  };

  // Fit into the actual unobscured work area, not the canvas behind the tools.
  private fitImage = () => this.applyFit(true);

  private applyFit = async (announce: boolean): Promise<void> => {
    const zoom = this.pinchZoomLeft;
    const canvas = this.canvasLeft;
    const controls = this.controls;
    if (
      !zoom ||
      !canvas ||
      !controls ||
      !canvas.offsetWidth ||
      !canvas.offsetHeight
    )
      return;

    const stage = zoom.getBoundingClientRect();
    const toolbar = controls.getBoundingClientRect();
    const panels = Array.from(
      controls.parentElement!.querySelectorAll('[data-fit-panel]'),
    ).map((panel) => panel.getBoundingClientRect());
    const back = controls
      .parentElement!.querySelector('[data-fit-back]')!
      .getBoundingClientRect();
    const toolbarAtTop = toolbar.top < stage.top + stage.height / 2;
    const margin = 12;
    const imageW = canvas.offsetWidth;
    const imageH = canvas.offsetHeight;
    const regions = this.props.mobileView
      ? [
          {
            left: stage.left,
            right: stage.right,
            top: Math.max(toolbar.bottom, back.bottom),
            bottom: Math.min(stage.bottom, ...panels.map((panel) => panel.top)),
          },
        ]
      : [
          {
            left: stage.left,
            right: stage.right,
            top: Math.max(back.bottom, toolbarAtTop ? toolbar.bottom : stage.top),
            bottom: Math.min(
              stage.bottom,
              toolbarAtTop ? stage.bottom : toolbar.top,
              ...panels.map((panel) => panel.top),
            ),
          },
          {
            left: Math.max(stage.left, panels[0]?.right || stage.left),
            right: Math.min(stage.right, panels[1]?.left || stage.right),
            top: toolbarAtTop ? toolbar.bottom : stage.top,
            bottom: toolbarAtTop ? stage.bottom : toolbar.top,
          },
        ];
    const fits = regions
      .map((region) => ({
        ...region,
        scale: Math.min(
          1,
          (region.right - region.left - margin * 2) / imageW,
          (region.bottom - region.top - margin * 2) / imageH,
        ),
      }))
      .filter((region) => region.scale > 0);
    const fit = fits.sort((a, b) => b.scale - a.scale)[0];

    // On a phone the settings can cover the canvas. An explicit Fit request
    // closes the existing panel only when it would limit the image framing.
    const panel = controls.parentElement!.querySelector(
      'multi-panel',
    ) as MultiPanel | null;
    const preferredScale = Math.min(
      1,
      (stage.width - margin * 2) / imageW,
      (stage.bottom - toolbar.bottom - margin * 2) / imageH,
    );
    if (
      announce &&
      this.props.mobileView &&
      panel?.querySelector('[content-expanded]') &&
      (!fit || fit.scale < preferredScale)
    ) {
      await panel.closeAll();
      return this.applyFit(announce);
    }
    if (!fit || fit.scale < 0.01) return;

    const scale = fit.scale;
    // Canvas is centered by flex layout before its translate/scale transform.
    const baseX = stage.left + (stage.width - imageW) / 2;
    const baseY = stage.top + (stage.height - imageH) / 2;
    zoom.setTransform({
      scale,
      x: (fit.left + fit.right - imageW * scale) / 2 - baseX,
      y: (fit.top + fit.bottom - imageH * scale) / 2 - baseY,
      allowChangeEvent: true,
    });
    window.clearTimeout(this.fitFeedbackTimer);
    this.setState({
      fitted: true,
      fitFeedback: announce ? 'Image fitted at ' + Math.round(scale * 100) + '% zoom.' : '',
    });
    this.fitFeedbackTimer = window.setTimeout(
      () => this.setState({ fitFeedback: '' }),
      1600,
    );
  };

  private onRotateClick = () => {
    const { preprocessorState: inputProcessorState } = this.props;
    if (!inputProcessorState) return;

    const newState = cleanSet(
      inputProcessorState,
      'rotate.rotate',
      (inputProcessorState.rotate.rotate + 90) % 360,
    );

    this.props.onPreprocessorChange(newState);
  };

  private onScaleValueFocus = () => {
    this.setState({ editingScale: true }, () => {
      if (this.scaleInput) {
        // Firefox unfocuses the input straight away unless I force a style
        // calculation here. I have no idea why, but it's late and I'm quite
        // tired.
        getComputedStyle(this.scaleInput).transform;
        this.scaleInput.focus();
      }
    });
  };

  private onScaleInputBlur = () => {
    this.setState({ editingScale: false });
  };

  private onScaleInputChanged = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const percent = parseFloat(target.value);
    if (isNaN(percent)) return;
    this.manualZoom();
    if (!this.pinchZoomLeft) throw Error('Missing pinch-zoom element');

    this.pinchZoomLeft.scaleTo(percent / 100, scaleToOpts);
  };

  private onPinchZoomLeftChange = (event: Event) => {
    if (!this.pinchZoomRight || !this.pinchZoomLeft) {
      throw Error('Missing pinch-zoom element');
    }
    this.setState({
      scale: this.pinchZoomLeft.scale,
      fitFeedback: '',
    });
    this.pinchZoomRight.setTransform({
      scale: this.pinchZoomLeft.scale,
      x: this.pinchZoomLeft.x,
      y: this.pinchZoomLeft.y,
    });
  };

  /**
   * We're using two pinch zoom elements, but we want them to stay in sync. When one moves, we
   * update the position of the other. However, this is tricky when it comes to multi-touch, when
   * one finger is on one pinch-zoom, and the other finger is on the other. To overcome this, we
   * redirect all relevant pointer/touch/mouse events to the first pinch zoom element.
   *
   * @param event Event to redirect
   */
  private onRetargetableEvent = (event: Event) => {
    const targetEl = event.target as HTMLElement;
    if (!this.pinchZoomLeft) throw Error('Missing pinch-zoom element');
    // If the event is on the handle of the two-up, let it through,
    // unless it's a wheel event, in which case always let it through.
    if (event.type !== 'wheel' && targetEl.closest(`.${twoUpHandle}`)) return;
    // If we've already retargeted this event, let it through.
    if (this.retargetedEvents.has(event)) return;
    if (event.type === 'wheel' || event.type === 'touchstart' || event.type === 'mousedown' || event.type === 'pointerdown') this.manualZoom();
    // Stop the event in its tracks.
    event.stopImmediatePropagation();
    event.preventDefault();
    // Clone the event & dispatch
    // Some TypeScript trickery needed due to https://github.com/Microsoft/TypeScript/issues/3841
    const clonedEvent = new (event.constructor as typeof Event)(
      event.type,
      event,
    );
    this.retargetedEvents.add(clonedEvent);
    this.pinchZoomLeft.dispatchEvent(clonedEvent);

    // Unfocus any active element on touchend. This fixes an issue on (at least) Android Chrome,
    // where the software keyboard is hidden, but the input remains focused, then after interaction
    // with this element the keyboard reappears for NO GOOD REASON. Thanks Android.
    if (
      event.type === 'touchend' &&
      document.activeElement &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
  };

  render(
    { mobileView, leftImgContain, rightImgContain, source }: Props,
    { scale, editingScale, altBackground, aliasing, fitFeedback, fitted, viewOptionsOpen }: State,
  ) {
    const leftDraw = this.leftDrawable();
    const rightDraw = this.rightDrawable();
    // To keep position stable, the output is put in a square using the longest dimension.
    const originalImage = source && source.preprocessed;

    return (
      <Fragment>
        <div
          class={`${style.output} ${altBackground ? style.altBackground : ''}`}
        >
          <two-up
            legacy-clip-compat
            class={style.twoUp}
            orientation={mobileView ? 'vertical' : 'horizontal'}
            // Event redirecting. See onRetargetableEvent.
            onTouchStartCapture={this.onRetargetableEvent}
            onTouchEndCapture={this.onRetargetableEvent}
            onTouchMoveCapture={this.onRetargetableEvent}
            onPointerDownCapture={
              // We avoid pointer events in our PinchZoom due to a Safari bug.
              // That means we also need to avoid them here too, else we end up preventing the fallback mouse events.
              isSafari ? undefined : this.onRetargetableEvent
            }
            onMouseDownCapture={this.onRetargetableEvent}
            onWheelCapture={this.onRetargetableEvent}
          >
            <pinch-zoom
              class={style.pinchZoom}
              onChange={this.onPinchZoomLeftChange}
              ref={linkRef(this, 'pinchZoomLeft')}
            >
              <canvas
                class={`${style.pinchTarget} ${
                  aliasing ? style.pixelated : ''
                }`}
                ref={linkRef(this, 'canvasLeft')}
                width={leftDraw && leftDraw.width}
                height={leftDraw && leftDraw.height}
                style={{
                  width: originalImage ? originalImage.width : '',
                  height: originalImage ? originalImage.height : '',
                  objectFit: leftImgContain ? 'contain' : '',
                }}
              />
            </pinch-zoom>
            <pinch-zoom
              class={style.pinchZoom}
              ref={linkRef(this, 'pinchZoomRight')}
            >
              <canvas
                class={`${style.pinchTarget} ${
                  aliasing ? style.pixelated : ''
                }`}
                ref={linkRef(this, 'canvasRight')}
                width={rightDraw && rightDraw.width}
                height={rightDraw && rightDraw.height}
                style={{
                  width: originalImage ? originalImage.width : '',
                  height: originalImage ? originalImage.height : '',
                  objectFit: rightImgContain ? 'contain' : '',
                }}
              />
            </pinch-zoom>
          </two-up>
        </div>
        <div class={style.controls} ref={linkRef(this, 'controls')}>
          <div class={style.buttonGroup} role="group" aria-label="Zoom">
            <button
              class={style.fitButton + (fitted ? ' ' + style.fitConfirmed : '')}
              onClick={this.fitImage}
              title={fitFeedback || 'Fit image'}
              aria-label="Fit image"
              aria-pressed={fitted}
            >
              {fitFeedback ? 'Fitted' : 'Fit'}
            </button>
            <span class={style.fitStatus} role="status">
              {fitFeedback}
            </span>
            <button
              class={style.button}
              onClick={this.zoomOut}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <RemoveIcon />
            </button>
            {editingScale ? (
              <input
                type="number"
                aria-label="Zoom percentage"
                step="1"
                min="1"
                max="1000000"
                ref={linkRef(this, 'scaleInput')}
                class={style.zoom}
                value={Math.round(scale * 100)}
                onInput={this.onScaleInputChanged}
                onBlur={this.onScaleInputBlur}
              />
            ) : (
              <button
                type="button"
                class={style.zoom}
                aria-label={`Zoom ${Math.round(
                  scale * 100,
                )} percent, edit zoom`}
                onClick={this.onScaleValueFocus}
              >
                <span class={style.zoomValue}>{Math.round(scale * 100)}</span>%
              </button>
            )}
            <button
              class={style.lastButton}
              onClick={this.zoomIn}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <AddIcon />
            </button>
          </div>
          <div
            class={style.viewOptions + (viewOptionsOpen ? ' ' + style.viewOptionsOpen : '')}
            ref={linkRef(this, 'viewOptions')}
          >
            <button
              type="button"
              class={style.viewOptionsToggle}
              ref={linkRef(this, 'viewOptionsToggle')}
              aria-label="View options"
              aria-expanded={viewOptionsOpen}
              aria-controls="image-view-options"
              title="View options"
              onClick={this.toggleViewOptions}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
            <div id="image-view-options" class={style.buttonGroup} role="group" aria-label="Image view">
            <button
              class={style.firstButton}
              onClick={this.onRotateClick}
              title="Rotate image clockwise"
              aria-label="Rotate image clockwise"
            >
              <RotateIcon />
              <span class={style.viewLabel}>Rotate clockwise</span>
            </button>
            {!isSafari && (
              <button
                class={style.button}
                onClick={this.toggleAliasing}
                title="Pixelated preview"
                aria-label="Pixelated preview"
                aria-pressed={aliasing}
              >
                {aliasing ? (
                  <ToggleAliasingActiveIcon />
                ) : (
                  <ToggleAliasingIcon />
                )}
                <span class={style.viewLabel}>Pixelated preview</span>
              </button>
            )}
            <button
              class={style.lastButton}
              onClick={this.toggleBackground}
              title="Light background"
              aria-label="Light background"
              aria-pressed={altBackground}
            >
              {altBackground ? (
                <ToggleBackgroundActiveIcon />
              ) : (
                <ToggleBackgroundIcon />
              )}
              <span class={style.viewLabel}>Light background</span>
            </button>
            </div>
          </div>
        </div>
      </Fragment>
    );
  }
}
