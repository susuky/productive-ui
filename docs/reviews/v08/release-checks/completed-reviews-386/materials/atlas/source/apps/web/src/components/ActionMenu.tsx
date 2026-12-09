import * as React from 'react';
import { Icon } from './ui.tsx';
import './ActionMenu.css';

export function ActionMenu({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
    const root = React.useRef<HTMLDetailsElement>(null);
    React.useEffect(() => {
        const menu = root.current;
        if (!menu) return;
        let frame = 0;
        const position = () => {
            if (!menu.open) return;
            const panel = menu.lastElementChild as HTMLElement | null;
            if (!panel || panel.tagName === 'SUMMARY') return;
            const viewport = window.visualViewport;
            const leftEdge = (viewport?.offsetLeft || 0) + 8;
            const rightEdge = leftEdge + (viewport?.width || window.innerWidth) - 16;
            let topEdge = (viewport?.offsetTop || 0) + 8;
            let bottomEdge = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight) - 8;
            for (const header of document.querySelectorAll<HTMLElement>('.topbar, .activity-dock')) {
                const bounds = header.getBoundingClientRect();
                if (header.getClientRects().length && bounds.bottom > topEdge && bounds.top < bottomEdge) topEdge = Math.max(topEdge, bounds.bottom + 8);
            }
            const nav = document.querySelector<HTMLElement>('.mobile-nav');
            if (nav?.getClientRects().length) bottomEdge = Math.min(bottomEdge, nav.getBoundingClientRect().top - 8);
            const anchor = menu.querySelector('summary')!.getBoundingClientRect();
            const origin = menu.getBoundingClientRect();
            panel.style.minInlineSize = '0';
            panel.style.inlineSize = 'max-content';
            panel.style.maxWidth = Math.max(44, rightEdge - leftEdge) + 'px';
            const width = panel.getBoundingClientRect().width;
            const below = Math.max(0, bottomEdge - anchor.bottom - 6), above = Math.max(0, anchor.top - topEdge - 6);
            const height = Math.min(panel.scrollHeight + 2, bottomEdge - topEdge);
            const opensBelow = height <= below || below >= above;
            panel.style.maxHeight = Math.max(44, height <= Math.max(below, above) ? (opensBelow ? below : above) : bottomEdge - topEdge) + 'px';
            panel.style.overflowY = 'auto';
            const fittedHeight = panel.getBoundingClientRect().height;
            const top = opensBelow ? anchor.bottom + 6 : anchor.top - fittedHeight - 6;
            panel.style.insetInlineStart = 'auto'; panel.style.insetInlineEnd = 'auto';
            panel.style.left = Math.max(leftEdge, Math.min(anchor.right - width, rightEdge - width)) - origin.left + 'px';
            panel.style.right = 'auto';
            panel.style.top = Math.max(topEdge, Math.min(top, bottomEdge - fittedHeight)) - origin.top + 'px';
            panel.style.bottom = 'auto';
        };
        const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(position); };
        const outside = (event: PointerEvent) => {
            if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
        };
        const resize = new ResizeObserver(schedule);
        resize.observe(menu.querySelector('summary')!);
        if (menu.lastElementChild) resize.observe(menu.lastElementChild);
        menu.addEventListener('toggle', position);
        document.addEventListener('pointerdown', outside);
        window.addEventListener('resize', schedule);
        window.addEventListener('scroll', schedule, true);
        window.visualViewport?.addEventListener('resize', schedule);
        return () => {
            resize.disconnect();
            cancelAnimationFrame(frame); menu.removeEventListener('toggle', position);
            document.removeEventListener('pointerdown', outside);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('scroll', schedule, true);
            window.visualViewport?.removeEventListener('resize', schedule);
        };
    }, []);
    return <details className={'action-menu ' + className} ref={root} onKeyDown={event => {
        if (event.key === 'Escape' && root.current?.open) {
            event.preventDefault(); event.stopPropagation();
            root.current.open = false; root.current.querySelector('summary')?.focus();
        }
    }} onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) event.currentTarget.open = false;
    }}>
        <summary aria-label={label} title={label}><Icon name="more" size={18}/></summary>
        {children}
    </details>;
}
