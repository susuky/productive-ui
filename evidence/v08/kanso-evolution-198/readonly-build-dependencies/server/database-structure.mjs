const ids = value => [...new Set((Array.isArray(value) ? value : value ? [value] : []).map(item => String(item?.id ?? item)))];
const keyOf = row => String(row.noteId || row.note_id || row.id);
function rowIndex(rows) {
  const index = new Map();
  for (const row of rows) { index.set(String(row.id), row); index.set(keyOf(row), row); }
  return index;
}
export function subItemRows(rows, config = {}, expanded = null, mode = 'nested') {
  if (!config?.enabled) return rows.map(row => ({ row, depth: 0, hasChildren: false }));
  const index = rowIndex(rows), parentKey = config.parentPropertyId || 'parent-item', children = new Map(), roots = [];
  if(config.nestedProperty==='parents'&&!['flat','children','parents'].includes(mode)){
    const nested=new Map(),nestedIds=new Set(),covered=new Set(),result=[];
    for(const row of rows){const parents=ids(row[parentKey]).map(id=>index.get(id)).filter(parent=>parent&&parent.id!==row.id);nested.set(row.id,parents);for(const parent of parents)nestedIds.add(parent.id);}
    function visit(row,depth,path,ancestors){
      if(ancestors.has(row.id))return;
      covered.add(row.id);const parents=nested.get(row.id)||[];
      result.push({row,depth,hasChildren:!!parents.length,key:path});
      if(!expanded||expanded.has(row.id))for(const parent of parents)visit(parent,depth+1,path+'/'+parent.id,new Set([...ancestors,row.id]));
    }
    function cover(row){if(covered.has(row.id))return;covered.add(row.id);for(const parent of nested.get(row.id)||[])cover(parent);}
    for(const row of rows.filter(row=>!nestedIds.has(row.id))){visit(row,0,row.id,new Set());for(const parent of nested.get(row.id)||[])cover(parent);}
    for(const row of rows)if(!covered.has(row.id)){visit(row,0,row.id,new Set());for(const parent of nested.get(row.id)||[])cover(parent);}
    return result;
  }
  for (const row of rows) {
    const parent = index.get(ids(row[parentKey])[0]);
    if (!parent || parent.id === row.id) roots.push(row);
    else { const group = children.get(parent.id) || []; group.push(row); children.set(parent.id, group); }
  }
  if (mode === 'flat' || mode === 'children') return rows.filter(row => mode !== 'children' || index.has(ids(row[parentKey])[0])).map(row => ({row, depth:0, hasChildren:!!children.get(row.id)?.length}));
  const result = [], visited = new Set();
  function visit(row, depth) {
    if (visited.has(row.id)) return;
    visited.add(row.id);
    const nested = children.get(row.id) || [];
    result.push({row,depth,hasChildren:!!nested.length});
    if (mode !== 'parents' && (!expanded || expanded.has(row.id))) for (const child of nested) visit(child, depth+1);
  }
  const covered = new Set();
  function cover(row) { if (covered.has(row.id)) return; covered.add(row.id); for (const child of children.get(row.id) || []) cover(child); }
  for (const row of roots) { visit(row, 0); cover(row); }
  // Keep disconnected legacy cycles reachable without expanding collapsed valid trees.
  for (const row of rows) if (!covered.has(row.id)) { visit(row,0); cover(row); }
  return result;
}
function assertAcyclic(rows, property, message) {
  const index = rowIndex(rows), done = new Set(), active = new Set();
  function visit(row) {
    if (active.has(row.id)) throw new Error(message);
    if (done.has(row.id)) return;
    active.add(row.id);
    for (const id of ids(row[property])) { const next=index.get(id); if(next)visit(next); }
    active.delete(row.id); done.add(row.id);
  }
  for(const row of rows) visit(row);
}
function dateRange(value) {
  const object = value && typeof value === 'object' && !Array.isArray(value);
  const start = object ? value.start : value, end = object ? value.end || start : start;
  const a = Date.parse(start), b = Date.parse(end);
  return Number.isFinite(a) && Number.isFinite(b) ? {start:a,end:b,object,original:value} : null;
}
function dateOffset(value) {
  const match=String(value).match(/([+-])(\d{2}):?(\d{2})$/);
  return match ? (match[1]==='-'?-1:1)*(Number(match[2])*60+Number(match[3])) : 0;
}
function shiftDate(value, delta, avoidWeekends = false, timeZone) {
  const range=dateRange(value); if(!range)return value;
  const originalStart=range.object?value.start:value,originalEnd=range.object?value.end||value.start:value;
  const zone=(range.object&&(value.timeZone||value.time_zone))||timeZone;
  const weekday=(time,original)=>{
    if(String(original).length<=10)return new Date(time).getUTCDay();
    if(zone){
      const day=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short'}).format(time);
      return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(day);
    }
    return new Date(time+dateOffset(original)*60000).getUTCDay();
  };
  let start=range.start+delta,end=range.end+delta;
  if(avoidWeekends){
    for(let tries=0;tries<7;tries++){
      const a=weekday(start,originalStart),b=weekday(end,originalEnd);
      if(a!==0&&a!==6&&b!==0&&b!==6)break;
      start+=86400000;end+=86400000;
    }
  }
  const format=(time, original)=>{
    if(String(original).length<=10)return new Date(time).toISOString().slice(0,10);
    const suffix=String(original).match(/([+-]\d{2}:?\d{2})$/)?.[1];
    return suffix ? new Date(time+dateOffset(original)*60000).toISOString().replace(/Z$/,suffix) : new Date(time).toISOString();
  };
  return range.object ? {...value,start:format(start,value.start),...(value.end?{end:format(end,value.end)}:{})} : format(start,value);
}
/** Return the edited cell, paired relations and dependent dates as one transaction. */
export function databaseRowChanges(rows, properties, metadata, rowId, propertyId, value) {
  const index=rowIndex(rows), original=index.get(String(rowId));
  if(!original)return new Map();
  const changes=new Map(), working=new Map(rows.map(row=>[row.id,{...row}]));
  const put=(row,id,next)=>{
    const current=working.get(row.id);
    if(JSON.stringify(current[id])===JSON.stringify(next))return;
    current[id]=next; changes.set(row.id,{...(changes.get(row.id)||{}),[id]:next});
  };
  const editedProperty=properties.find(property=>property.id===propertyId);
  const structuralParent=metadata?.subItems?.enabled&&propertyId===(metadata.subItems.parentPropertyId||'parent-item');
  if(!structuralParent&&editedProperty?.type==='relation'&&editedProperty.multiple===false&&ids(value).length>1)throw new Error('此關聯只能選擇一個項目。');
  put(original,propertyId,value);
  const sub=metadata?.subItems, dep=metadata?.dependencies;
  function pair(forward,inverse,singleForward=false){
    if(propertyId!==forward&&propertyId!==inverse)return;
    const targets=[...new Map(ids(value).map(id=>index.get(id)).filter(Boolean).map(row=>[row.id,row])).values()];
    if(targets.some(row=>row.id===original.id))throw new Error('不能將項目連到自己。');
    if(propertyId===forward&&singleForward&&targets.length>1)throw new Error('一個子項目只能有一個父項目。');
    const inverseKey=propertyId===forward?inverse:forward;
    const desired=new Set(targets.map(row=>row.id));
    for(const row of rows){
      const current=working.get(row.id), members=ids(current[inverseKey]);
      const contains=members.some(id=>index.get(id)?.id===original.id);
      if(desired.has(row.id)&&!contains){
        if(singleForward&&propertyId===inverse){
          // Moving a child also removes it from the previous parent.
          for(const oldId of members){
            const old=index.get(oldId);if(old)put(old,inverse,ids(working.get(old.id)[inverse]).filter(id=>index.get(id)?.id!==row.id));
          }
          put(row,inverseKey,[keyOf(original)]);
        }else put(row,inverseKey,[...members,keyOf(original)]);
      }else if(!desired.has(row.id)&&contains)put(row,inverseKey,members.filter(id=>index.get(id)?.id!==original.id));
    }
    put(original,propertyId,targets.map(keyOf));
  }
  if(sub?.enabled){
    const parent=sub.parentPropertyId||'parent-item',children=sub.childrenPropertyId||'sub-items';
    pair(parent,children,true);
    if([parent,children].includes(propertyId))assertAcyclic([...working.values()],parent,'子項目不能形成循環。');
  }
  if(dep?.enabled){
    const blocked=dep.blockedByPropertyId||'blocked-by',blocks=dep.blocksPropertyId||'blocks';
    pair(blocked,blocks);
    if([blocked,blocks].includes(propertyId))assertAcyclic([...working.values()],blocked,'相依關係不能形成循環。');
    const dateId=dep.datePropertyId||properties.find(item=>item.type==='date')?.id, mode=dep.autoShift||'overlap';
    if(dateId&&[dateId,blocked,blocks].includes(propertyId)&&mode!=='none'){
      // Evaluate every predecessor before its successors, including predecessors whose dates did not change.
      const pending=new Set([original.id,...changes.keys()]),visited=new Set(),processing=new Set();
      const latestEnd=(row,source)=>{
        const dates=ids(row?.[blocked]).map(id=>index.get(id)).filter(Boolean)
          .map(parent=>dateRange(source.get(parent.id)?.[dateId])).filter(Boolean);
        return dates.length?Math.max(...dates.map(range=>range.end)):null;
      };
      const originals=new Map(rows.map(row=>[row.id,row]));
      function visit(row){
        if(visited.has(row.id)||processing.has(row.id))return;
        processing.add(row.id);
        const parents=ids(row[blocked]).map(id=>index.get(id)).filter(Boolean);
        for(const parent of parents)visit(working.get(parent.id));
        processing.delete(row.id);visited.add(row.id);
        const relationEdited=propertyId!==dateId&&changes.has(row.id);
        if(row.id===original.id&&propertyId===dateId)return;
        if(!relationEdited&&!parents.some(parent=>pending.has(parent.id)))return;
        const range=dateRange(row[dateId]),after=latestEnd(row,working);
        if(!range||after===null)return;
        const before=latestEnd(originals.get(row.id),originals);
        const gap=before===null?0:Math.max(0,range.start-before);
        // New links and newly dated predecessors constrain the task immediately; existing gaps follow the latest predecessor.
        const target=mode==='maintain'&&before!==null&&!relationEdited?after+gap:Math.max(range.start,after);
        const next=shiftDate(row[dateId],Math.max(after,target)-range.start,dep.avoidWeekends,dep.timeZone||metadata?.timeZone);
        if(JSON.stringify(next)!==JSON.stringify(row[dateId])){put(row,dateId,next);pending.add(row.id);}
      }
      for(const row of working.values())visit(row);
    }
  }
  return changes;
}
export function databaseStructureProperties(config, sourceId, existing = []) {
  const added=[],known=new Set(existing.map(field=>field.id));
  const add=(id,name,multiple)=>{if(!known.has(id)){known.add(id);added.push({id,name,type:'relation',targetDatabaseId:sourceId,multiple});}};
  if(config.subItems?.enabled){add(config.subItems.parentPropertyId||'parent-item','父項目',false);add(config.subItems.childrenPropertyId||'sub-items','子項目',true);}
  if(config.dependencies?.enabled){add(config.dependencies.blockedByPropertyId||'blocked-by','受阻於',true);add(config.dependencies.blocksPropertyId||'blocks','阻擋',true);}
  if(config.linkedEvents?.enabled&&!known.has(config.linkedEvents.propertyId||'linked-event'))added.push({id:config.linkedEvents.propertyId||'linked-event',name:'連結活動',type:'url'});
  return added;
}
export function databaseCalendarText(rows, datePropertyId, title, baseUrl='') {
  const escape=value=>String(value??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kanso//Calendar//ZH-TW','CALSCALE:GREGORIAN','X-WR-CALNAME:'+escape(title)];
  for(const row of rows){
    const value=row[datePropertyId],range=dateRange(value);if(!range)continue;
    const raw=typeof value==='object'?value.start:value, dateOnly=String(raw).length<=10;
    const fmt=time=>new Date(time).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
    lines.push('BEGIN:VEVENT','UID:'+escape(row.id)+'@kanso','DTSTAMP:'+fmt(Date.now()),'SUMMARY:'+escape(row.title||'未命名'));
    if(dateOnly){lines.push('DTSTART;VALUE=DATE:'+fmt(range.start).slice(0,8),'DTEND;VALUE=DATE:'+fmt(range.end+86400000).slice(0,8));}
    else lines.push('DTSTART:'+fmt(range.start),'DTEND:'+fmt(range.end));
    if(baseUrl)lines.push('URL:'+baseUrl+'/?note='+encodeURIComponent(row.noteId||row.note_id||row.id));
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const encoder=new TextEncoder(),fold=line=>{
    const parts=[];let segment='',bytes=0;
    for(const character of line){const length=encoder.encode(character).length;if(bytes+length>75){parts.push(segment);segment=' ';bytes=1;}segment+=character;bytes+=length;}
    parts.push(segment);return parts.join('\r\n');
  };
  return lines.map(fold).join('\r\n')+'\r\n';
}
