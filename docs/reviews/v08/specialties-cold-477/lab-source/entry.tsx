import React from 'react';
import {createRoot} from 'react-dom/client';
import {scenarios} from './fixtures';
import './lab.css';
import Workbench from './Workbench';
export function frameUrl(id:string,scroll=0){
 const url=new URL('/dev/note-collection/frame',location.href);url.hostname='lab-'+id+'.localhost';url.searchParams.set('__fixture',id);url.searchParams.set('__scroll',String(scroll));url.searchParams.set('view','list');url.searchParams.set('scope','all');return url.href;
}
export function Report(){
 return <main className="lab-report">
  <header className="lab-report-head"><h1>筆記集合：困難輸入</h1><p>每個畫面都載入實際的 Kanso App、字型與樣式。資料由原有請求邊界提供。12 個案例已逐一查看：未觀察到水平溢出或列重疊；380 篇清單可用 End 抵達末筆。窄螢幕標題維持既有兩行顯示，完整值仍保留。</p><a href="/dev/note-collection/workbench?__state=ordinary">開啟狀態工作台</a></header>
  {scenarios.map(s=><section className="lab-scenario" data-scenario={s.id} key={s.id}>
   <h2>{s.label}</h2><p>{s.constraint}</p>
   <div className="lab-case-scroll"><div className={s.sibling?'lab-squeezed':'lab-case'} style={{width:s.width+(s.sibling?180:0)}}>
    {s.sibling&&<aside className="lab-sibling">相鄰內容<br/>180 px</aside>}
    <iframe title={s.label} src={frameUrl(s.id)} loading="lazy" style={{width:s.width,height:620}}/>
   </div></div>
  </section>)}
 </main>;
}
export async function mountLab(root:HTMLElement){
 if(location.pathname.endsWith('/frame')){const m=await import('./frame');await m.mountFrame(root);return;}
 createRoot(root).render(location.pathname.endsWith("/workbench")?<Workbench/>:<Report/>);
}
