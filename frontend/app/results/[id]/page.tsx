"use client";

import {use,useEffect,useState} from "react";
import Image from "next/image";
import {api,API} from "@/lib/api";
import {clearRuntimeConnection,isTerminalJobStatus,onRuntimeConnectionChange,RemoteConnectionError,remoteApi} from "@/lib/experimental";
import type {Project,RocmJob,SystemInfo} from "@/lib/types";
import {
  CampaignResultCard,
  ErrorAlert,
  HumanReviewPanel,
  LoadingState,
  RemoteImage,
  SectionHeading,
  SystemStatusPanel,
  WorkflowProgress,
} from "@/components/ui";

export default function Results({params}:{params:Promise<{id:string}>}){
  const {id}=use(params);
  const [project,setProject]=useState<Project|null>(null);
  const [job,setJob]=useState<RocmJob|null>(null);
  const [remoteInfo,setRemoteInfo]=useState<SystemInfo|null>(null);
  const [mode,setMode]=useState<"mock"|"rocm">("mock");
  const [error,setError]=useState("");
  const [duplicateCheck,setDuplicateCheck]=useState("");

  useEffect(()=>{
    let cancelled=false;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const stopOnDisconnect=onRuntimeConnectionChange(connection=>{
      if(connection)return;
      cancelled=true;
      if(timer)clearTimeout(timer);
      setRemoteInfo(null);
      setError("Experimental Radeon connection was cleared. Polling stopped.");
    });
    const storedMode=sessionStorage.getItem("brandpilotProjectMode")==="rocm"?"rocm":"mock";
    Promise.resolve().then(()=>!cancelled&&setMode(storedMode));
    if(storedMode==="mock"){
      api.get(id).then(next=>!cancelled&&setProject(next)).catch(next=>!cancelled&&setError(next.message));
      return()=>{cancelled=true;stopOnDisconnect()};
    }
    const jobId=sessionStorage.getItem("brandpilotRocmJob");
    const loadProject=()=>remoteApi.get(id).then(next=>{if(!cancelled)setProject(next)});
    const poll=async()=>{
      if(!jobId){await loadProject();return}
      try{
        const next=await remoteApi.job(jobId);
        if(cancelled)return;
        setJob(next);
        if(next.status==="completed"){
          await loadProject();
          return;
        }
        if(next.status==="failed"){
          setError(next.failure||"Experimental Radeon generation failed.");
          await loadProject();
          return;
        }
        if(!isTerminalJobStatus(next.status))timer=setTimeout(poll,1500);
      }catch(next){
        if(cancelled)return;
        clearRuntimeConnection();
        setRemoteInfo(null);
        setError(next instanceof Error?next.message:"Remote job status failed.");
      }
    };
    Promise.all([loadProject(),remoteApi.status().then(setRemoteInfo)]).then(poll).catch(next=>{clearRuntimeConnection();setRemoteInfo(null);setError(next instanceof Error?next.message:"Remote connection failed.")});
    return()=>{cancelled=true;if(timer)clearTimeout(timer);stopOnDisconnect()};
  },[id]);

  if(error&&!project)return <div className="container section"><ErrorAlert message={error}/></div>;
  if(!project)return <div className="container section"><LoadingState label="Loading campaign…"/></div>;
  const update=(next:Project["results"][number])=>setProject({...project,results:project.results.map(result=>result.result_id===next.result_id?next:result)});
  const verifyDuplicateProtection=async()=>{
    setDuplicateCheck("Checking duplicate protection…");
    try{
      await remoteApi.generate(
        id,
        project.configuration.creative_styles[0],
        project.configuration.output_formats[0],
      );
      setDuplicateCheck("Unexpected: duplicate submission was accepted.");
    }catch(next){
      setDuplicateCheck(
        next instanceof RemoteConnectionError&&next.status===409
          ?"Duplicate submission rejected by the single-job worker."
          :"Duplicate check failed without a confirmed rejection.",
      );
    }
  };
  const generated=project.results.length>0;
  return <><header className="container pagehead"><SectionHeading eyebrow={mode==="rocm"?"Radeon Experimental Result":"Campaign Results"} title={project.configuration.product_name} copy={`${project.configuration.campaign_goal} · ${project.configuration.target_audience}`}/></header><div className="container grid" style={{paddingBottom:"4rem"}}>{error&&<ErrorAlert message={error}/>}<section className="card"><div className="grid grid-3"><div>{project.asset&&(mode==="rocm"?<RemoteImage path={project.asset.url} alt={`Original ${project.configuration.product_name}`}/>:<Image className="preview" width={720} height={480} unoptimized src={`${API}${project.asset.url}`} alt={`Original ${project.configuration.product_name}`}/>)}</div><div><p className="eyebrow">Project information</p><h3>{project.configuration.product_category}</h3><p className="muted">Tone: {project.configuration.brand_tone}</p><p className="muted">Colors: {project.configuration.brand_colors.join(", ")}</p><p className="status-label">{mode==="rocm"?"Verified Radeon experimental workflow":"Mock workflow"}</p></div><WorkflowProgress asset generated={generated}/></div></section>{mode==="rocm"&&job&&<section className="card job-status"><p className="eyebrow">GPU job</p><h3>{job.status.replace("_"," ")}</h3><div className="metrics"><span className="muted">Stage</span><strong>{job.stage.replace("_"," ")}</strong></div>{job.current_step!==null&&job.total_steps!==null&&<div className="metrics"><span className="muted">Diffusion step</span><strong>{job.current_step} / {job.total_steps}</strong></div>}<div className="metrics"><span className="muted">Model</span><strong className="metric-value">{job.model_id}</strong></div><div className="metrics"><span className="muted">Revision</span><strong className="metric-value breakable">{job.model_revision}</strong></div>{!isTerminalJobStatus(job.status)&&<><LoadingState label="The browser is polling genuine backend state; no completion estimate is fabricated."/><button className="btn" type="button" onClick={verifyDuplicateProtection}>Verify duplicate protection</button>{duplicateCheck&&<p className="muted" role="status">{duplicateCheck}</p>}</>}</section>}<div className="grid results">{project.results.map(result=><CampaignResultCard key={result.result_id} result={result} projectId={id} onChange={update}/>)}</div><div className="grid grid-2" style={{gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))"}}><HumanReviewPanel/><SystemStatusPanel remoteInfo={remoteInfo}/></div></div></>;
}
