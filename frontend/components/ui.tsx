"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import Image from "next/image";
import type {CampaignResult,SystemInfo} from "@/lib/types";
import {api} from "@/lib/api";
import {
  clearRuntimeConnection,
  type ConnectionDiagnosticStage,
  loadRuntimeConnection,
  remoteApi,
  saveRuntimeConnection,
  testRuntimeConnection,
} from "@/lib/experimental";

export function StatusBadge({children,tone="wait"}:{children:React.ReactNode;tone?:"good"|"bad"|"wait"}){return <span className="status"><span className={`dot ${tone==="good"?"good":tone==="bad"?"bad":""}`}/>{children}</span>}
export function SectionHeading({eyebrow,title,copy}:{eyebrow:string;title:string;copy?:string}){return <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{copy&&<p className="lead">{copy}</p>}</div>}
export function ErrorAlert({message}:{message:string}){return <div className="alert" role="alert">{message}</div>}
export function LoadingState({label="Working…"}:{label?:string}){return <div className="loading" role="status"><span className="spinner"/>{label}</div>}
export function EmptyState({children}:{children:React.ReactNode}){return <div className="card muted" style={{textAlign:"center",padding:"3rem"}}>{children}</div>}
export function MockDisclosure({text="Mock output — Radeon inference not connected"}:{text?:string}){return <p className="disclosure">{text}</p>}
export function UploadDropzone({file,onFile}:{file:File|null;onFile:(f:File|null)=>void}){const [drag,setDrag]=useState(false);const [error,setError]=useState("");const pick=(f?:File)=>{if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)){setError("Choose a PNG, JPEG, or WebP image.");return}if(f.size>10*1024*1024){setError("Image must be 10 MB or smaller.");return}setError("");onFile(f)};return <><div className={`drop ${drag?"drag":""}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);pick(e.dataTransfer.files[0])}}><strong>Drop your product image here</strong><p className="muted">PNG, JPEG, or WebP · max 10 MB</p><label className="btn">Select image<input hidden type="file" accept=".png,.jpg,.jpeg,.webp" onChange={e=>pick(e.target.files?.[0])}/></label></div>{error&&<ErrorAlert message={error}/>} {file&&<ImagePreview file={file} onClear={()=>onFile(null)}/>}</>}
export function ImagePreview({file,onClear}:{file:File;onClear:()=>void}){const url=useMemo(()=>URL.createObjectURL(file),[file]);useEffect(()=>()=>URL.revokeObjectURL(url),[url]);return <div><Image className="preview" src={url} width={720} height={480} unoptimized alt={`Preview of ${file.name}`}/><button className="btn btn-ghost" type="button" onClick={onClear}>Remove image</button></div>}
export function BrandColorPicker({colors,setColors}:{colors:string[];setColors:(c:string[])=>void}){return <div className="field full"><span className="legend">Brand colors</span><div className="actions" style={{marginTop:0}}>{colors.map((c,i)=><label key={i} className="choice">Color {i+1}<input aria-label={`Brand color ${i+1}`} type="color" value={c} onChange={e=>setColors(colors.map((v,n)=>n===i?e.target.value:v))}/></label>)}</div></div>}
export function ChoiceGroup({legend,items,value,setValue,single=false}:{legend:string;items:string[];value:string[];setValue:(v:string[])=>void;single?:boolean}){return <fieldset className="field full"><legend className="legend">{legend}</legend><div className="choices">{items.map(item=><label className="choice" key={item}><input type={single?"radio":"checkbox"} name={single?legend:undefined} checked={value.includes(item)} onChange={()=>setValue(single?[item]:value.includes(item)?value.filter(v=>v!==item):[...value,item])}/>{item}</label>)}</div></fieldset>}
export function CreativeStyleSelector({value,setValue,single=false}:{value:string[];setValue:(v:string[])=>void;single?:boolean}){return <ChoiceGroup legend="Creative styles" items={["Luxury","Minimal Studio","Lifestyle","Promotional Sale"]} value={value} setValue={setValue} single={single}/>}
export function OutputFormatSelector({value,setValue,single=false}:{value:string[];setValue:(v:string[])=>void;single?:boolean}){return <ChoiceGroup legend="Output formats" items={["Instagram Square","Instagram Portrait","Story / Reel Cover","Landscape Advertisement"]} value={value} setValue={setValue} single={single}/>}
export function WorkflowProgress({asset,generated}:{asset:boolean;generated:boolean}){const steps=[["Product details added",true],["Asset uploaded",asset],["Product analysis pending",generated],["Creative concepts pending",generated],["Visual generation pending",generated],["Human review pending",generated]];return <div className="progress">{steps.map(([label,done])=><div className={`step ${done?"done":""}`} key={String(label)}><span className="check">{done?"✓":"·"}</span><span>{label}</span></div>)}</div>}

export function SystemStatusPanel({remoteInfo=null}:{remoteInfo?:SystemInfo|null}){
  const [online,setOnline]=useState(false);
  const [localInfo,setLocalInfo]=useState<SystemInfo|null>(null);
  useEffect(()=>{
    if(remoteInfo)return;
    Promise.all([api.health(),api.system()]).then(([,next])=>{setOnline(true);setLocalInfo(next)}).catch(()=>{setOnline(false);setLocalInfo(null)});
  },[remoteInfo]);
  const info=remoteInfo||localInfo;
  const backendOnline=remoteInfo?true:online;
  const values=[
    ["Frontend","Connected"],
    ["Backend",backendOnline?"Connected":"Disconnected"],
    ["AMD Radeon GPU",info?.gpu_connected?"Connected":"Not connected"],
    ["ROCm",info?.rocm_available?"Available":"Not connected"],
    ["Inference mode",info?.inference_mode==="rocm_experimental"?"ROCm Experimental":info?.inference_mode||"Mock"],
    ["Device",info?.device||"Unavailable"],
    ["Model",info?.model_id||"Unavailable"],
    ["Revision",info?.model_revision||"Unavailable"],
  ];
  return <section className="card"><h3>System status</h3>{values.map(([key,value])=><div className="metrics" key={key}><span className="muted">{key}</span><strong className="metric-value">{value}</strong></div>)}<p className="muted">{info?.message||"AMD Radeon inference has not been connected yet."}</p></section>;
}

export function RadeonConnectionPanel({onStatus}:{onStatus:(status:SystemInfo|null)=>void}){
  const [url,setUrl]=useState("");
  const [code,setCode]=useState("");
  const [status,setStatus]=useState<SystemInfo|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [stages,setStages]=useState<ConnectionDiagnosticStage[]>([]);
  const connected=!!status?.gpu_connected&&!!status?.rocm_available;
  useEffect(()=>{
    const existing=loadRuntimeConnection();
    if(!existing)return;
    Promise.resolve().then(()=>setUrl(existing.baseUrl));
    testRuntimeConnection(existing.baseUrl,existing.token,setStages).then(checked=>{
      setStatus(checked.status);onStatus(checked.status);
    }).catch(()=>{clearRuntimeConnection();setStatus(null);setStages([]);onStatus(null)});
  },[onStatus]);
  const connect=async()=>{
    try{
      setBusy(true);setError("");
      if(code.length<32)throw new Error("Enter the temporary demo access code.");
      const checked=await testRuntimeConnection(url,code,setStages);
      saveRuntimeConnection(checked.connection);
      setCode("");
      setUrl(checked.connection.baseUrl);
      setStatus(checked.status);
      onStatus(checked.status);
    }catch(err){
      clearRuntimeConnection();setStatus(null);onStatus(null);
      setStages([]);
      setError(err instanceof Error?err.message:"Unknown backend error.");
    }finally{setBusy(false)}
  };
  const disconnect=()=>{clearRuntimeConnection();setCode("");setUrl("");setStatus(null);setStages([]);setError("");onStatus(null)};
  return <section className="card"><p className="eyebrow">Experimental</p><h3>Radeon runtime connection</h3><p className="muted">Demo-only connection. The backend address and access code stay in this browser tab&apos;s session storage and clear when you disconnect.</p><div className="field"><label htmlFor="radeon-url">Temporary backend URL</label><input id="radeon-url" type="url" autoComplete="off" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://temporary-backend.example"/></div><div className="field" style={{marginTop:".8rem"}}><label htmlFor="radeon-code">Temporary demo access code</label><input id="radeon-code" type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} placeholder="Access code"/></div>{error&&<ErrorAlert message={error}/>}<div className="actions"><button className="btn btn-primary" type="button" onClick={connect} disabled={busy||!url||!code}>{busy?"Testing…":"Connect"}</button><button className="btn" type="button" onClick={disconnect}>Disconnect</button><button className="btn btn-ghost" type="button" onClick={disconnect}>Clear session</button></div><StatusBadge tone={connected?"good":"wait"}>{connected?"Radeon backend verified":"Disconnected"}</StatusBadge>{stages.length>0&&<ol className="connection-stages" aria-label="Connection diagnostics">{stages.map(stage=><li key={stage}>{stage}</li>)}</ol>}{connected&&<p className="muted">{status?.device} · {status?.model_id}<br/><span className="breakable">{status?.model_revision}</span></p>}<p className="disclosure">Experimental path. No CPU or mock fallback. Long-running generation may take several minutes.</p></section>;
}

export function HumanReviewPanel(){return <section className="card"><h3>Human review</h3><p className="muted">Every result requires a person to approve, reject, or request changes. Approval does not remove the generation disclosure.</p><StatusBadge>Decision pending</StatusBadge></section>}
export function ConfirmationDialog({open,title,children,onConfirm,onClose}:{open:boolean;title:string;children:React.ReactNode;onConfirm:()=>void;onClose:()=>void}){const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{if(open&&!ref.current?.open)ref.current?.showModal();if(!open&&ref.current?.open)ref.current.close()},[open]);return <dialog ref={ref} onClose={onClose}><h3>{title}</h3><p className="muted">{children}</p><div className="actions"><button className="btn btn-primary" onClick={onConfirm}>Confirm</button><button className="btn" onClick={onClose}>Cancel</button></div></dialog>}

export function RemoteImage({path,alt}:{path:string;alt:string}){
  const [src,setSrc]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;let objectUrl="";
    remoteApi.blob(path).then(blob=>{if(!active)return;objectUrl=URL.createObjectURL(blob);setSrc(objectUrl)}).catch(()=>active&&setError("Protected image could not be loaded."));
    return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)};
  },[path]);
  if(error)return <ErrorAlert message={error}/>;
  if(!src)return <LoadingState label="Loading protected image…"/>;
  return <Image className="preview real-output" src={src} width={768} height={768} unoptimized alt={alt}/>;
}

export function CampaignResultCard({result,projectId,onChange}:{result:CampaignResult;projectId:string;onChange:(r:CampaignResult)=>void}){
  const [busy,setBusy]=useState("");
  const [confirm,setConfirm]=useState("");
  const isReal=result.mode==="rocm";
  const run=async(fn:()=>Promise<CampaignResult>,label:string)=>{try{setBusy(label);onChange(await fn())}finally{setBusy("")}};
  const review=(status:string)=>run(()=>isReal?remoteApi.review(projectId,result.result_id,status):api.review(projectId,result.result_id,status),status);
  const edit=async()=>{const headline=window.prompt("Edit headline",result.headline);if(headline===null)return;const caption=window.prompt("Edit caption",result.caption);if(caption===null)return;const cta=window.prompt("Edit call to action",result.call_to_action);if(cta===null)return;await run(()=>api.edit(projectId,result.result_id,{headline,caption,call_to_action:cta}),"editing")};
  const metrics=[
    ["Model",result.model_id],["Revision",result.model_revision],["Device",result.gpu_device_name],
    ["PyTorch",result.pytorch_version],["HIP / ROCm",result.hip_rocm_version],
    ["Dimensions",`${result.width} × ${result.height}`],["Steps",result.steps],["Seed",result.seed],
    ["Model load",`${result.model_load_seconds?.toFixed(3)} s`],
    ["Generation",`${result.generation_seconds?.toFixed(3)} s`],
    ["Total job",`${result.total_seconds?.toFixed(3)} s`],
    ["Peak allocated",`${((result.peak_allocated_vram_bytes||0)/1024**3).toFixed(2)} GiB`],
    ["Peak reserved",`${((result.peak_reserved_vram_bytes||0)/1024**3).toFixed(2)} GiB`],
    ["Output SHA-256",result.output_sha256],
  ];
  return <article className={`card ${isReal?"real-card":""}`}>{isReal&&result.image_url?<RemoteImage path={result.image_url} alt={`Experimental Radeon ${result.style} output`}/>:<div className="visual" role="img" aria-label={`Mock ${result.style} campaign visual`}>{result.style}<br/>{result.output_format}</div>}<p className="eyebrow" style={{marginTop:"1rem"}}>{isReal?"Verified Radeon experimental output":"Mock output"}</p><h3>{result.style} · {result.output_format}</h3>{!isReal&&<><p className="muted">{result.caption}</p><strong>{result.call_to_action}</strong></>}<p className="review-state">Review: <strong>{result.human_review_status.replace("_"," ")}</strong></p>{isReal?<><p className="disclosure">{result.disclosure}</p><div className="metadata-grid">{metrics.map(([key,value])=><div className="metrics" key={String(key)}><span className="muted">{key}</span><strong className="metric-value breakable">{value}</strong></div>)}</div></>:<MockDisclosure/>}<div className="result-actions"><button className="btn" disabled={!!busy} onClick={()=>setConfirm("approved")}>Approve</button><button className="btn btn-danger" disabled={!!busy} onClick={()=>setConfirm("rejected")}>Reject</button><button className="btn" disabled={!!busy} onClick={()=>setConfirm("needs_changes")}>Needs Changes</button>{!isReal&&<><button className="btn" disabled={!!busy} onClick={edit}>Edit Text</button><button className="btn" disabled={!!busy} onClick={()=>run(()=>api.regenerate(projectId,result.result_id),"regenerating")}>Regenerate</button></>}<button className="btn" disabled title="Export is not available in the prototype">Download · Prototype</button></div>{busy&&<LoadingState label={`${busy}…`}/>}<ConfirmationDialog open={!!confirm} title="Confirm review decision" onClose={()=>setConfirm("")} onConfirm={()=>{review(confirm);setConfirm("")}}>Set this result to {confirm.replace("_"," ")}?</ConfirmationDialog></article>;
}
