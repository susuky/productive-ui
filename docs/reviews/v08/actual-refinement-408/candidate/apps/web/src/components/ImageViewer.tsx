import * as React from 'react';
import { Button, Icon } from './ui.tsx';
import { coachText as c } from '../lib/coach-copy.ts';
import './ImageViewer.css';

export function ImageViewer({ src, name, onClose }: { src: string; name: string; onClose: () => void }) {
    const dialog = React.useRef<HTMLDialogElement>(null), viewport = React.useRef<HTMLDivElement>(null);
    const zoomOptions = React.useRef<HTMLDetailsElement>(null);
    const [natural, setNatural] = React.useState({ width: 0, height: 0 });
    const [bounds, setBounds] = React.useState({ width: 0, height: 0 });
    const [manualScale, setManualScale] = React.useState<number | null>(null);
    const center = React.useRef<{ x: number; y: number } | null>(null);
    const fit = natural.width && bounds.width ? Math.min(1, bounds.width / natural.width, bounds.height / natural.height) : 1;
    const scale = manualScale ?? fit;
    React.useEffect(() => {
        const element = dialog.current!;
        const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        element.showModal();
        const observer = new ResizeObserver(entries => {
            const box = entries[0].contentRect;
            setBounds({ width: box.width, height: box.height });
        });
        observer.observe(viewport.current!);
        return () => { observer.disconnect(); element.close(); document.documentElement.style.overflow = previousOverflow; requestAnimationFrame(() => returnFocus?.focus({ preventScroll: true })); };
    }, []);
    React.useLayoutEffect(() => {
        const element = viewport.current, position = center.current;
        if (element && position) {
            element.scrollLeft = position.x * natural.width * scale - element.clientWidth / 2;
            element.scrollTop = position.y * natural.height * scale - element.clientHeight / 2;
            center.current = null;
        }
    }, [scale, natural]);
    const zoom = (next: number | null) => {
        const element = viewport.current;
        if (element && natural.width) center.current = {
            x: (element.scrollLeft + element.clientWidth / 2) / Math.max(element.clientWidth, natural.width * scale),
            y: (element.scrollTop + element.clientHeight / 2) / Math.max(element.clientHeight, natural.height * scale),
        };
        setManualScale(next === null ? null : Math.min(4, Math.max(.1, next)));
    };
    const chooseZoom = (next: number | null) => {
        zoom(next);
        if (zoomOptions.current) {
            zoomOptions.current.open = false;
            zoomOptions.current.querySelector('summary')?.focus();
        }
    };
    return <dialog ref={dialog} className="original-image-viewer" aria-label={name} onCancel={event => { event.preventDefault(); onClose(); }}>
        <header className="original-image-toolbar">
            <strong title={name}>{name}</strong>
            <div className="original-image-zoom">
                <Button kind="text icon" aria-label={c('縮小圖片', 'Zoom out', '縮小')} title={c('縮小圖片', 'Zoom out', '縮小')} disabled={scale <= .1} onClick={() => zoom(scale / 1.5)}>−</Button>
                <details ref={zoomOptions} className="original-image-zoom-menu">
                    <summary className="btn text small" aria-label={c('圖片縮放選項', 'Image zoom options', '画像の倍率設定') + ', ' + Math.round(scale * 100) + '%'} title={c('圖片縮放選項', 'Image zoom options', '画像の倍率設定')}>{Math.round(scale * 100)}%</summary>
                    <div className="original-image-zoom-options">
                        <Button kind="text small" aria-pressed={manualScale === null} onClick={() => chooseZoom(null)}>{c('適合畫面', 'Fit', '全体')}</Button>
                        <Button kind="text small" aria-pressed={manualScale === 1} aria-label={c('以原始尺寸顯示', 'Show actual size', '元のサイズで表示')} title={c('以原始尺寸顯示', 'Show actual size', '元のサイズで表示')} onClick={() => chooseZoom(1)}>100%</Button>
                    </div>
                </details>
                <Button kind="text icon" aria-label={c('放大圖片', 'Zoom in', '拡大')} title={c('放大圖片', 'Zoom in', '拡大')} disabled={scale >= 4} onClick={() => zoom(scale * 1.5)}>+</Button>
            </div>
            <a className="btn text icon" href={src} download={name} aria-label={c('下載原始附件 ', 'Download original ', '元の添付ファイルをダウンロード ') + name} title={c('下載原始附件', 'Download original', '元のファイルをダウンロード')}><Icon name="download" size={19}/></a>
            <Button kind="text icon" autoFocus aria-label={c('關閉圖片', 'Close image', '画像を閉じる')} title={c('關閉圖片', 'Close image', '画像を閉じる')} onClick={onClose}><Icon name="close" size={20}/></Button>
        </header>
        <div ref={viewport} className="original-image-viewport" tabIndex={0} role="region" aria-label={c('圖片，可捲動檢視', 'Image, scroll to explore', '画像、スクロールで移動')}>
            <div className="original-image-stage">
                <img src={src} alt={name} draggable={false} onLoad={event => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} style={natural.width ? { width: natural.width * scale, height: natural.height * scale } : { maxWidth: '100%' }} onDoubleClick={() => zoom(manualScale === null ? 1 : null)}/>
            </div>
        </div>
    </dialog>;
}
