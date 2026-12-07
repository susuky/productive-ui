import { aggregateRollup, availableRollupAggregations } from './database-calculations.mjs';

const aliases={count_all:'count',count_unique_values:'unique',count_unique:'unique',show_unique_values:'show_unique',count_non_empty:'count_not_empty',percent_non_empty:'percent_not_empty',avg:'average'};
export const normalizeColumnCalculation=kind=>aliases[kind]||kind;
const numericRollups=new Set(['count','count_values','unique','count_empty','count_not_empty','percent_empty','percent_not_empty','sum','average','median','min','max','range']);
const dateRollups=new Set(['earliest_date','latest_date','date_range']);
export function isSortableDatabaseProperty(property){
  return Boolean(property)&&property.type!=='button'&&(property.type!=='rollup'||numericRollups.has(normalizeColumnCalculation(property.aggregation)));
}
function valueProperty(property){
  if(property?.type!=='rollup')return property||{type:'number'};
  return {...property,type:numericRollups.has(normalizeColumnCalculation(property.aggregation))?'number':dateRollups.has(normalizeColumnCalculation(property.aggregation))?'date':'text'};
}
export function columnCalculationOptions(property){
  if(!property)return [['count','全部數量']];
  const entries=availableRollupAggregations(valueProperty(property)).filter(([id])=>!id.startsWith('show_'));
  return property.type==='checkbox'?[...entries,['checked','勾選數量'],['unchecked','未勾選數量'],['percent_checked','勾選比例'],['percent_unchecked','未勾選比例']]:entries;
}
export function calculateDatabaseColumn(rows,property,kind){
  kind=normalizeColumnCalculation(kind);
  if(!kind)return '';
  if(kind==='count')return rows.length;
  const values=rows.map(row=>row[property?.id]);
  if(['checked','unchecked','percent_checked','percent_unchecked'].includes(kind)){
    const count=values.filter(value=>kind.includes('unchecked')?!value:Boolean(value)).length;
    return kind.startsWith('percent_')?values.length?count/values.length:0:count;
  }
  try{return aggregateRollup(kind,values,valueProperty(property));}
  catch(error){return {type:'formula_error',message:error.message};}
}
export function columnResultProperty(property,kind){
  kind=normalizeColumnCalculation(kind);
  if(kind.startsWith('percent_'))return {...property,type:'number',numberFormat:'percent',decimalPlaces:2,showAs:'number'};
  if(['count','count_values','unique','count_empty','count_not_empty','checked','unchecked'].includes(kind))return {...property,type:'number',numberFormat:'number',decimalPlaces:0,showAs:'number'};
  return {...valueProperty(property),showAs:'number'};
}
