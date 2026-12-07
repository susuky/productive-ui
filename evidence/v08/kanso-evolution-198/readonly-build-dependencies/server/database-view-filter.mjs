import { databaseDay } from './database-calculations.mjs';
import { formulaText } from './formula-engine.mjs';

const computedField=field=>['formula','rollup'].includes(field?.type);
const normalizedType=type=>type==='boolean'?'checkbox':['created_time','last_edited_time'].includes(type)?'date':type;
function resultType(value){
  if(value==null||value===''||value?.type==='formula_error')return null;
  if(Array.isArray(value))return 'list';
  if(typeof value==='number')return Number.isFinite(value)?'number':null;
  if(typeof value==='boolean')return 'checkbox';
  if(value?.type==='formula_text')return formulaText(value).trim()?'text':null;
  if(value?.type==='page'||value?.type==='person'||value?.id&&value?.name)return 'list';
  if(value instanceof Date||value?.start!==undefined||typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value))return databaseDay(value)?'date':null;
  return String(value).trim()?'text':null;
}
export function databaseFilterType(field,value){
  if(!computedField(field))return normalizedType(field?.type)||'text';
  if(field.resultType&&field.resultType!=='auto')return normalizedType(field.resultType);
  if(field.filterType&&field.filterType!=='mixed')return field.filterType;
  return resultType(value)||field.filterType||'text';
}
// Inference uses every source row, so applying a filter cannot erase its own type information.
export function inferDatabaseFilterProperties(properties,rows){
  return properties.map(field=>{
    if(!computedField(field)||field.resultType&&field.resultType!=='auto')return field;
    const types=[...new Set(rows.map(row=>resultType(row[field.id])).filter(Boolean))];
    return {...field,filterTypes:types,filterType:types.length===1?types[0]:types.length?'mixed':'text'};
  });
}
export function databaseFilterOperators(field){
  const type=databaseFilterType(field),types=field?.filterTypes||[type],dated=type==='date';
  const options=[['default',type==='number'||type==='checkbox'?'等於':type==='list'?'包含':'符合'],['equals','等於'],['not_equals','不等於']];
  if(!['number','date','checkbox'].includes(type))options.push(['contains','包含'],['not_contains','不包含']);
  if(type==='text'||type==='mixed')options.push(['starts_with','開頭是'],['ends_with','結尾是']);
  if(['number','date'].includes(type)||types.some(value=>['number','date'].includes(value)))options.push(['gt',dated?'晚於':'大於'],['gte',dated?'當天或之後':'大於或等於'],['lt',dated?'早於':'小於'],['lte',dated?'當天或之前':'小於或等於']);
  return [...options,['is_empty','為空'],['is_not_empty','非空']];
}

export function databaseFilterDefaults(properties, filters, preset = {}) {
  const defaults = {}, conflicts = new Set();
  for (const { fieldId, op, value } of filters) {
    const field = properties.find(property => property.id === fieldId);
    const text = String(value ?? '').trim();
    if (!text || !field || conflicts.has(fieldId) || !['equals','default'].includes(op)) continue;
    if (preset && [fieldId, field.name, field.sourcePropertyUrl].some(key => key && Object.hasOwn(preset, key))) continue;
    let next;
    if (['status','select','multi_select'].includes(field.type)) {
      const option = field.options?.find(option => field.type === 'multi_select' ? option === text : option.toLocaleLowerCase() === text.toLocaleLowerCase());
      if (option === undefined) continue;
      next = field.type === 'multi_select' ? [...new Set([...(defaults[fieldId] || []), option])] : option;
    } else if (field.type === 'number' && Number.isFinite(Number(text))) next = Number(text);
    else if (field.type === 'checkbox' && ['true','false'].includes(text)) next = text === 'true';
    else if (field.type === 'date' && /^\d{4}-\d\d-\d\d$/.test(text) && databaseDay(text) === text) next = text;
    else if (op === 'equals' && ['title','text','email','phone_number','url'].includes(field.type)) next = text;
    else continue;
    if (field.type !== 'multi_select' && Object.hasOwn(defaults, fieldId) && defaults[fieldId] !== next) {
      delete defaults[fieldId];
      conflicts.add(fieldId);
    } else defaults[fieldId] = next;
  }
  return defaults;
}

export function matchesLocalDatabaseFilter(row, field, operation, criterion, label, context = {}) {
  if (!field) return true;
  const value = row[field.id], text = String(label ?? formulaText(value));
  const empty = value == null || value === '' || Array.isArray(value) && !value.length || value?.start === '' || !text.trim();
  if (operation === 'is_empty') return empty;
  if (operation === 'is_not_empty') return !empty;
  if(value?.type==='formula_error')return false;
  const needle = String(criterion ?? '').trim();
  if (!needle) return true;
  const lower = needle.toLocaleLowerCase(), display = text.toLocaleLowerCase(),type=databaseFilterType(field,value);
  const numeric = type === 'number', dated = type === 'date';
  const members = ['multi_select','relation','person','people','list'].includes(type);
  const comparable = numeric ? Number(value) : dated ? databaseDay(value, context) : display;
  const target = numeric ? Number(needle) : dated ? databaseDay(needle, context) : lower;
  if (['gt','gte','lt','lte'].includes(operation)) {
    if (empty || !numeric&&!dated || numeric && (!Number.isFinite(comparable) || !Number.isFinite(target)) || dated && (!comparable || !target)) return false;
    if (operation === 'gt') return comparable > target;
    if (operation === 'gte') return comparable >= target;
    if (operation === 'lt') return comparable < target;
    return comparable <= target;
  }
  const memberMatch = item => {
    if(!computedField(field))return String(item?.id ?? item?.name ?? item ?? '')===needle;
    if(typeof item==='number')return Number.isFinite(Number(needle))&&item===Number(needle);
    if(typeof item==='boolean')return String(item)===lower;
    return [item?.id,item?.noteId,formulaText(item)].some(value=>value!=null&&String(value).toLocaleLowerCase()===lower);
  };
  const equal = numeric ? !empty && comparable === target : dated ? Boolean(comparable) && comparable === target
    : members ? (Array.isArray(value) ? value : value==null?[]:[value]).some(memberMatch)
    : type === 'checkbox' ? Boolean(value) === (needle === 'true')
    : display === lower || String(value ?? '') === needle;
  if (operation === 'not_equals') return !equal;
  if (operation === 'equals') return equal;
  if (operation === 'contains') return computedField(field)&&members?equal:display.includes(lower);
  if (operation === 'not_contains') return computedField(field)&&members?!equal:!display.includes(lower);
  if (operation === 'starts_with') return display.startsWith(lower);
  if (operation === 'ends_with') return display.endsWith(lower);
  if (dated) {
    const range = value && typeof value === 'object' ? value : { start: value };
    const start = databaseDay(range.start, context), end = databaseDay(range.end ?? range.start, context);
    return Boolean(start && target && start <= target && target <= end);
  }
  return numeric || members || ['checkbox','select','status'].includes(type) ? equal : display.includes(lower);
}
