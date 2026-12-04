import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Plus, Trash2, X, FolderPlus } from "lucide-react";
import { ChoiceChip } from "./DatabaseOptionPicker";
import { databaseFilterType, databaseFilterOperators } from "../../server/database-view-filter.mjs";
import { filterProperty, filterGroup } from "../../server/database-filter-tree.mjs";
import type { Property } from "./DatabaseEditor";
import "./database-filter-editor.css";

type Rule = { type?: string; property?: string; propertyType?: string; operator: string; value?: any; filters?: Rule[]; filter?: Rule; resultFilter?: Rule; datePart?: string; [key: string]: any };
type Choice = { type: string; value: any; label?: string; count?: number; direction?: string; unit?: string };
type Props = { tree: Rule; properties: Property[]; choices: (field: Property | undefined, current: string) => string[][] | null; onChange: (tree: Rule) => void; onClear: () => void };
const blank = (): Rule => ({ type:"local", property:"", operator:"default", value:"" });
const noValue = (op: string) => ["is_empty","is_not_empty"].includes(op);
const one = (value: any): Choice => Array.isArray(value) ? value[0] || {type:"exact",value:""} : value || {type:"exact",value:""};
const list = (value: any): Choice[] => (Array.isArray(value) ? value : value ? [value] : []).filter(v=>v?.value!==undefined&&v.value!==null&&v.value!=="");
const nativeAliases: Record<string,string> = {
  status_is:"equals",status_is_not:"not_equals",enum_is:"equals",enum_is_not:"not_equals",
  enum_contains:"contains",enum_does_not_contain:"not_contains",relation_contains:"contains",relation_does_not_contain:"not_contains",
  person_contains:"contains",person_does_not_contain:"not_contains",checkbox_is:"equals",checkbox_is_not:"not_equals",
  number_equals:"equals",number_not_equals:"not_equals",number_greater_than:"gt",number_greater_than_or_equal_to:"gte",number_less_than:"lt",number_less_than_or_equal_to:"lte",
  string_is:"equals",string_is_not:"not_equals",string_contains:"contains",string_does_not_contain:"not_contains",string_starts_with:"starts_with",string_ends_with:"ends_with",
  date_is:"equals",date_is_not:"not_equals",date_is_before:"lt",date_is_after:"gt",date_is_on_or_before:"lte",date_is_on_or_after:"gte",
};
const nativeChoice = (field?: Property) => ["multi_select","select","status","relation","people","person"].includes(field?.type || "");
function nativeOp(field:Property|undefined,op:string) {
  const type=databaseFilterType(field);
  if(noValue(op)||op.startsWith("date_"))return op;
  if(type==="date")return ({default:"date_is",equals:"date_is",not_equals:"date_is_not",gt:"date_is_after",gte:"date_is_on_or_after",lt:"date_is_before",lte:"date_is_on_or_before"})[op]||op;
  if(type==="number")return ({default:"number_equals",equals:"number_equals",not_equals:"number_not_equals",gt:"number_greater_than",gte:"number_greater_than_or_equal_to",lt:"number_less_than",lte:"number_less_than_or_equal_to"})[op]||op;
  if(type==="checkbox")return op==="not_equals"?"checkbox_is_not":"checkbox_is";
  if(type==="status")return op==="not_equals"||op==="not_contains"?"status_is_not":"status_is";
  if(type==="multi_select")return op==="not_equals"||op==="not_contains"?"enum_does_not_contain":"enum_contains";
  if(type==="select")return op==="not_equals"||op==="not_contains"?"enum_is_not":"enum_is";
  if(type==="relation")return op==="not_equals"||op==="not_contains"?"relation_does_not_contain":"relation_contains";
  if(["people","person"].includes(type))return op==="not_equals"||op==="not_contains"?"person_does_not_contain":"person_contains";
  return ({default:"string_contains",equals:"string_is",not_equals:"string_is_not",contains:"string_contains",not_contains:"string_does_not_contain",starts_with:"string_starts_with",ends_with:"string_ends_with"})[op]||op;
}
export function makeFilterRule(field:Property|undefined):Rule {
  if(!field)return blank();
  if(nativeChoice(field)) {
    const member=["multi_select","relation","people","person"].includes(field.type);
    return {type:"property",property:field.id,propertyType:field.type,operator:nativeOp(field,member?"contains":"equals"),value:[]};
  }
  return {type:"local",property:field.id,operator:"default",value:""};
}
function makeOperator(node:Rule,field:Property|undefined,op:string):Rule {
  const native = node.type!=="local" || nativeChoice(field) || op.startsWith("date_");
  const operator=native?nativeOp(field,op):op;
  const common={...node,type:native?"property":"local",property:field?.id||node.property,propertyType:field?.type||node.propertyType,operator};
  if(noValue(op))return {...common,value:native?null:""};
  if(op==="date_is_relative_to")return {...common,value:{type:"relative",value:"custom",direction:"past",count:7,unit:"day"}};
  if(op==="date_is_within")return {...common,value:{type:"relative",value:"the_past_week"}};
  if(nativeChoice(field))return {...common,value:node.type==="local"?String(node.value||"")?[{type:"exact",value:node.value}]:[]:list(node.value)};
  if(native){
    const value=node.type==="local"?{type:"exact",value:node.value}:one(node.value);
    return {...common,value:value.type==="relative"&&value.value==="custom"?{type:"exact",value:""}:value};
  }
  return {...common,value:typeof node.value==="string"?node.value:""};
}
const presetDates: [string,string][] = [["today","今天"],["yesterday","昨天"],["tomorrow","明天"],["one_week_ago","一週前"],["one_week_from_now","一週後"]];
const ranges: [string,string][] = [["the_past_week","過去一週"],["the_next_week","未來一週"],["the_past_month","過去一個月"],["the_next_month","未來一個月"],["the_past_year","過去一年"],["the_next_year","未來一年"],["range","自訂日期範圍"]];
function FilterChoices({field,values,options,label,onChange}:{field:Property;values:Choice[];options:string[][];label:string;onChange:(next:Choice[])=>void}) {
  const id=useId(),search=useRef<HTMLInputElement>(null);
  const [open,setOpen]=useState(false),[query,setQuery]=useState("");
  useEffect(()=>{if(open)search.current?.focus();},[open]);
  const groupOptions=field.type==="status"?Object.keys(field.groups||{}).map(key=>({type:"is_group",value:key,label:({todo:"待辦",in_progress:"進行中",complete:"完成"})[key]||key.replaceAll("_"," ")})):[];
  const records:Choice[]=[...groupOptions,...options.map(([value,name])=>({type:field.type==="status"?"is_option":(["person","people"].includes(field.type)&&value==="me"?"relative":"exact"),value,label:name}))];
  const equivalent=(a:Choice,b:Choice)=>a.type==="is_group"||b.type==="is_group"?a.type===b.type&&String(a.value).toLowerCase().replaceAll(/[-\s]+/g,"_")===String(b.value).toLowerCase().replaceAll(/[-\s]+/g,"_"):String(a.value)===String(b.value);
  for(const selected of values)if(!records.some(item=>equivalent(item,selected)))records.push({...selected,label:selected.label||String(selected.value)});
  const shown=records.filter(item=>(item.label||String(item.value)).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const title=(choice:Choice)=>records.find(record=>equivalent(record,choice))?.label||choice.label||String(choice.value);
  const chip=(choice:Choice)=>choice.type!=="is_group"&&["select","status","multi_select"].includes(field.type)?<ChoiceChip property={field} name={String(choice.value)}/>:title(choice);
  return <div className="db-filter-value db-filter-choice">
    <button className="db-filter-choice-trigger" type="button" popoverTarget={id} aria-label={label} aria-expanded={open} title={values.map(title).join("、")}>
      <span>{values.length?values.slice(0,2).map((choice,index)=><span key={index}>{chip(choice)}</span>):"選擇選項"}{values.length>2&&<small>+{values.length-2}</small>}</span><ChevronDown size={14}/>
    </button>
    <div id={id} popover="auto" className="ks-option-popover db-filter-choice-popover" role="group" aria-label={field.name+"篩選選項"} onToggle={event=>{const next=event.newState==="open";setOpen(next);if(!next)setQuery("");}}>
      {open&&<><div className="ks-option-search"><input ref={search} aria-label="搜尋選項" placeholder="搜尋選項" value={query} onChange={event=>setQuery(event.target.value)}/></div>
        <div className="ks-option-list">{shown.map(choice=><label className="db-filter-option" key={choice.type+":"+choice.value}>
          <input type="checkbox" checked={values.some(item=>equivalent(item,choice))} onChange={event=>onChange(event.target.checked?[...values,choice]:values.filter(item=>!equivalent(item,choice)))}/>{chip(choice)}
        </label>)}{!shown.length&&<div className="db-filter-empty">沒有符合的選項</div>}</div></>}
    </div>
  </div>;
}
function AddRule({properties,onAdd,onGroup}:{properties:Property[];onAdd:(field?:Property)=>void;onGroup:()=>void}) {
  const id=useId(),panel=useRef<HTMLDivElement>(null),search=useRef<HTMLInputElement>(null);
  const [open,setOpen]=useState(false),[query,setQuery]=useState("");
  useEffect(()=>{if(open)search.current?.focus();},[open]);
  return <div className="db-filter-add-actions">
    <button type="button" aria-label="新增篩選條件" onClick={()=>onAdd()}><Plus size={16}/>新增條件</button>
    <button type="button" className="db-filter-add-picker" aria-label="搜尋篩選欄位" title="搜尋欄位" popoverTarget={id}><ChevronDown size={14}/></button>
    <button type="button" aria-label="新增篩選群組" onClick={onGroup}><FolderPlus size={16}/>新增群組</button>
    <div id={id} ref={panel} popover="auto" className="ks-option-popover db-filter-choice-popover" role="group" aria-label="選擇篩選欄位" onToggle={event=>{const next=event.newState==="open";setOpen(next);if(!next)setQuery("");}}>
      {open&&<><div className="ks-option-search"><input ref={search} aria-label="搜尋欄位" placeholder="搜尋欄位" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <div className="ks-option-list">{properties.filter(p=>p.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).map(field=><button className="db-filter-property-option" key={field.id} onClick={()=>{panel.current?.hidePopover();onAdd(field);}} type="button">{field.name}</button>)}</div></>}
    </div>
  </div>;
}
export default function DatabaseFilterEditor({tree,properties,choices,onChange,onClear}:Props) {
  const serial={value:0};
  const fields=properties.filter(p=>p.type!=="button");
  function leaf(node:Rule,change:(next:Rule)=>void,remove:()=>void,conjunction:React.ReactNode) {
    const number=++serial.value, prefix=number===1?"":"第 "+number+" ";
    const field=filterProperty(fields,node.property) as Property|undefined;
    const inner=node.resultFilter||node, isResult=!!node.resultFilter;
    const valueField=isResult&&field?{...field,type:inner.propertyType||"text"}:field;
    const type=databaseFilterType(valueField), op=nativeAliases[inner.operator]||inner.operator||"default";
    const native=inner.type!=="local", choice=one(inner.value);
    const changeInner=(next:Rule)=>change(isResult?{...node,resultFilter:next}:next);
    const setNative=(value:any)=>changeInner({...inner,value});
    const setValue=(value:string)=>native?setNative({type:"exact",value:type==="number"&&value!==""?Number(value):type==="checkbox"&&value!==""?value==="true":value}):changeInner({...inner,value});
    let opts=databaseFilterOperators(valueField).map(([id,label])=>[id,id==="default"?(type==="date"?"包含日期":type==="number"||type==="checkbox"?"預設等於":"符合"):label]);
    if(nativeChoice(valueField)){
      const member=["multi_select","relation","people","person"].includes(valueField!.type);
      opts=opts.filter(([id])=>(member?["contains","not_contains","is_empty","is_not_empty"]:["equals","not_equals","is_empty","is_not_empty"]).includes(id)||id===op);
    }
    if(type==="date")opts.push(["date_is_relative_to","相對於今天"],["date_is_within","介於"]);
    if(!opts.some(([id])=>id===op))opts.push([op,op]);
    const exact=native?String(choice.value??""):String(inner.value??"");
    const selectChoices=choices(valueField,exact);
    const valueLabel=prefix+"篩選值";
    return <div className="db-filter-rule-row">
      <div className="db-filter-join">{conjunction}</div>
      <div className="db-filter-controls">
        <select aria-label={prefix+"篩選欄位"} value={field?.id||node.property||""} onChange={event=>change(makeFilterRule(fields.find(p=>p.id===event.target.value)))}>
          <option value="">選擇欄位</option>{!field&&node.property&&<option value={node.property}>{node.property}（欄位不存在）</option>}
          {fields.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {field&&<>
          {isResult&&<select aria-label={prefix+"結果範圍"} value={node.operator} onChange={event=>change({...node,operator:event.target.value})}><option value="any">任一</option><option value="every">每一</option></select>}
          {type==="date"&&valueField?.type==="date"&&!noValue(op)&&<select aria-label={prefix+"日期端點"} value={inner.datePart||"start"} onChange={e=>changeInner({...inner,datePart:e.target.value})}><option value="start">開始日期</option><option value="end">結束日期</option></select>}
          <select aria-label={prefix+"篩選運算子"} value={op} onChange={event=>changeInner(makeOperator(inner,valueField,event.target.value))}>
            {opts.map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select>
          {!noValue(op)&& (op==="date_is_relative_to"?<div className="db-filter-relative">
            <select aria-label={prefix+"日期方向"} value={choice.direction||"past"} onChange={e=>setNative({...choice,type:"relative",value:"custom",direction:e.target.value})}><option value="past">過去</option><option value="future">未來</option></select>
            <input aria-label={prefix+"日期數量"} type="number" min="0" step="1" value={choice.count??7} onChange={e=>setNative({...choice,type:"relative",value:"custom",count:e.target.value===""?"":Math.max(0,Number(e.target.value))})}/>
            <select aria-label={prefix+"日期單位"} value={choice.unit||"day"} onChange={e=>setNative({...choice,type:"relative",value:"custom",unit:e.target.value})}><option value="day">天</option><option value="week">週</option><option value="month">月</option><option value="year">年</option></select>
          </div>:op==="date_is_within"?<div className="db-filter-date-range">
            <select aria-label={valueLabel} value={choice.value?.type==="daterange"?"range":choice.value||"the_past_week"} onChange={e=>setNative(e.target.value==="range"?{type:"exact",value:{type:"daterange",start_date:"",end_date:""}}:{type:"relative",value:e.target.value})}>
              {ranges.map(([id,label])=><option key={id} value={id}>{label}</option>)}
            </select>
            {choice.value?.type==="daterange"&&<><input type="date" aria-label={prefix+"起始日期"} value={choice.value.start_date||""} onChange={e=>setNative({...choice,value:{...choice.value,start_date:e.target.value}})}/><span>至</span><input type="date" aria-label={prefix+"結束日期"} value={choice.value.end_date||""} onChange={e=>setNative({...choice,value:{...choice.value,end_date:e.target.value}})}/></>}
          </div>:native&&nativeChoice(valueField)?<FilterChoices field={valueField!} values={list(inner.value)} options={[...(["people","person"].includes(valueField!.type)?[["me","我"]]:[]),...(choices(valueField,"")||[])]} label={valueLabel} onChange={setNative}/>:native&&type==="date"?<div className="db-filter-date-value">
            <select aria-label={prefix+"日期類型"} value={choice.type==="relative"?choice.value:"exact"} onChange={e=>setNative(e.target.value==="exact"?{type:"exact",value:""}:{type:"relative",value:e.target.value})}><option value="exact">指定日期</option>{presetDates.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
            {choice.type!=="relative"&&<input type="date" aria-label={valueLabel} value={exact} onChange={e=>setValue(e.target.value)}/>}
          </div>:selectChoices&&["default","equals","not_equals","contains","not_contains"].includes(op)?<select className="db-filter-value" aria-label={valueLabel} value={exact} onChange={e=>setValue(e.target.value)}><option value="">選擇選項</option>{selectChoices.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>:<input className="db-filter-value" aria-label={valueLabel} placeholder={type==="number"?"數值":"值"} type={type==="number"?"number":type==="date"?"date":"text"} value={exact} onChange={e=>setValue(e.target.value)}/>)}
        </>}
      </div>
      <button type="button" className="icon-button" aria-label={number===1?"移除第一條篩選條件":"移除第 "+number+" 篩選條件"} title="移除條件" onClick={remove}><X size={15}/></button>
    </div>;
  }
  function group(node:Rule,change:(next:Rule)=>void,nested=false) {
    const children=node.filters||[], shown=children.length?children:[blank()];
    const changeChildren=(filters:Rule[])=>change({...node,type:"group",operator:node.operator||"and",filters});
    const replace=(index:number,next:Rule)=>changeChildren(shown.map((item,i)=>i===index?next:item));
    const remove=(index:number)=>changeChildren(children.filter((_,i)=>i!==index));
    const join=(index:number)=>index===0?<span>符合</span>:<select aria-label={nested?"群組內條件關係":"條件關係"} value={node.operator||"and"} onChange={e=>change({...node,operator:e.target.value})}><option value="and">且</option><option value="or">或</option></select>;
    return <div className={"db-filter-group"+(nested?" nested":"")}>
      {shown.map((child,index)=>Array.isArray(child.filters)?<div className="db-filter-rule-row db-filter-group-row" key={index}>
        <div className="db-filter-join">{join(index)}</div>
        {group(child,next=>replace(index,next),true)}
        <button type="button" className="icon-button" aria-label="移除篩選群組" title="移除群組" onClick={()=>remove(index)}><X size={15}/></button>
      </div>:<div key={index}>{leaf(child,next=>replace(index,next),()=>remove(index),join(index))}</div>)}
      <AddRule properties={fields} onAdd={field=>changeChildren([...children,makeFilterRule(field)])} onGroup={()=>changeChildren([...children,filterGroup([blank()])])}/>
    </div>;
  }
  return <div className="db-filter-editor">{group(tree,onChange)}
    {!!tree.filters?.length&&<button className="db-filter-clear" type="button" aria-label="清除篩選條件" onClick={onClear}><Trash2 size={15}/>清除篩選</button>}
  </div>;
}
