"use client";

import {FormEvent,useCallback,useState} from "react";
import {useRouter} from "next/navigation";
import {api} from "@/lib/api";
import {canSubmitExperimental,loadRuntimeConnection,remoteApi} from "@/lib/experimental";
import type {ProjectConfig,SystemInfo} from "@/lib/types";
import {
  BrandColorPicker,
  CreativeStyleSelector,
  ErrorAlert,
  LoadingState,
  OutputFormatSelector,
  RadeonConnectionPanel,
  SectionHeading,
  SystemStatusPanel,
  UploadDropzone,
  WorkflowProgress,
} from "@/components/ui";

const initial:ProjectConfig={
  product_name:"",
  product_category:"",
  campaign_goal:"",
  target_audience:"",
  key_benefits:"",
  brand_tone:"",
  brand_colors:["#e52f3c","#111318"],
  negative_instructions:"",
  creative_styles:["Luxury","Minimal Studio","Lifestyle","Promotional Sale"],
  output_formats:["Instagram Square"],
};

export default function Studio(){
  const router=useRouter();
  const [form,setForm]=useState(initial);
  const [file,setFile]=useState<File|null>(null);
  const [mode,setMode]=useState<"mock"|"rocm">("mock");
  const [remoteInfo,setRemoteInfo]=useState<SystemInfo|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const set=(key:keyof ProjectConfig,value:string|string[])=>setForm(current=>({...current,[key]:value}));
  const handleRemoteStatus=useCallback((status:SystemInfo|null)=>setRemoteInfo(status),[]);

  const selectMode=(next:"mock"|"rocm")=>{
    setMode(next);
    if(next==="rocm")setForm(current=>({...current,creative_styles:[current.creative_styles[0]||"Luxury"],output_formats:[current.output_formats[0]||"Instagram Square"]}));
  };

  const submit=async(event:FormEvent)=>{
    event.preventDefault();
    if(busy)return;
    if(!file){setError("Add a product image before generating.");return}
    if(!form.creative_styles.length||!form.output_formats.length){setError("Select at least one creative style and output format.");return}
    if(mode==="rocm"&&(!remoteInfo||!loadRuntimeConnection())){setError("Verify the experimental Radeon backend connection first.");return}
    if(mode==="rocm"&&(form.creative_styles.length!==1||form.output_formats.length!==1)){setError("Experimental Radeon mode accepts one style and one output format.");return}
    try{
      setBusy(true);setError("");
      if(mode==="mock"){
        const project=await api.create(form);
        await api.upload(project.project_id,file);
        await api.generate(project.project_id);
        sessionStorage.setItem("brandpilotProject",project.project_id);
        sessionStorage.setItem("brandpilotProjectMode","mock");
        sessionStorage.removeItem("brandpilotRocmJob");
        router.push(`/results/${project.project_id}`);
        return;
      }
      if(!canSubmitExperimental(!!remoteInfo,false))throw new Error("Experimental Radeon backend is not connected.");
      const project=await remoteApi.create(form);
      await remoteApi.upload(project.project_id,file);
      const job=await remoteApi.generate(project.project_id,form.creative_styles[0],form.output_formats[0]);
      sessionStorage.setItem("brandpilotProject",project.project_id);
      sessionStorage.setItem("brandpilotProjectMode","rocm");
      sessionStorage.setItem("brandpilotRocmJob",job.job_id);
      router.push(`/results/${project.project_id}`);
    }catch(err){
      setError(err instanceof Error?err.message:"Generation request failed.");
    }finally{setBusy(false)}
  };

  return <><header className="container pagehead"><SectionHeading eyebrow="Creative Studio" title="Build a campaign brief." copy={mode==="mock"?"Configure the work, upload one rights-cleared product image, and generate four clearly labeled mock directions.":"Submit one experimental style to the authenticated Radeon worker. The browser will show only measured job stages and metadata."}/></header><div className="container studio"><form className="card formgrid" onSubmit={submit}><fieldset className="field full"><legend className="legend">Inference mode</legend><div className="choices"><label className="choice"><input type="radio" name="mode" checked={mode==="mock"} onChange={()=>selectMode("mock")}/>Mock — default</label><label className="choice"><input type="radio" name="mode" checked={mode==="rocm"} onChange={()=>selectMode("rocm")}/>Experimental Radeon</label></div>{mode==="rocm"&&<p className="disclosure">Experimental opt-in. One real GPU job only; no CPU fallback, mock fallback, batch generation, or preservation guarantee.</p>}</fieldset><div className="field full"><UploadDropzone file={file} onFile={setFile}/></div><div className="field"><label htmlFor="name">Product name</label><input id="name" required value={form.product_name} onChange={e=>set("product_name",e.target.value)}/></div><div className="field"><label htmlFor="category">Product category</label><input id="category" required value={form.product_category} onChange={e=>set("product_category",e.target.value)}/></div><div className="field full"><label htmlFor="goal">Campaign objective</label><input id="goal" required value={form.campaign_goal} onChange={e=>set("campaign_goal",e.target.value)}/></div><div className="field"><label htmlFor="audience">Target audience</label><textarea id="audience" required value={form.target_audience} onChange={e=>set("target_audience",e.target.value)}/></div><div className="field"><label htmlFor="benefits">Key product benefits</label><textarea id="benefits" required value={form.key_benefits} onChange={e=>set("key_benefits",e.target.value)}/></div><div className="field"><label htmlFor="tone">Brand tone</label><select id="tone" required value={form.brand_tone} onChange={e=>set("brand_tone",e.target.value)}><option value="">Select a tone</option><option>Confident</option><option>Warm</option><option>Refined</option><option>Playful</option></select></div><div className="field"><label htmlFor="negative">Optional negative instructions</label><input id="negative" value={form.negative_instructions} onChange={e=>set("negative_instructions",e.target.value)} placeholder="Avoid clutter or unwanted objects…"/></div><BrandColorPicker colors={form.brand_colors} setColors={value=>set("brand_colors",value)}/><CreativeStyleSelector value={form.creative_styles} setValue={value=>set("creative_styles",value)} single={mode==="rocm"}/><OutputFormatSelector value={form.output_formats} setValue={value=>set("output_formats",value)} single={mode==="rocm"}/>{error&&<div className="field full"><ErrorAlert message={error}/></div>}<div className="field full actions"><button className="btn btn-primary" disabled={busy||(mode==="rocm"&&!remoteInfo)}>{busy?"Submitting…":mode==="rocm"?"Start Radeon job":"Generate mock campaign"}</button><button className="btn" type="button" disabled={busy} onClick={()=>{setForm(initial);setFile(null);setError("");setMode("mock")}}>Reset</button>{busy&&<LoadingState label={mode==="rocm"?"Creating project, uploading asset, and queuing one GPU job…":"Creating project and mock results…"}/>}</div></form><aside className="grid"><RadeonConnectionPanel onStatus={handleRemoteStatus}/><section className="card"><h3>Workflow status</h3><WorkflowProgress asset={!!file} generated={false}/></section><SystemStatusPanel remoteInfo={remoteInfo}/></aside></div></>;
}
