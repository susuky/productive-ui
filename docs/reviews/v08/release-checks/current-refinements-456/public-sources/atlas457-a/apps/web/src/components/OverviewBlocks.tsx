import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import { id } from '../../../../packages/domain/types.ts';
import { Button, Icon } from './ui.tsx';
import { coachText as c } from '../lib/coach-copy.ts';
import './OverviewBlocks.css';

type Width = 3 | 4 | 6 | 12;
type Entry = { id: string; width: Width; hidden?: boolean };
type LayoutIntent = { id: string; revision: number; blocks: Entry[] };
type BlockProps = { blockId: string; title: string; width: Width; children: React.ReactNode };
export function OverviewBlock({children}:BlockProps){return <>{children}</>;}
const widths:Width[]=[3,4,6,12];
export function reconcileOverviewBlocks(defaults:Entry[],saved:unknown):Entry[]{
    const byId=new Map(defaults.map(b=>[b.id,b])), result:Entry[]=[];
    if(Array.isArray(saved))for(const item of saved){
        if(!item||typeof item.id!=='string'||!byId.has(item.id))continue;
        const original=byId.get(item.id)!;byId.delete(item.id);
        result.push({id:item.id,width:widths.includes(item.width)?item.width:original.width,hidden:item.hidden===true});
    }
    return [...result,...byId.values()];
}
export function moveOverviewBlock(items:Entry[],from:string,to:string){
    const a=items.findIndex(x=>x.id===from),b=items.findIndex(x=>x.id===to);
    if(a<0||b<0||a===b)return items;
    const next=items.slice(),[item]=next.splice(a,1);next.splice(b,0,item);return next;
}
export function OverviewBlocks({ctx,children,heading,settings,hero,dayLogFirst=false,composition}:{ctx:UIContext;dayLogFirst?:boolean;composition?:'workbench'|'journal';children:React.ReactNode;heading:(action:React.ReactNode)=>React.ReactNode;settings?:React.ReactNode;hero?:React.ReactNode}){
    const blocks=React.Children.toArray(children).filter((child):child is React.ReactElement<BlockProps>=>React.isValidElement<BlockProps>(child)&&typeof child.props.blockId==='string');
    // Current work, exercise progress, then history. Saved custom order still wins.
    if(dayLogFirst){const order=composition==='workbench'?['workout','strength','timeline','training-trend','hrv','rhr','energy','hrv-trend','quick','recovery','sleep']:['workout','timeline','hrv','rhr','energy',...(blocks.some(block=>block.props.blockId==='timeline')?[]:['training-trend']),'strength','hrv-trend','quick','recovery','sleep'];blocks.sort((a,b)=>{const x=order.indexOf(a.props.blockId),y=order.indexOf(b.props.blockId);return (x<0?order.length:x)-(y<0?order.length:y);});}
    const byId=new Map(blocks.map(b=>[b.props.blockId,b])),defaults=blocks.map(b=>({id:b.props.blockId,width:composition==='workbench'&&['workout','strength'].includes(b.props.blockId)?12 as Width:composition==='workbench'&&b.props.blockId==='training-trend'?6 as Width:b.props.width}));
    const preference=latestPreference(ctx.rows.filter(r=>r.userId===ctx.user.id),'overview_layout');
    const [draft,setDraft]=React.useState<Entry[]|null>(null),[busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    const drag=React.useRef<string|null>(null),prefId=React.useRef(id()),latest=React.useRef(ctx);latest.current=ctx;
    const intentKey=`atlas-overview-layout:${ctx.user.id}`;
    function readIntent():LayoutIntent|undefined{
        try{const value=sessionStorage.getItem(intentKey);return value?JSON.parse(value):undefined;}catch{return undefined;}
    }
    function retainIntent(intent:LayoutIntent){
        try{sessionStorage.setItem(intentKey,JSON.stringify(intent));}catch{/* The repository write remains available. */}
    }
    function clearIntent(){try{sessionStorage.removeItem(intentKey);}catch{/* Storage unavailable. */}}
    React.useEffect(()=>{
        let live=true;
        setDraft(null);setBusy(false);setError('');prefId.current=id();
        const intent=readIntent();
        if(intent){
            // Preserve Done across reloads that interrupt the local transaction.
            setDraft(intent.blocks);setBusy(true);prefId.current=intent.id;
            void(async()=>{
                const saved=await ctx.repo.get('preferences',intent.id);
                if(!live)return;
                const blocks=saved?.data.blocks;
                const committed=!!saved&&!saved.deletedAt&&Array.isArray(blocks)&&blocks.length===intent.blocks.length&&blocks.every((block:Entry,index:number)=>{
                    const expected=intent.blocks[index];return block.id===expected.id&&block.width===expected.width&&(block.hidden===true)===(expected.hidden===true);
                });
                if(!committed)await ctx.write('preferences',{key:'overview_layout',blocks:intent.blocks},intent.id,false,intent.revision);
                if(live){clearIntent();setDraft(null);}
            })().catch((e:Error)=>{if(live)setError(e.message);}).finally(()=>{if(live)setBusy(false);});
        }
        return()=>{live=false;};
    },[ctx.user.id,ctx.repo,ctx.privacyGeneration]);
    const editing=draft!==null;
    React.useEffect(()=>{if(editing)void Promise.all([import('../../../../packages/domain/validate.ts'),import('../../../../packages/domain/training-workflow.ts')]).catch(()=>{});},[editing]);
    const layout=reconcileOverviewBlocks(defaults,draft??preference?.data.blocks),visible=layout.filter(b=>!b.hidden),hidden=layout.filter(b=>b.hidden);
    const heroOrder=['workout','recovery','sleep','hrv','rhr','quick'];
    // A chart farther down the page can change width without dismantling today's summary.
    const defaultComposition=heroOrder.every((id,index)=>{const item=layout[index],original=defaults[index];return item?.id===id&&original?.id===id&&item.width===original.width&&!item.hidden;});
    const wideSleepComposition=[['workout',6],['sleep',6],['recovery',3],['hrv',3],['rhr',3]].every(([id,width],index)=>{
        const item=layout[index];return item?.id===id&&item.width===width&&!item.hidden;
    });
    const composed=defaultComposition||wideSleepComposition;
    const gridRef=React.useRef<HTMLDivElement>(null);
    React.useLayoutEffect(()=>{
        const grid=gridRef.current;
        if(!grid||composed)return;
        const items=Array.from(grid.children) as HTMLElement[];
        let frame=0;
        const sizeRows=()=>{
            const gap=parseFloat(getComputedStyle(grid).columnGap);
            for(const item of items){
                const rows=String(Math.ceil(item.getBoundingClientRect().height+gap));
                if(item.style.getPropertyValue('--overview-rows')!==rows)item.style.setProperty('--overview-rows',rows);
            }
        };
        const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sizeRows);});
        sizeRows();observer.observe(grid);items.forEach(item=>observer.observe(item));
        return ()=>{cancelAnimationFrame(frame);observer.disconnect();};
    },[composed,editing,children,draft,preference]);
    const mutate=(fn:(items:Entry[])=>Entry[])=>{if(!busy)setDraft(fn(layout));};
    const save=async()=>{
        if(busy)return;setBusy(true);setError('');
        try{
            // Keep settings of temporarily unavailable modules (e.g. a chart without records).
            const retained=Array.isArray(preference?.data.blocks)?preference!.data.blocks.filter((item:Entry)=>!byId.has(item.id)):[];
            const intent:LayoutIntent={id:preference?.id||prefId.current,revision:preference?.revision??0,blocks:[...layout,...retained]};
            retainIntent(intent);
            await ctx.write('preferences',{key:'overview_layout',blocks:intent.blocks},intent.id,false,intent.revision);
            clearIntent();
            if(latest.current.user.id===ctx.user.id&&latest.current.repo===ctx.repo){setDraft(null);ctx.toast(c('已儲存','Saved','保存しました'));}
        }catch(e:any){setError(e.message);}finally{setBusy(false);}
    };
    const pairedDetails = composed && ["energy","hrv-trend","timeline","strength"].every((id,index)=>visible[index+6]?.id===id&&visible[index+6]?.width===6);
    const renderBlock = (entry:Entry,index:number) => {
                const block=byId.get(entry.id)!;
                return <div key={entry.id} className="overview-layout-block" data-overview-block={entry.id} data-width={entry.width}
                    onDragOver={editing?e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}:undefined}
                    onDrop={editing?e=>{e.preventDefault();const from=drag.current||e.dataTransfer.getData('text/plain');mutate(items=>moveOverviewBlock(items,from,entry.id));drag.current=null;}:undefined}>
                    {editing&&<div className="overview-block-tools">
                        <details className="overview-block-options" onToggle={event=>{
                            const current=event.currentTarget;
                            if(!current.open)return;
                            gridRef.current?.querySelectorAll<HTMLDetailsElement>('.overview-block-options[open]').forEach(other=>{if(other!==current)other.open=false;});
                            requestAnimationFrame(()=>{if(current.open)current.querySelector<HTMLElement>('.overview-block-menu')?.scrollIntoView({block:'nearest',behavior:'instant'});});
                        }}>
                            <summary className="overview-block-handle" draggable={!busy} aria-label={c('調整','Adjust','調整')+' '+block.props.title} title={c('拖曳以移動，點按以調整','Drag to move, click to adjust','ドラッグで移動、クリックで調整')} aria-disabled={busy} onDragStart={e=>{drag.current=entry.id;e.dataTransfer.setData('text/plain',entry.id);e.dataTransfer.effectAllowed='move';}} onDragEnd={()=>drag.current=null} onClick={e=>{if(busy)e.preventDefault();}}><Icon name="more" size={20}/></summary>
                            <div className="overview-block-menu">
                                <button type="button" aria-label={c('往前移動','Move earlier','前へ移動')} disabled={busy||index===0} onClick={()=>mutate(items=>moveOverviewBlock(items,entry.id,visible[index-1].id))}><span aria-hidden="true">↑</span>{c('往前移動','Move earlier','前へ移動')}</button>
                                <button type="button" aria-label={c('往後移動','Move later','後へ移動')} disabled={busy||index===visible.length-1} onClick={()=>mutate(items=>moveOverviewBlock(items,entry.id,visible[index+1].id))}><span aria-hidden="true">↓</span>{c('往後移動','Move later','後へ移動')}</button>
                                <label><span>{c('寬度','Width','幅')}</span><select disabled={busy} aria-label={block.props.title+' '+c('寬度','Width','幅')} value={entry.width} onChange={e=>mutate(items=>items.map(b=>b.id===entry.id?{...b,width:Number(e.target.value) as Width}:b))}><option value={3}>¼</option><option value={4}>⅓</option><option value={6}>½</option><option value={12}>1</option></select></label>
                                <button type="button" disabled={busy} aria-label={c('隱藏','Hide','非表示')+' '+block.props.title} onClick={()=>mutate(items=>items.map(b=>b.id===entry.id?{...b,hidden:true}:b))}><Icon name="close" size={15}/>{c('隱藏','Hide','非表示')}</button>
                            </div>
                        </details>
                    </div>}
                    {block}
                </div>;

    };
    return <>
        {heading(editing?<><Button kind="text" disabled={busy} onClick={()=>{clearIntent();setDraft(null);setError('');}}>{c('取消','Cancel','キャンセル')}</Button><Button kind="primary" disabled={busy} aria-busy={busy} onClick={()=>void save()}>{busy?c('儲存中…','Saving…','保存中…'):c('完成','Done','完了')}</Button></>:<Button kind="text" className="overview-layout-trigger" aria-label={c('編輯總覽版面','Edit overview layout','概要の配置を編集')} title={c('編輯總覽版面','Edit overview layout','概要の配置を編集')} onClick={()=>{setDraft(layout);setError('');}}><Icon name="edit" size={20}/><span>{c('版面','Layout','配置')}</span></Button>)}
        {hero}
        {editing&&<div className="overview-layout-settings">{settings}<Button kind="text" disabled={busy} onClick={()=>setDraft(defaults)}>{c('重設版面','Reset layout','レイアウトをリセット')}</Button>{error&&<span role="alert">{error}</span>}</div>}
        <div ref={gridRef} className={'overview-block-grid'+(composed?' has-dashboard-composition':'')+(wideSleepComposition?' has-wide-sleep-composition':'')+(editing?' is-editing':'')+(!composed?' has-flow-layout':'')} data-overview-block-grid data-atlas-default-layout={!editing&&layout.length===defaults.length&&layout.every((entry,index)=>entry.id===defaults[index].id&&entry.width===defaults[index].width&&!entry.hidden)||undefined}>
            {pairedDetails ? <>
                {visible.slice(0,6).map(renderBlock)}
                <div className="overview-detail-pair">
                    <div className="overview-detail-column">{renderBlock(visible[6],6)}{renderBlock(visible[8],8)}</div>
                    <div className="overview-detail-column">{renderBlock(visible[7],7)}{renderBlock(visible[9],9)}</div>
                </div>
                {visible.slice(10).map((entry,index)=>renderBlock(entry,index+10))}
            </> : visible.map(renderBlock)}
        </div>
        {editing&&hidden.length>0&&<div className="overview-hidden-blocks">{hidden.map(entry=><Button key={entry.id} disabled={busy} kind="text" onClick={()=>mutate(items=>items.map(b=>b.id===entry.id?{...b,hidden:false}:b))}><Icon name="plus" size={16}/>{byId.get(entry.id)?.props.title}</Button>)}</div>}
    </>;
}
