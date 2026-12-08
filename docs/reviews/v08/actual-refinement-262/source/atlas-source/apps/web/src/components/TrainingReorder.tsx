import * as React from 'react';
import { coachText as c } from '../lib/coach-copy.ts';
import { Button } from './ui.tsx';

type Item = { id: string; elements: HTMLElement[] };
type Drag = {
    pointerId: number;
    list: HTMLElement;
    surface: HTMLElement;
    source: Item;
    startX: number;
    x: number;
    grid: boolean;
    startY: number;
    startScroll: number;
    y: number;
    active: boolean;
    frame?: number;
    target?: string;
};
type Move = (targetId: string) => boolean | Promise<boolean>;

function itemsIn(list: HTMLElement): Item[] {
    const items = new Map<string, Item>();
    for (const element of Array.from(list.children) as HTMLElement[]) {
        const id = element.dataset.reorderId;
        if (!id) continue;
        const item = items.get(id);
        if (item) item.elements.push(element);
        else items.set(id, { id, elements: [element] });
    }
    return [...items.values()];
}

function preview(drag: Drag) {
    const items = itemsIn(drag.list);
    const index = items.findIndex(item => item.id === drag.source.id);
    const other = items.filter(item => item.id !== drag.source.id);
    let slot = other.findIndex(({ elements }) => {
        const top = elements[0].getBoundingClientRect().top;
        const bottom = elements.at(-1)!.getBoundingClientRect().bottom;
        return drag.y < (top + bottom) / 2;
    });
    if (slot < 0) slot = other.length;
    const gridTarget = drag.grid ? other.find(({ elements }) => elements.some(element => {
        const rect = element.getBoundingClientRect();
        return drag.x >= rect.left && drag.x <= rect.right && drag.y >= rect.top && drag.y <= rect.bottom;
    })) : undefined;
    const target = drag.grid ? gridTarget : index < 0 || slot === index ? undefined : items[slot];
    const before = drag.grid ? items.findIndex(item => item.id === target?.id) < index : slot < index;
    const marker = before ? target?.elements[0] : target?.elements.at(-1);
    drag.surface.toggleAttribute('data-reorder-marker', !!marker);
    if (marker) {
        const rect = marker.getBoundingClientRect();
        drag.surface.style.setProperty('--training-drop-x', `${drag.grid ? rect.left - drag.surface.getBoundingClientRect().left : 0}px`);
        drag.surface.style.setProperty('--training-drop-width', drag.grid ? `${rect.width}px` : '100%');
        drag.surface.style.setProperty('--training-drop-y', `${(before ? rect.top : rect.bottom) - drag.surface.getBoundingClientRect().top}px`);
    }
    drag.target = target?.id;
    for (const element of drag.source.elements) {
        element.dataset.reorderSource = '';
        element.style.setProperty('--training-drag-x', `${drag.grid ? drag.x - drag.startX : 0}px`);
        element.style.setProperty('--training-drag-y', `${drag.y - drag.startY + window.scrollY - drag.startScroll}px`);
    }
}

function clearDrag(drag: Drag) {
    if (drag.frame != null) cancelAnimationFrame(drag.frame);
    delete drag.surface.dataset.reorderMarker;
    drag.surface.style.removeProperty('--training-drop-y');
    drag.surface.style.removeProperty('--training-drop-x');
    drag.surface.style.removeProperty('--training-drop-width');
    for (const element of drag.source.elements) {
        delete element.dataset.reorderSource;
        element.style.removeProperty('--training-drag-y');
        element.style.removeProperty('--training-drag-x');
    }
}

function focusAfterMove(handle: HTMLButtonElement, onMove: Move, target: string) {
    void Promise.resolve(onMove(target)).then(moved => {
        if (!moved) return;
        requestAnimationFrame(() => {
            if (!handle.isConnected) return;
            handle.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            handle.focus({ preventScroll: true });
        });
    });
}

export function TrainingReorderHandle({ label, children, disabled, expanded, controls, onClick, onMove }: {
    label: string; children?: React.ReactNode; disabled: boolean; expanded?: boolean; controls?: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void; onMove: Move;
}) {
    const current = React.useRef<Drag>();
    const suppressClick = React.useRef(false);
    React.useEffect(() => () => { if (current.current) clearDrag(current.current); }, []);

    function stop(event: React.PointerEvent<HTMLButtonElement>, drop = false) {
        const drag = current.current;
        if (!drag || event.pointerId !== drag.pointerId) return;
        current.current = undefined;
        if (drop && drag.active) { drag.x = event.clientX; drag.y = event.clientY; preview(drag); }
        clearDrag(drag);
        if (drop && drag.target && !disabled) focusAfterMove(event.currentTarget, onMove, drag.target);
    }

    function scroll(drag: Drag, last: number, now: number) {
        const height = window.visualViewport?.height ?? window.innerHeight;
        const top = window.visualViewport?.offsetTop ?? 0;
        const edge = Math.min(88, height / 4);
        const outside = Math.max(0, drag.y - (top + height - edge)) - Math.max(0, top + edge - drag.y);
        const speed = Math.max(-1, Math.min(1, outside / edge));
        if (speed) {
            const before = window.scrollY;
            window.scrollBy({ top: speed * Math.min(now - last, 35), behavior: 'instant' });
            if (window.scrollY !== before) preview(drag);
        }
        drag.frame = requestAnimationFrame(next => scroll(drag, now, next));
    }

    return <button type="button" className="training-reorder-handle" aria-label={label} title={label} aria-expanded={expanded} aria-controls={controls} aria-disabled={disabled || undefined}
        onPointerDown={event => {
            if (disabled || event.button !== 0 || !event.isPrimary || current.current) return;
            suppressClick.current = false;
            const handle = event.currentTarget;
            const list = handle.closest<HTMLElement>('[data-reorder-list]');
            const id = handle.closest<HTMLElement>('[data-reorder-id]')?.dataset.reorderId;
            const source = list && itemsIn(list).find(item => item.id === id);
            if (!list || !source) return;
            const surface = list instanceof HTMLTableElement ? list.parentElement! : list;
            current.current = { pointerId: event.pointerId, list, surface, source, grid: getComputedStyle(list).display === 'grid' && new Set(itemsIn(list).map(item => item.elements[0].offsetLeft)).size > 1, startX: event.clientX, x: event.clientX, startY: event.clientY, y: event.clientY, startScroll: window.scrollY, active: false };
            handle.setPointerCapture(event.pointerId);
        }} onPointerMove={event => {
            const drag = current.current;
            if (!drag || event.pointerId !== drag.pointerId) return;
            drag.x = event.clientX;
            drag.y = event.clientY;
            if (!drag.active) {
                if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 6) return;
                drag.active = suppressClick.current = true;
                drag.frame = requestAnimationFrame(now => scroll(drag, now, now));
            }
            preview(drag);
        }} onPointerUp={event => stop(event, true)} onPointerCancel={event => stop(event)} onLostPointerCapture={event => stop(event)}
        onKeyDown={event => {
            if (event.key !== 'Escape' || !current.current) return;
            event.preventDefault();
            clearDrag(current.current);
            current.current = undefined;
        }} onClick={event => {
            if (disabled || event.detail !== 0 && suppressClick.current) return;
            onClick(event);
        }}>
        <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true"><path d="M3 2h2v2H3zm6 0h2v2H9zM3 8h2v2H3zm6 0h2v2H9zM3 14h2v2H3zm6 0h2v2H9z"/></svg>{children}
    </button>;
}

export function TrainingMoveButtons({ before, after, disabled, onMove }: { before?: string; after?: string; disabled: boolean; onMove: Move }) {
    const move = (event: React.MouseEvent<HTMLButtonElement>, target: string) => {
        const handle = event.currentTarget.closest('[data-reorder-id]')?.querySelector<HTMLButtonElement>('.training-reorder-handle');
        if (handle) focusAfterMove(handle, onMove, target);
    };
    return <>
        {before && <Button kind="text small" disabled={disabled} onClick={(event: React.MouseEvent<HTMLButtonElement>) => move(event, before)}>{c('上移', 'Move up', '上へ移動')}</Button>}
        {after && <Button kind="text small" disabled={disabled} onClick={(event: React.MouseEvent<HTMLButtonElement>) => move(event, after)}>{c('下移', 'Move down', '下へ移動')}</Button>}
    </>;
}
