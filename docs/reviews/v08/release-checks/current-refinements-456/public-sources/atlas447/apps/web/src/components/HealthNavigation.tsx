import * as React from 'react';
import {Icon} from './ui.tsx';
import {today} from '../lib/preferences.ts';
import {coachText as c} from '../lib/coach-copy.ts';
import './HealthNavigation.css';
const healthLabels=():Record<string,string>=>({today:c('健康','Health','健康'),monitor:c('健康監測','Health monitor','健康モニター'),stress:c('壓力監測','Stress monitor','ストレスモニター'),strain:'Strain',activity:c('活動','Activity','活動'),grip:c('握力','Grip','握力'),vitals:c('生理指標','Vitals','生理指標'),measurements:c('身體量測','Body measurements','身体測定'),sleep:c('睡眠','Sleep','睡眠'),journal:c('身體與生活','Daily journal','体調と生活'),recovery:c('恢復','Recovery','回復'),'journal-impact':c('生活影響','Lifestyle impact','生活の影響'),healthspan:c('長期健康','Long-term health','長期的な健康'),night:c('夜間生理','Night physiology','夜間の生理指標')});
export function HealthNavigation({active,title,day=today(),onProfile,onDevice,actions,children,backHref,titleControl,headerActions}:{active:string;title?:string;day?:string;onProfile?:()=>void;onDevice?:()=>void;actions?:React.ReactNode;children?:React.ReactNode;backHref?:string;titleControl?:React.ReactNode;headerActions?:React.ReactNode}){
    const labels=healthLabels(),menu=React.useRef<HTMLDetailsElement>(null);
    const close=()=>{if(menu.current)menu.current.open=false;};
    React.useEffect(close,[active,day]);
    React.useEffect(()=>{const outside=(e:PointerEvent)=>{if(!menu.current?.contains(e.target as Node))close();};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[]);
    return <div className={'health-navigation'+(actions?' health-navigation--dated':'')} data-health-section={active}>
        <header className="health-heading">{active!=='today'&&<a className="health-back" href={'#'+(backHref||'/body/today?date='+day)} aria-label={backHref?c('返回','Back','戻る'):c('返回健康','Back to health','健康に戻る')}><Icon name="arrow" size={20}/></a>}<h1>{titleControl||title||labels[active]||c('健康','Health','健康')}</h1></header>
        <div className="health-tools">{headerActions}<span className="page-coach-anchor" id="page-coach-anchor"/>
            {active!=='sleep'&&(onDevice?<button className="health-tool health-device-standalone" type="button" onClick={onDevice} aria-label={c('裝置與同步','Devices & sync','デバイスと同期')}><Icon name="watch" size={20}/></button>:<a className="health-tool health-device-standalone" href="#/settings/galaxy-watch" aria-label={c('裝置與同步','Devices & sync','デバイスと同期')}><Icon name="watch" size={20}/></a>)}
            <details ref={menu} className="health-more" onKeyDown={e=>{if(e.key==='Escape'){close();menu.current?.querySelector('summary')?.focus();}}}><summary aria-label={c('健康功能','Health menu','健康メニュー')}><Icon name="more" size={20}/></summary>
                <nav aria-label={c('健康功能','Health menu','健康メニュー')} onClick={close}>
                    {Object.entries(labels).filter(([key])=>key!=='night').map(([key,label])=><a key={key} href={'#/body/'+key+'?date='+day} aria-current={active===key?'page':undefined}>{label}</a>)}
                    {(active==='sleep'||active==='night'||active==='recovery'||active==='grip')&&(onDevice?<button className="health-tool health-device-menu" type="button" onClick={onDevice} aria-label={c('裝置與同步','Devices & sync','デバイスと同期')}><Icon name="watch" size={20}/>{active==='grip'&&c('裝置與同步','Devices & sync','デバイスと同期')}</button>:<a className="health-tool health-device-menu" href="#/settings/galaxy-watch" aria-label={c('裝置與同步','Devices & sync','デバイスと同期')}><Icon name="watch" size={20}/>{active==='grip'&&c('裝置與同步','Devices & sync','デバイスと同期')}</a>)}
                    {onProfile&&<button type="button" onClick={onProfile}>{c('個人資料','Profile','プロフィール')}</button>}
                    <a href="#/settings/preferences">{c('資料來源','Data sources','データソース')}</a>{children}
                </nav>
            </details>
        </div>
        {actions&&<div className="health-date-actions">{actions}</div>}
    </div>;
}
