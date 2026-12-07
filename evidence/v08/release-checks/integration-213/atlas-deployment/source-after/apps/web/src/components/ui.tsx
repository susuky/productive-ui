import { t } from '../lib/i18n.ts';
import * as React from 'react';
export function Icon({ name, size = 20 }: {
    name: string;
    size?: number;
}) {
    const paths: Record<string, any> = {
        camera: <><path d="m8 5 2-3h4l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4Z"/><circle cx="12" cy="13" r="4"/></>,
        watch: <><rect x="6" y="6" width="12" height="12" rx="4"/><path d="m8 6 1-4h6l1 4m-8 12 1 4h6l1-4m-4-9v3l2 1"/></>,
        heart: <><path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3 12h5l2-3 3 6 2-3h6"/></>,
        walk: <><circle cx="13" cy="4" r="2"/><path d="m7 21 4-7 4 2 2 5M8 13l2-5 4 2 4 3M13 10l-2 4"/></>,
        run: <><circle cx="15" cy="4" r="2"/><path d="m3 19 5-1 4-5 4 2 3 6M6 10l4-3 4 2 2 4 4-1M14 9l-2 4"/></>,
        bike: <><circle cx="5" cy="17" r="4"/><circle cx="19" cy="17" r="4"/><path d="m5 17 5-9 4 9H5m5-9h5l4 9M8 6h4m3 2 1-3h3"/></>,
        edit: <><path d="m15 5 4 4M4 20l4-1 12-12-3-3L5 16l-1 4Z"/></>,
        copy: <><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
        nutrition: <><path d="M5 3v7m-2-7v5a2 2 0 0 0 4 0V3M5 10v11M17 3c-3 3-3 8 0 9v9M17 3v9"/></>,
        supplements: <><rect x="7" y="2" width="10" height="20" rx="5" transform="rotate(40 12 12)"/><path d="m7 8 10 8"/></>,
        trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></>,
        bookmark: <path d="M6 3h12v19l-6-4-6 4Z"/>,
        more: <><circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/></>,
        calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2m-8 3h2"/></>,
        timer: <><circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m6 1 2-2m-8 5v5l3 2"/></>,
        language: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a17 17 0 0 1 0 18 17 17 0 0 1 0-18Z"/></>, home: <><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>, train: <><path d="M6 7v10m3-12v14m6-14v14m3-12v10M3 10v4m18-4v4M9 12h6M3 12h3m12 0h3"/></>, journal: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m3-12h6m-6 4h6"/></>, body: <><path d="M3 12h4l3-8 4 16 3-8h4"/></>, chart: <><path d="M4 3v17h17M8 15l4-7 4 4 4-6"/></>, coach: <><path d="M21 11a8 8 0 0 1-8 8H7l-4 3V11a9 9 0 0 1 18 0Z"/><path d="M7 11h.1m5 0h.1m5 0h.1"/></>, settings: <><path d="M5 5h14M5 12h14M5 19h14"/><circle cx="9" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="19" r="2"/></>, plus: <path d="M12 5v14M5 12h14"/>, arrow: <path d="m9 5 7 7-7 7"/>, sync: <><path d="M20 7a9 9 0 0 0-15-2L2 8m0-5v5h5M4 17a9 9 0 0 0 15 2l3-3m0 5v-5h-5"/></>, moon: <path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z"/>, close: <path d="m6 6 12 12M18 6 6 18"/>, check: <path d="m4 12 5 5L20 6"/>, download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></>, search: <><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></>, clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>, lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>
    };
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-icon={name}>{paths[name] || paths.journal}</svg>;
}
export function Button({ children, onClick, kind = '', className = '', type = 'button', disabled = false, ...rest }: any) { return <button type={type} className={['btn', kind, className].filter(Boolean).join(' ')} onClick={onClick} disabled={disabled} {...rest}>{children}</button>; }
export function ControlLabel({ label, children, required = false }: { label: React.ReactNode; children: React.ReactNode; required?: boolean }) {
    const labelId = React.useId();
    const control = React.isValidElement<Record<string, unknown>>(children) && typeof children.type === 'string' && ['input', 'select', 'textarea'].includes(children.type)
        ? React.cloneElement(children, children.props['aria-label'] || children.props['aria-labelledby'] ? {} : { 'aria-labelledby': labelId }) : children;
    return <label className="field"><span><span id={labelId}>{label}</span>{required && <span className="field-required" aria-hidden="true"> *</span>}</span>{control}</label>;
}
export function Field({ label, name, type = 'text', value, options, required = false, min, max, step, placeholder, ...rest }: any) { return <ControlLabel label={label} required={required}>{type === 'textarea' ? <textarea name={name} defaultValue={value ?? ''} required={required} placeholder={placeholder} {...rest}/> : options ? <select name={name} defaultValue={value ?? ''} required={required} {...rest}>{options.map((o: any) => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select> : <input name={name} type={type} defaultValue={value ?? ''} required={required} min={min} max={max} step={step} placeholder={placeholder} {...rest}/>}</ControlLabel>; }
export function Empty({ icon = 'journal', title, children, action }: any) { return <div className="empty"><div className="empty-symbol"><Icon name={icon} size={30}/></div><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>; }
export function Heading({ title, description, action }: any) { return <header className="page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</header>; }
export function Stat({ label, value, unit, detail, action, ...rest }: any) { return <div className="stat" {...rest}><span>{label}</span><strong>{value ?? '—'}<small>{unit}</small></strong>{detail && <p style={{ overflowWrap: 'anywhere' }}>{detail}</p>}{action}</div>; }
const ModalTitleContext = React.createContext<React.Dispatch<React.SetStateAction<React.ReactNode>> | null>(null);
export function useModalTitle(title: React.ReactNode) {
    const setTitle = React.useContext(ModalTitleContext);
    React.useLayoutEffect(() => { setTitle?.(title); return () => setTitle?.(undefined); }, [setTitle, title]);
}
type ModalCloseHandler = () => void | Promise<void>;
const ModalCloseContext = React.createContext<((handler: ModalCloseHandler) => () => void) | null>(null);
export function useModalCloseHandler(handler: ModalCloseHandler) {
    const register = React.useContext(ModalCloseContext), latest = React.useRef(handler);
    React.useLayoutEffect(() => { latest.current = handler; });
    React.useLayoutEffect(() => register?.(() => latest.current()), [register]);
}
export function Modal({ title, children, onClose, open = true, presentation = '' }: any) {
    const [contentTitle, setContentTitle] = React.useState<React.ReactNode>();
    const dialogRef = React.useRef<HTMLDialogElement>(null);
    const backdropPress = React.useRef(false);
    const closeHandler = React.useRef<ModalCloseHandler | null>(null);
    const registerClose = React.useCallback((handler: ModalCloseHandler) => {
        closeHandler.current = handler;
        return () => { if (closeHandler.current === handler) closeHandler.current = null; };
    }, []);
    const requestClose = () => { if (closeHandler.current) void closeHandler.current(); else onClose(); };
    const titleId = React.useId();
    React.useLayoutEffect(() => {
        if (!open) return;
        const dialog = dialogRef.current!;
        dialog.showModal();
        const viewport=window.visualViewport;
        const fit=()=>{ if(viewport){dialog.style.setProperty('--modal-viewport-height',viewport.height+'px');dialog.style.setProperty('--modal-viewport-top',viewport.offsetTop+'px');} };
        fit();viewport?.addEventListener('resize',fit);viewport?.addEventListener('scroll',fit);
        return () => {
            viewport?.removeEventListener('resize',fit);viewport?.removeEventListener('scroll',fit);
            dialog.close();
        };
    }, [open]);
    return <dialog ref={dialogRef} className={'modal-backdrop' + (presentation ? ' ' + presentation + '-backdrop' : '')} aria-labelledby={titleId} onCancel={e => { if (e.target === e.currentTarget) { e.preventDefault(); requestClose(); } }} onPointerDown={e => { backdropPress.current = e.button === 0 && e.target === e.currentTarget; }} onPointerCancel={() => { backdropPress.current = false; }} onClick={e => { const close = backdropPress.current && e.target === e.currentTarget; backdropPress.current = false; if (close) requestClose(); }}><ModalCloseContext.Provider value={registerClose}><ModalTitleContext.Provider value={setContentTitle}><section className={'modal' + (presentation ? ' ' + presentation : '')}><header><h2 id={titleId}>{contentTitle ?? title}</h2><Button kind="icon" onClick={requestClose} aria-label={t("關閉")}><Icon name="close"/></Button></header><div className="modal-content">{children}</div></section></ModalTitleContext.Provider></ModalCloseContext.Provider></dialog>;
}
