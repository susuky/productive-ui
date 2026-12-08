import fs from 'node:fs/promises';
import {getPreferences,setPresentationPreferences} from '/home/nvidia/ping/productive-ui/.artifacts/locale-copy-230/source/apps/web/src/lib/preferences.ts';
import {t} from '/home/nvidia/ping/productive-ui/.artifacts/locale-copy-230/source/apps/web/src/lib/i18n.ts';
import {backupContentsMessage,backupDownloadMessage,backupRestoreMessage} from '/home/nvidia/ping/productive-ui/.artifacts/locale-copy-230/source/apps/web/src/lib/backup-copy.ts';
import {readBackupFileHeader} from '/home/nvidia/ping/productive-ui/.artifacts/locale-copy-230/source/packages/domain/backup-manifest.ts';
const out='/home/nvidia/ping/productive-ui/evidence/v08/locale-copy-230';
const expected={
 'zh-TW':{single:'已還原 1 筆紀錄與 1 個附件。',multiple:'已還原 91 筆紀錄與 3 個附件。',empty:'已還原 0 筆紀錄。',download:'已下載 1 筆紀錄的完整備份。'},
 en:{single:'Restored 1 record and 1 attachment.',multiple:'Restored 91 records and 3 attachments.',empty:'Restored 0 records.',download:'Downloaded a complete backup of 1 record.'},
 ja:{single:'記録 1 件と添付ファイル 1 件を復元しました。',multiple:'記録 91 件と添付ファイル 3 件を復元しました。',empty:'記録 0 件を復元しました。',download:'記録 1 件の完全バックアップをダウンロードしました。'}
};
const keys={signin:'登入',import:'匯入與備份',heading:'完整備份',create:'建立備份',refresh:'更新備份清單',restore:'從完整備份還原',confirm:'確認還原或接續',pending:'處理中'};
let invalidError='';
try{await readBackupFileHeader(new File(['This is not an Atlas backup.'],'invalid.atlas'));}catch(error){invalidError=error.message;}
if(!invalidError)throw Error('Invalid input did not produce the existing format error');
const reports=[];
for(const locale of ['zh-TW','en','ja']){
 setPresentationPreferences({...getPreferences(),locale});
 const values={single:backupRestoreMessage(1,1),multiple:backupRestoreMessage(91,3),empty:backupRestoreMessage(0,0),download:backupDownloadMessage(1)};
 const labels=Object.fromEntries(Object.entries(keys).map(([key,value])=>[key,t(value)]));
 const counts=[0,1,2,91,1234].flatMap(records=>[0,1,3].map(attachments=>({records,attachments,contents:backupContentsMessage(records,attachments),download:backupDownloadMessage(records),restored:backupRestoreMessage(records,attachments)})));
 reports.push({locale,values,expected:expected[locale],exact:Object.entries(values).every(([k,v])=>v===expected[locale][k]),labels,invalidError:{source:invalidError,message:t(invalidError)},counts});
}
const errorExpected={'zh-TW':'這份檔案不是完整媒體備份。',en:'This is not a full backup. Choose a .atlas file created with Full backup.',ja:'このファイルは完全バックアップではありません。「完全バックアップ」で作成した .atlas ファイルを選択してください。'};
for(const r of reports)r.errorExact=r.invalidError.message===errorExpected[r.locale];
const report={complete:reports.every(r=>r.exact&&r.errorExact),reports};
await fs.mkdir(out,{recursive:true});
await fs.writeFile(out+'/actual-message-values.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({complete:report.complete,locales:reports.map(r=>({locale:r.locale,exact:r.exact,labels:r.labels,error:r.invalidError}))}));
if(!report.complete)process.exitCode=1;
