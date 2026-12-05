// Modified by Productive UI v0.7: native settings disclosure separate from Download.
import { h, Component, Fragment } from 'preact';

import * as style from './style.css';
import 'add-css:./style.css';
import 'shared/custom-els/loading-spinner';
import { SourceImage } from '../';
import prettyBytes from './pretty-bytes';
import { Arrow, DownloadIcon } from 'client/lazy-app/icons';

interface Props {
  loading: boolean;
  source?: SourceImage;
  imageFile?: File;
  downloadUrl?: string;
  flipSide: boolean;
  typeLabel: string;
}

export default class Results extends Component<Props> {
  private onDownload = (event: MouseEvent) => {
    if (this.props.loading || !this.props.downloadUrl || !this.props.imageFile || !this.props.source) {
      event.preventDefault();
      return;
    }
    // GA can’t do floats. So we round to ints. We're deliberately rounding to nearest kilobyte to
    // avoid cases where exact image sizes leak something interesting about the user.
    const before = Math.round(this.props.source!.file.size / 1024);
    const after = Math.round(this.props.imageFile!.size / 1024);
    const change = Math.round((after / before) * 1000);

    ga('send', 'event', 'compression', 'download', {
      metric1: before,
      metric2: after,
      metric3: change,
    });
  };

  render(
    { source, imageFile, downloadUrl, flipSide, typeLabel, loading }: Props,
  ) {
    const prettySize = imageFile && prettyBytes(imageFile.size);
    const isOriginal = !source || !imageFile || source.file === imageFile;
    let diff;
    let percent;

    if (source && imageFile) {
      diff = imageFile.size / source.file.size;
      const absolutePercent = Math.round(Math.abs(diff) * 100);
      percent = diff > 1 ? absolutePercent - 100 : 100 - absolutePercent;
    }

    return (
      <div
        class={
          (flipSide ? style.resultsRight : style.resultsLeft) +
          ' ' +
          (isOriginal ? style.isOriginal : '')
        }
      >
        <button
          type="button"
          class={style.panelToggle}
          data-panel-toggle=""
          aria-label={`${typeLabel} settings`}
        />
        <div class={style.expandArrow}>
          <Arrow />
        </div>
        <div class={style.bubble} aria-live="polite" aria-busy={loading}>
          <div class={style.bubbleInner}>
            <div class={style.sizeInfo}>
              <div class={style.fileSize}>
                {loading ? (
                  <span class={style.pending}>Updating…</span>
                ) : prettySize ? (
                  <Fragment>
                    <span class={style.byteValue}>{prettySize.value}</span>{' '}
                    <span class={style.unit}>{prettySize.unit}</span>
                    <span class={style.typeLabel} title={typeLabel}>
                      {isOriginal ? 'Input' : typeLabel}
                    </span>
                  </Fragment>
                ) : (
                  '…'
                )}
              </div>
            </div>
            {!loading && <div class={style.percentInfo}>
              <div
                class={style.percentOutput}
                aria-label={(percent || 0) + (diff && diff > 1 ? '% larger' : '% smaller')}
              >
                {diff && diff !== 1 && (
                  <span class={style.sizeDirection}>
                    {diff < 1 ? '↓' : '↑'}
                  </span>
                )}
                <span class={style.sizeValue}>{percent || 0}</span>
                <span class={style.percentChar}>%</span>
              </div>
            </div>}
          </div>
        </div>
        <a
          class={loading || !downloadUrl ? style.downloadDisable : style.download}
          href={loading ? undefined : downloadUrl}
          role="link"
          tabIndex={0}
          aria-disabled={loading || !downloadUrl}
          aria-busy={loading}
          download={imageFile ? imageFile.name : ''}
          title={loading ? "Updating " + typeLabel : "Download"}
          aria-label={"Download " + typeLabel}
          onClick={this.onDownload}
        >
          <div class={style.downloadIcon}>
            <DownloadIcon />
          </div>
          {loading && <loading-spinner />}
        </a>
      </div>
    );
  }
}
