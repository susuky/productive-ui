import * as React from 'react';
import './WatchResearch.css';
import {dateTime} from '../lib/preferences.ts';
const n=(value:unknown,digits=1)=>typeof value==='number'&&Number.isFinite(value)?value.toFixed(digits):'—';
const colors:Record<string,string>={green:'綠光',red:'紅光',ir:'紅外光'};
const reasons:Record<string,string>={invalid_status_or_value:'有效訊號不足',insufficient_waveform_coverage:'波形覆蓋不足',waveform_gap:'有訊號中斷',implausible_intervals:'拍間距異常',insufficient_adjacent_pairs:'連續心搏不足',short_prv_window:'PRV 需滿 5 分鐘',motion_artifact_risk:'活動干擾',conflicting_data_point:'同時刻數值衝突'};
export function WatchResearch({report}:{report:Record<string,any>}){
 const waves=[...report.channels||[],...report.ecg||[],...report.paired_ecg_ppg||[]];
 const aligned=(report.paired_ecg_ppg||[]).filter((r:any)=>r.alignment);
 const motion=(row:any)=>row.motion?.status==='moving'?'活動中':['still','low_motion'].includes(row.motion?.status)?'低活動':'沒有活動對照';
 return <section className="watch-research" aria-label="訊號分析結果">
  <h3>波形研究</h3>
  <p className="small">{report.observedFrom&&dateTime(report.observedFrom)} ～ {report.observedTo&&dateTime(report.observedTo)} · {Number(report.sample_count||0).toLocaleString()} 筆{report.limited?' · 已取最近 12 萬筆':''}</p>
  {!!waves.length&&<div className="watch-research-table"><table><thead><tr><th>訊號</th><th>覆蓋</th><th>心率<small>bpm</small></th><th>RMSSD<small>ms</small></th></tr></thead><tbody>{waves.map((row:any,i:number)=><tr key={row.tracker+row.session_id+i}>
   <th>{row.rmssd_kind==='ecg_rr'?'ECG':'PPG '+(colors[row.channel]||row.channel||'')}<small>{n(row.sample_rate_hz)} Hz</small><small className="watch-research-quality">{row.quality==='accepted'?'取樣足夠':(row.reasons||[]).map((r:string)=>reasons[r]||r).join('、')||'訊號不足'}</small></th>
   <td>{n(row.coverage*100,0)}%</td><td>{n(row.heart_rate_bpm)}</td>
   <td>{n(row.prv_rmssd_ms??row.rmssd_ms)}<small>{row.rmssd_kind==='ecg_rr'?'ECG RR':'光學 PRV'}</small></td>
  </tr>)}</tbody></table></div>}
  {!waves.length&&<p>這段沒有 PPG 或 ECG 波形。</p>}
  {!!aligned.length&&<details><summary>ECG 與綠光逐拍對齊</summary>{aligned.map((r:any,i:number)=><p key={i}>{r.alignment.matched_beats} 拍配對 · 間距 MAE {n(r.alignment.interval_mae_ms)} ms · 延遲 {n(r.alignment.median_delay_seconds*1000)} ms</p>)}</details>}
  {!!report.respiration?.length&&<details><summary>呼吸率</summary><div className="watch-research-table"><table><thead><tr><th>時間</th><th>通道</th><th>次／分</th><th>品質</th></tr></thead><tbody>{report.respiration.map((r:any,i:number)=><tr key={i}><td>{dateTime(new Date(r.start_seconds*1000))}</td><td>{colors[r.channel]||r.channel}</td><td>{n(r.value)}</td><td>{r.quality==='accepted'?'調變一致':r.reason==='motion_artifact_risk'?'活動干擾':'調變不一致'}</td></tr>)}</tbody></table></div></details>}
  {!!report.eda?.length&&<details><summary>皮膚電活動</summary>{report.eda.map((r:any,i:number)=><p key={i}>{n(r.median,3)} µS · {r.valid_samples}/{r.samples} 筆有效 · {motion(r)}</p>)}</details>}
  {!!report.mf_bia?.length&&<details><summary>多頻阻抗</summary><div className="watch-research-table"><table><thead><tr><th>頻率</th><th>阻抗原始值</th><th>相位原始值</th></tr></thead><tbody>{report.mf_bia.flatMap((r:any,i:number)=>r.frequencies.map((f:any)=><tr key={i+'-'+f.frequency_khz}><th>{f.frequency_khz} kHz</th><td>{n(f.magnitude_median,2)}</td><td>{n(f.phase_median,2)}</td></tr>))}</tbody></table></div>
   {!!report.mf_bia_repeatability?.length&&<><h4>30 分鐘內重測</h4><div className="watch-research-table"><table><thead><tr><th>頻率</th><th>獨立量測</th><th>阻抗 CV</th></tr></thead><tbody>{report.mf_bia_repeatability.map((r:any,i:number)=><tr key={i}><th>{r.frequency_khz} kHz</th><td>{r.sessions} 次</td><td>{n(r.magnitude_cv_percent)}%</td></tr>)}</tbody></table></div><p className="small">量測姿勢與接觸條件未記錄。</p></>}
  </details>}
  {!!report.motion_sets?.length&&<details><summary>腕部反覆動作 · {report.motion_sets.length} 段</summary><div className="watch-research-table"><table><thead><tr><th>開始／訊號</th><th>循環</th><th>秒／次</th><th>前段休息</th><th>組末心率</th><th>1 分後下降</th><th>2 分後下降</th></tr></thead><tbody>{report.motion_sets.map((r:any,i:number)=><tr key={i}><td>{dateTime(new Date(r.start_seconds*1000))}<small>{r.tracker==='android.sensor.gyroscope'?'陀螺儀':'加速度'}</small></td><td>{r.wrist_cycles}</td><td>{n(r.median_cycle_seconds)}</td><td>{n(r.rest_before_seconds,0)} s</td><td>{n(r.heart_rate_at_end_bpm)} bpm</td><td>{n(r.heart_rate_recovery_1min_bpm)} bpm</td><td>{n(r.heart_rate_recovery_2min_bpm)} bpm</td></tr>)}</tbody></table></div></details>}
  {!!report.spots?.length&&<details><summary>單次量測</summary>{report.spots.map((r:any,i:number)=><p key={i}>{r.tracker} · {r.valid_samples}/{r.samples} 筆有效 · {n(r.median)}</p>)}</details>}
  {!!report.temperature?.length&&<details><summary>皮溫與環境</summary>{report.temperature.map((r:any,i:number)=><p key={i}>{n(r.median,2)} °C · 與環境相差 {n(r.median_skin_minus_ambient,2)} °C</p>)}</details>}
  {!!report.sdk_ibi?.length&&<details><summary>SDK IBI 品質</summary>{report.sdk_ibi.map((r:any,i:number)=><p key={i}>{r.valid_intervals}/{r.intervals} 筆有效 · {n(typeof r.valid_ratio==='number'?r.valid_ratio*100:null,1)}%</p>)}</details>}
 </section>;
}
