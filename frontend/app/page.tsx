import Link from "next/link";

const steps=[["01","Upload","Add one rights-cleared product asset."],["02","Direct","Set the audience, tone, benefits, and formats."],["03","Create","Produce multiple campaign concepts through a future local pipeline."],["04","Review","Approve, reject, or request changes before export."]];

export default function Home(){
 return <>
  <section className="container hero">
   <div><p className="eyebrow">AMD AI DevMaster Hackathon · Track 1</p><h1>Campaign creation, kept close.</h1><p className="lead">A private multimodal campaign creation studio powered by AMD Radeon GPUs and ROCm.</p><div className="actions"><Link className="btn btn-primary" href="/studio">Open Creative Studio →</Link><Link className="btn btn-ghost" href="/architecture">Explore architecture</Link></div></div>
   <div className="card"><span className="status"><span className="dot"/>Prototype — GPU integration pending</span><h3 style={{fontSize:"1.6rem",marginTop:"1.4rem"}}>Local-first by design</h3><p className="muted">The interface and review workflow are ready. Generation is deliberately mocked until a real Radeon and ROCm pipeline is connected and validated.</p><div className="metrics"><span>Inference mode</span><strong>Mock</strong></div><div className="metrics"><span>Radeon GPU</span><strong>Not connected</strong></div><div className="metrics"><span>Human review</span><strong>Required</strong></div></div>
  </section>
  <section className="section" style={{background:"#0c0e12"}}><div className="container"><p className="eyebrow">The workflow</p><h2>One asset. Many campaign directions.</h2><p className="lead">One product asset can become multiple platform-ready campaign concepts while keeping the future core visual workflow local.</p><div className="grid grid-4" style={{marginTop:"2rem"}}>{steps.map(([n,t,d])=><article className="card" key={n}><div className="panel-number">{n}</div><h3>{t}</h3><p className="muted">{d}</p></article>)}</div></div></section>
  <section className="container section"><div className="grid grid-3"><article className="card"><h3>Privacy positioning</h3><p className="muted">The planned core inference path keeps product assets and campaign work on controlled Radeon hardware.</p></article><article className="card"><h3>Track 1 alignment</h3><p className="muted">Multimodal product understanding, visual creation, copy generation, and reusable campaign formats.</p></article><article className="card"><h3>Responsible output</h3><p className="muted">Clear generated-media disclosure and a human decision before any asset is exported.</p></article></div></section>
 </>;
}
