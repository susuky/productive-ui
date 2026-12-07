import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { api } from "../lib/api";
import "./CourseExportDialog.css";

const size = (bytes: number) => bytes >= 1e9 ? (bytes / 1e9).toFixed(1) + " GB" : (bytes / 1e6).toFixed(1) + " MB";

export default function CourseExportDialog({path,onClose}: {path:string;onClose:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const downloadRequest = useRef<AbortController | null>(null);
  const [info,setInfo] = useState<{fileBytes:number;mediaBytes:number} | null>(null);
  const [media,setMedia] = useState(false);
  const [error,setError] = useState("");
  const [attempt,setAttempt] = useState(0);
  const [downloading,setDownloading] = useState(false);
  useEffect(() => { dialog.current?.showModal(); },[]);
  useEffect(() => () => downloadRequest.current?.abort(),[path]);
  useEffect(() => {
    const controller = new AbortController();
    setError(""); setInfo(null);
    void api<{fileBytes:number;mediaBytes:number}>("/courses/material-export?" + new URLSearchParams({path,info:"1"}),{signal:controller.signal})
      .then(setInfo).catch(reason => {if (!controller.signal.aborted) setError(reason.message);});
    return () => controller.abort();
  },[path,attempt]);
  const download = async () => {
    if (downloading) return;
    const controller = new AbortController();
    downloadRequest.current = controller;
    setDownloading(true); setError("");
    try {
      const {downloadId} = await api<{downloadId:string}>("/courses/material-export?" + new URLSearchParams({path,info:"1",track:"1"}),{signal:controller.signal});
      const link = document.createElement("a");
      link.href = "/api/courses/material-export?" + new URLSearchParams({path,downloadId,...(media ? {media:"1"} : {})});
      link.download = "";
      document.body.append(link); link.click(); link.remove();
      for (;;) {
        const state = await api<{phase:string;error?:string}>("/courses/material-export?" + new URLSearchParams({status:downloadId}),{signal:controller.signal});
        if (state.phase === "failed") throw new Error(state.error);
        if (state.phase === "complete") { onClose(); break; }
        await new Promise(resolve => setTimeout(resolve,500));
        controller.signal.throwIfAborted();
      }
    } catch (reason) {
      if (!controller.signal.aborted)
        setError(reason instanceof Error && reason.name !== "TypeError" ? reason.message : "教材下載中斷，請重試。");
    } finally {
      downloadRequest.current = null;
      setDownloading(false);
    }
  };
  const close = () => { downloadRequest.current?.abort(); onClose(); };
  return <dialog ref={dialog} className="course-export-dialog" aria-labelledby="course-export-title" onCancel={close}>
    <header><h2 id="course-export-title">匯出教材</h2><button type="button" className="icon-button" aria-label="關閉匯出" onClick={close}><X size={18}/></button></header>
    <div className="course-export-options">
      <label className={!media ? "selected" : ""}><input type="radio" name="course-export" checked={!media} disabled={downloading} onChange={() => setMedia(false)}/><span><strong>圖文與互動</strong><small>影片連結需連線</small></span><b>{info ? size(info.fileBytes) : "…"}<br/><small>來源內容</small></b></label>
      {info && info.mediaBytes > 0 && <label className={media ? "selected" : ""}><input type="radio" name="course-export" checked={media} disabled={downloading} onChange={() => setMedia(true)}/><span><strong>含已備份影音</strong><small>影片連結仍需連線</small></span><b>{size(info.fileBytes + info.mediaBytes)}<br/><small>來源內容</small></b></label>}
    </div>
    {error && <p role="alert">{error} <button type="button" onClick={() => info ? void download() : setAttempt(value => value + 1)}>重試</button></p>}
    <footer><button type="button" onClick={close}>{downloading ? "關閉" : "取消"}</button><button type="button" className="course-export-download" disabled={!info || downloading} aria-busy={downloading} onClick={() => void download()}><Download size={16}/>{downloading ? "正在匯出…" : "下載 ZIP"}</button></footer>
  </dialog>;
}
