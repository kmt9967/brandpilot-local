import type {CampaignResult,Project,ProjectConfig,RocmJob,SystemInfo} from "./types";

const BASE_KEY="brandpilotRadeonBase";
const TOKEN_KEY="brandpilotRadeonToken";
const CONNECTED_KEY="brandpilotRadeonConnected";

export type RuntimeConnection={baseUrl:string;token:string};

export function normalizeBackendUrl(value:string):string{
  const url=new URL(value.trim());
  const local=["localhost","127.0.0.1"].includes(url.hostname);
  if(url.protocol!=="https:"&&!(local&&url.protocol==="http:"))throw new Error("Use an HTTPS backend URL, or HTTP only for localhost.");
  url.pathname=url.pathname.replace(/\/+$/,"");
  url.search="";
  url.hash="";
  return url.toString().replace(/\/$/,"");
}

export function authHeaders(token:string,headers?:HeadersInit):Headers{
  const next=new Headers(headers);
  next.set("Authorization",`Bearer ${token}`);
  return next;
}

export function saveRuntimeConnection(connection:RuntimeConnection):void{
  sessionStorage.setItem(BASE_KEY,connection.baseUrl);
  sessionStorage.setItem(TOKEN_KEY,connection.token);
  sessionStorage.setItem(CONNECTED_KEY,"true");
}

export function loadRuntimeConnection():RuntimeConnection|null{
  if(typeof window==="undefined"||sessionStorage.getItem(CONNECTED_KEY)!=="true")return null;
  const baseUrl=sessionStorage.getItem(BASE_KEY);
  const token=sessionStorage.getItem(TOKEN_KEY);
  return baseUrl&&token?{baseUrl,token}:null;
}

export function clearRuntimeConnection():void{
  sessionStorage.removeItem(BASE_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(CONNECTED_KEY);
}

async function remoteRequest<T>(connection:RuntimeConnection,path:string,init?:RequestInit):Promise<T>{
  const response=await fetch(`${connection.baseUrl}${path}`,{...init,headers:authHeaders(connection.token,init?.headers),cache:"no-store"});
  if(!response.ok){
    let message=`Remote request failed (${response.status})`;
    try{const body=await response.json();message=body.detail?.message||body.detail||message}catch{}
    throw new Error(message);
  }
  return response.json();
}

export async function testRuntimeConnection(baseUrl:string,token:string):Promise<{connection:RuntimeConnection;status:SystemInfo}>{
  const connection={baseUrl:normalizeBackendUrl(baseUrl),token};
  const status=await remoteRequest<SystemInfo>(connection,"/experimental/rocm/status");
  if(!status.enabled||!status.gpu_connected||!status.rocm_available)throw new Error(status.message||"AMD Radeon ROCm backend is not ready.");
  return {connection,status};
}

export function isTerminalJobStatus(status:string):boolean{return status==="completed"||status==="failed"}
export function canSubmitExperimental(connected:boolean,active:boolean):boolean{return connected&&!active}
export function resultLabel(mode:string|undefined):string{return mode==="rocm"?"Verified Radeon experimental output":"Mock output"}

function currentConnection():RuntimeConnection{
  const connection=loadRuntimeConnection();
  if(!connection)throw new Error("Connect to the experimental Radeon backend first.");
  return connection;
}

export const remoteApi={
  status:()=>remoteRequest<SystemInfo>(currentConnection(),"/experimental/rocm/status"),
  create:(configuration:ProjectConfig)=>remoteRequest<Project>(currentConnection(),"/projects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(configuration)}),
  upload:(id:string,file:File)=>{const body=new FormData();body.append("file",file);return remoteRequest<Project["asset"]>(currentConnection(),`/projects/${id}/assets`,{method:"POST",body})},
  get:(id:string)=>remoteRequest<Project>(currentConnection(),`/projects/${id}`),
  generate:(id:string,creative_style:string,output_format:string,seed=20260725)=>remoteRequest<RocmJob>(currentConnection(),`/experimental/rocm/projects/${id}/generate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({creative_style,output_format,seed})}),
  job:(id:string)=>remoteRequest<RocmJob>(currentConnection(),`/experimental/rocm/jobs/${id}`),
  review:(id:string,rid:string,status:string,note="")=>remoteRequest<CampaignResult>(currentConnection(),`/projects/${id}/results/${rid}/review`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({status,note})}),
  blob:async(path:string)=>{const connection=currentConnection();const response=await fetch(`${connection.baseUrl}${path}`,{headers:authHeaders(connection.token),cache:"no-store"});if(!response.ok)throw new Error(`Artifact request failed (${response.status})`);return response.blob()}
};
