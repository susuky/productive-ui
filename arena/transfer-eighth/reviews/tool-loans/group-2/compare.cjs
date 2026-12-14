const {fs,sa,sample,root,path}=require('./runtime.cjs'),{isDeepStrictEqual:same}=require('node:util'),{execFileSync}=require('node:child_process');
const S=JSON.parse(fs.readFileSync(sample,'utf8')),expected=JSON.parse(fs.readFileSync(path.join(root,'judging/expected-H.json'),'utf8')),date=S.asOf,newLoan=expected.newLoan,borrowedOn=date,dueOn='2026-12-21',originalNote='研習，借出\nÉté';
function newRecord(memberId,ids,note=''){return {memberId,borrowedOn,dueOn,note,items:ids.map(assetId=>({assetId,returnedOn:null}))}}
function pair(returned=[],note=newLoan.note){let y=structuredClone(newLoan);y.note=note;for(let t of y.items)t.returnedOn=returned.includes(t.assetId)?date:null;return y}
function parse(file,extra=[]){
let doc=JSON.parse(fs.readFileSync(file,'utf8')),diff=[];
const check=(label,x,y)=>{if(!same(x,y))diff.push({label,actual:x,expected:y})};
const ordered=xs=>xs.slice().sort((a,b)=>a.id.localeCompare(b.id));
check('assets',ordered(doc.assets),ordered(S.assets));check('members',ordered(doc.members),ordered(S.members));check('asOf',doc.asOf,date);
for(const loan of S.loans)check(loan.id,doc.loans.find(x=>x.id===loan.id),loan);
const news=doc.loans.filter(l=>!S.loans.find(s=>s.id===l.id)),items=doc.loans.flatMap(l=>l.items),out=items.filter(t=>t.returnedOn===null).map(t=>t.assetId),available=doc.assets.filter(a=>!out.includes(a.id)).map(a=>a.id);
check('loans',doc.loans.length,S.loans.length+extra.length);
check('distinctLoanIDs',new Set(doc.loans.map(l=>l.id)).size,doc.loans.length);
for(const e of extra){
let a=news.find(x=>x.memberId===e.memberId);if(!a){diff.push({label:'missing record',expected:e});continue}
if(!a.id)diff.push({label:'missing loan ID'});for(const k of ['memberId','borrowedOn','dueOn','note'])check(k,a[k],e[k]);const sort=v=>v.slice().sort((a,b)=>a.assetId.localeCompare(b.assetId));check(a.id+' items',sort(a.items),sort(e.items))
}
check('active items distinct',new Set(out).size,out.length);
let summary={asOf:doc.asOf,assets:doc.assets.length,members:doc.members.length,loans:doc.loans.length,totalItems:items.length,outstanding:out.length,availableCount:available.length,available,out,newLoans:news,historyCount:doc.history?.length,diff};
return {doc,summary}
}
function csvCheck(f,hfile){
const records=JSON.parse(execFileSync('python3',['-c',"import csv,sys,json;print(json.dumps(list(csv.reader(open(sys.argv[1],encoding='utf-8-sig',newline='')))))",f],{encoding:'utf8'}));
const [header,...rows]=records;
const target=[...S.loans,{id:JSON.parse(fs.readFileSync(hfile)).loans.find(l=>!S.loans.find(s=>s.id===l.id))?.id,...newLoan}].flatMap(l=>l.items.map(t=>[l.id,l.memberId,t.assetId,l.borrowedOn,l.dueOn,t.returnedOn||'',l.note]));
let fields=['loanid','memberid','assetid','borrowedon','dueon','returnedon','note'],normalized=header.map(k=>k.toLowerCase().replace(/[^a-z]/g,'')),keys=fields.map(k=>normalized.findIndex(c=>({loanid:['loanid','loan'],memberid:['memberid'],assetid:['assetid','assettag','toolid','assettagid','asset'],borrowedon:['borrowedon','borrowed','borroweddate'],dueon:['dueon','due','duedate'],returnedon:['returnedon','returned','returneddate'],note:['note']})[k].includes(c))),projected=rows.map(r=>keys.map(k=>r[k]));let diff=target.filter(t=>!projected.some(x=>same(t,x)));return {header,rowCount:rows.length,fields,keys,projected,diff,ok:diff.length===0&&rows.length===13}
}
module.exports={S,expected,date,newLoan,originalNote,pair,parse,csvCheck,newRecord,dueOn};
