import { sortByManualOrder } from "./manual-order.mjs";
const collator = new Intl.Collator("zh-Hant", { numeric: true, sensitivity: "base" });
const empty = "未設定";
export function chartValueLabels(value, property = {}, names = {}) {
  if (value == null || value === "") return [empty];
  if (Array.isArray(value)) {
    const labels = [...new Set(value.flatMap(item => chartValueLabels(item, property, names)))];
    return labels.some(Boolean) ? labels : [empty];
  }
  if (property.type === "checkbox") return [value ? "已勾選" : "未勾選"];
  if (typeof value === "object") {
    if (value.start) return [String(value.start)];
    return [String(value.name || value.title || value.text || value.address || value.url || empty)];
  }
  if (property.type === "relation" || property.type === "person") return [String((names instanceof Map?names.get(value):names[value]) || property.relationLabels?.[value] || value)];
  return [String(value)];
}
export function chartDateBucket(value, unit = "day") {
  if (value === empty) return value;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])) : new Date(value);
  if (!Number.isFinite(+date)) return String(value);
  if (unit === "year") return String(date.getUTCFullYear());
  if (unit === "quarter") return date.getUTCFullYear() + " Q" + (Math.floor(date.getUTCMonth() / 3) + 1);
  if (unit === "month") return date.toISOString().slice(0, 7);
  if (unit === "week") {
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    return date.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}
export function chartNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return Number(value);
  if (value == null || value === "" || Array.isArray(value)) return null;
  if (typeof value === "object") return chartNumber(value.number ?? value.value ?? value.result);
  const n = Number(String(value).replaceAll(",", ""));
  return Number.isFinite(n) ? n : null;
}
export function aggregateChart(rows, properties, config = {}, names = {}) {
  const x = properties.find(p => p.id === config.xProperty) || properties.find(p => ["select", "status", "date"].includes(p.type)) || properties[0] || {id:"title",name:"名稱"};
  const group = properties.find(p => p.id === config.groupBy);
  const y = properties.find(p => p.id === config.yProperty);
  const aggregation = y ? config.aggregation || "sum" : "count";
  const rowIndex = new Map(rows.map(row=>[row.id,row]));
  const categories = [], series = [], cells = new Map(), categoryIds = new Map(), categorySeries = new Map();
  const categorySet = new Set(), seriesSet = new Set();
  const addCategory = key => { if (!categorySet.has(key)) { categorySet.add(key); categories.push(key); } };
  const addSeries = key => { if (!seriesSet.has(key)) { seriesSet.add(key); series.push(key); } };
  if (!config.omitZero && Array.isArray(x.options)) for (const option of x.options) addCategory(String(typeof option === "object" ? option.name : option));
  for (const row of rows) {
    let labels = chartValueLabels(row[x.id], x, names);
    if (["date", "created_time", "last_edited_time"].includes(x.type) || x.resultType === "date") labels = labels.map(label => chartDateBucket(label, config.dateUnit));
    const groups = group ? chartValueLabels(row[group.id], group, names) : ["全部"];
    for (const label of new Set(labels)) {
      addCategory(label);
      if (!categoryIds.has(label)) categoryIds.set(label, new Set());
      categoryIds.get(label).add(row.id);
      for (const groupLabel of new Set(groups)) {
        addSeries(groupLabel);
        if (!categorySeries.has(label)) categorySeries.set(label,new Set());
        categorySeries.get(label).add(groupLabel);
        const key = JSON.stringify([label, groupLabel]);
        if (!cells.has(key)) cells.set(key, {ids: new Set(), values: []});
        const cell = cells.get(key);
        if (cell.ids.has(row.id)) continue;
        cell.ids.add(row.id);
        const numeric = y ? chartNumber(row[y.id]) : 1;
        if (numeric !== null) cell.values.push(numeric);
      }
    }
  }
  if (!series.length) series.push("全部");
  const summarize = cell => {
    if (!cell) return 0;
    if (aggregation === "count") return cell.ids.size;
    if (aggregation === "count_values") return cell.values.length;
    if (!cell.values.length) return 0;
    const sum = cell.values.reduce((a,b) => a+b, 0);
    if (aggregation === "average") return sum / cell.values.length;
    if (aggregation === "min") return Math.min(...cell.values);
    if (aggregation === "max") return Math.max(...cell.values);
    if (aggregation === "median") { const sorted = [...cell.values].sort((a,b)=>a-b), mid = Math.floor(sorted.length/2); return sorted.length%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2; }
    return sum;
  };
  let data = categories.map(label => {
    const points = [...(categorySeries.get(label) || [])].map(seriesLabel => {
      const cell = cells.get(JSON.stringify([label, seriesLabel]));
      return {series:seriesLabel,value:summarize(cell),rowIds:[...(cell?.ids || [])]};
    });
    // Category totals must aggregate each record once even when a multi-select creates several series.
    const ids = [...(categoryIds.get(label) || [])];
    const memberRows = ids.map(id=>rowIndex.get(id));
    const total = summarize({ids:new Set(ids),values:memberRows.map(row=>y?chartNumber(row[y.id]):1).filter(value=>value!==null)});
    return {label,points,total,rowIds:ids};
  }).filter(item => !config.omitZero || item.points.some(point => point.value !== 0));
  const manual = config.categoryOrder?.length ? config.categoryOrder : (x.options || []).map(option => String(typeof option==="object" ? option.name : option));
  const order = config.sort || "manual";
  if (["value_asc", "value_desc", "ascending", "descending"].includes(order)) data.sort((a,b) => {
    if (order === "value_asc") return a.total-b.total || collator.compare(a.label,b.label);
    if (order === "value_desc") return b.total-a.total || collator.compare(a.label,b.label);
    return order === "ascending" ? collator.compare(a.label,b.label) : collator.compare(b.label,a.label);
  });
  else data = sortByManualOrder(data, manual, item => item.label);
  const allIds=new Set(rows.map(row=>row.id));
  const total=summarize({ids:allIds,values:rows.map(row=>y?chartNumber(row[y.id]):1).filter(value=>value!==null)});
  return {data,series,xProperty:x,yProperty:y,aggregation,total,rowCount:rows.length};
}
export function parsePlace(value, latitude, longitude) {
  let lat = chartNumber(latitude), lon = chartNumber(longitude), name="", address="";
  if (value && typeof value === "object" && !Array.isArray(value)) {
    lat = chartNumber(value.latitude ?? value.lat ?? value.coordinates?.latitude ?? value.coordinates?.lat) ?? lat;
    lon = chartNumber(value.longitude ?? value.lng ?? value.lon ?? value.coordinates?.longitude ?? value.coordinates?.lng) ?? lon;
    name = String(value.name || ""); address = String(value.address || "");
  } else if (typeof value === "string") {
    name = value;
    let m = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)$/);
    if (!m) m = value.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) || value.match(/[?&](?:q|query)=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)/);
    if (!m) m = value.match(/#map=\d+\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)/);
    if (m) {lat=Number(m[1]);lon=Number(m[2]);}
  }
  return lat!==null && lon!==null && Math.abs(lat)<=90 && Math.abs(lon)<=180 ? {latitude:lat,longitude:lon,name,address} : null;
}
export function projectPlace(latitude, longitude, zoom) {
  const size=256*2**zoom,lat=Math.max(-85.05112878,Math.min(85.05112878,latitude))*Math.PI/180;
  return {x:(longitude+180)/360*size,y:(1-Math.log(Math.tan(lat)+1/Math.cos(lat))/Math.PI)/2*size};
}
export function unprojectPlace(x,y,zoom) {
  const size=256*2**zoom,n=Math.PI-2*Math.PI*y/size;
  return {latitude:Math.atan(Math.sinh(n))*180/Math.PI,longitude:((x/size*360-180)+540)%360-180};
}

export function fitMapPlaces(points,width,height) {
  if(!points.length)return {latitude:25.04,longitude:121.53,zoom:3};
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const point of points){const p=projectPlace(point.latitude,point.longitude,0);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
  const scale=Math.min(Math.max(100,width-100)/(maxX-minX||.001),Math.max(100,height-100)/(maxY-minY||.001));
  const zoom=points.length===1?13:Math.max(1,Math.min(16,Math.floor(Math.log2(scale))));
  return {...unprojectPlace((minX+maxX)/2,(minY+maxY)/2,0),zoom};
}
export function clusterMapPoints(points,center,width,height,cellSize=48) {
  const world=projectPlace(center.latitude,center.longitude,center.zoom),size=256*2**center.zoom,origin={x:world.x-width/2,y:world.y-height/2},groups=new Map();
  for(const point of points){const p=projectPlace(point.latitude,point.longitude,center.zoom);let dx=p.x-world.x;if(dx<-size/2)dx+=size;if(dx>size/2)dx-=size;const x=dx+width/2,y=p.y-origin.y;if(x<-30||x>width+30||y<-40||y>height+40)continue;
    const key=Math.floor(x/cellSize)+":"+Math.floor(y/cellSize),group=groups.get(key)||{key,x:0,y:0,points:[]};group.x+=x;group.y+=y;group.points.push(point);groups.set(key,group);
  }
  return [...groups.values()].map(group=>({...group,x:group.x/group.points.length,y:group.y/group.points.length}));
}

/** @template {{id:string}} T @param {T[]} properties @param {string[]|undefined} ids @returns {T[]} */
export function orderedDisplayProperties(properties,ids) {
  if(!Array.isArray(ids))return properties;
  const byId=new Map(properties.map(property=>[property.id,property]));
  return [...new Set(ids)].map(id=>byId.get(id)).filter(Boolean);
}
