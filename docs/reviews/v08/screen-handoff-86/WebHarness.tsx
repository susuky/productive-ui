import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {PickupScreen, type PickupDraft} from './PickupScreen';
import input from './inputs.json';

type Record = {schema: 'pui.pickup.v1'; book: typeof input.book; draft: PickupDraft; saved: boolean};
const key = 'productive-ui-screen-handoff-86';
const empty: PickupDraft = {name:'',contact:'',pickupDate:'',notes:''};
const initial = (): Record => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : {schema:'pui.pickup.v1',book:input.book,draft:empty,saved:false};
};
function App() {
  const [record,setRecord] = useState<Record>(initial);
  const [error,setError] = useState('');
  const file = useRef<HTMLInputElement>(null);
  function update(next: Record) {
    try { localStorage.setItem(key,JSON.stringify(next));setRecord(next);setError(''); }
    catch { setError('這台裝置無法保存，請先匯出目前資料。'); }
  }
  function save() {
    const {name,contact,pickupDate} = record.draft;
    if(!name.trim() || !contact.trim()) {setError('請填寫稱呼與聯絡方式。');return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate) || !Number.isFinite(Date.parse(pickupDate)) ||
       new Date(pickupDate).toISOString().slice(0,10)!==pickupDate) {
      setError('請填寫有效日期，例如 2026-12-12。');return;
    }
    update({...record,saved:true});
  }
  function exportRecord() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='yebian-pickup.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
  }
  async function importRecord(event: React.ChangeEvent<HTMLInputElement>) {
    const selected=event.target.files?.[0];
    if(!selected)return;
    try {
      const next=JSON.parse(await selected.text());
      if(next.schema!=='pui.pickup.v1' || !next.book || typeof next.book.id!=='string' ||
        !next.draft || !['name','contact','pickupDate','notes'].every(k=>typeof next.draft[k]==='string')) {
        throw new Error('請選擇完整的取書備忘檔。');
      }
      update(next);
    } catch(reason) {setError(reason instanceof Error?reason.message:'無法讀取檔案。');}
    event.target.value='';
  }
  return <>
    <input ref={file} type="file" accept="application/json,.json" hidden aria-label="匯入取書備忘" onChange={importRecord}/>
    <PickupScreen book={record.book} draft={record.draft} cover={{uri:'book-cover.png'}} saved={record.saved}
      error={error} onChange={draft=>update({...record,draft,saved:false})} onSave={save}
      onEdit={()=>update({...record,saved:false})} onExport={exportRecord} onImport={()=>file.current?.click()}/>
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);
