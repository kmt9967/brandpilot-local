"use client";

import {type CSSProperties,type KeyboardEvent,type PointerEvent,useCallback,useEffect,useRef,useState} from "react";
import {Button} from "@/components/primitives";
import {Icon} from "@/components/icons";
import {StatusBadge} from "@/components/ui";
import {
  CAMPAIGN_SUMMARY_EDGE_MARGIN,
  CAMPAIGN_SUMMARY_DRAG_MIN_WIDTH,
  CAMPAIGN_SUMMARY_STORAGE_KEY,
  clampCampaignSummaryPosition,
  DEFAULT_CAMPAIGN_SUMMARY_POSITION,
  type DragPosition,
  isCampaignSummaryDragEnabled,
  isInteractiveDragTarget,
  parseCampaignSummaryPosition,
} from "@/lib/campaign-summary-drag";

type DragStart={pointerId:number;pointerX:number;pointerY:number;position:DragPosition};

export function DraggableCampaignSummary({mode,productName,styleName,formatCount,assetReady}:{
  mode:"mock"|"rocm";
  productName:string;
  styleName:string;
  formatCount:number;
  assetReady:boolean;
}){
  const panelRef=useRef<HTMLElement>(null);
  const dragStartRef=useRef<DragStart|null>(null);
  const frameRef=useRef<number|null>(null);
  const pendingPositionRef=useRef<DragPosition|null>(null);
  const restoredRef=useRef(false);
  const [position,setPosition]=useState<DragPosition>(DEFAULT_CAMPAIGN_SUMMARY_POSITION);
  const positionRef=useRef(position);
  const [dragEnabled,setDragEnabled]=useState(false);
  const [dragging,setDragging]=useState(false);
  const [announcement,setAnnouncement]=useState("");

  const applyPosition=useCallback((next:DragPosition)=>{
    positionRef.current=next;
    setPosition(next);
    if(restoredRef.current)sessionStorage.setItem(CAMPAIGN_SUMMARY_STORAGE_KEY,JSON.stringify(next));
  },[]);

  const clampToViewport=useCallback((next:DragPosition)=>{
    const panel=panelRef.current;
    if(!panel)return DEFAULT_CAMPAIGN_SUMMARY_POSITION;
    const rect=panel.getBoundingClientRect();
    const current=positionRef.current;
    const navigationBottom=document.querySelector(".site-header")?.getBoundingClientRect().bottom??76;
    return clampCampaignSummaryPosition(next,{
      baseLeft:rect.left-current.x,
      baseTop:rect.top-current.y,
      width:rect.width,
      height:rect.height,
      viewportWidth:document.documentElement.clientWidth,
      viewportHeight:document.documentElement.clientHeight,
      minimumTop:navigationBottom+CAMPAIGN_SUMMARY_EDGE_MARGIN,
      edgeMargin:CAMPAIGN_SUMMARY_EDGE_MARGIN,
    });
  },[]);

  useEffect(()=>{
    const desktopQuery=window.matchMedia(`(min-width: ${CAMPAIGN_SUMMARY_DRAG_MIN_WIDTH}px)`);
    let resizeFrame:number|null=null;
    const syncViewport=()=>{
      const enabled=desktopQuery.matches;
      setDragEnabled(enabled);
      if(!enabled){setDragging(false);dragStartRef.current=null;return}
      const restored=restoredRef.current?positionRef.current:parseCampaignSummaryPosition(sessionStorage.getItem(CAMPAIGN_SUMMARY_STORAGE_KEY));
      restoredRef.current=true;
      requestAnimationFrame(()=>applyPosition(clampToViewport(restored)));
    };
    const queueViewportSync=()=>{
      if(resizeFrame!==null)cancelAnimationFrame(resizeFrame);
      resizeFrame=requestAnimationFrame(()=>{resizeFrame=null;syncViewport()});
    };
    syncViewport();
    desktopQuery.addEventListener("change",syncViewport);
    window.addEventListener("resize",queueViewportSync);
    return()=>{
      if(resizeFrame!==null)cancelAnimationFrame(resizeFrame);
      desktopQuery.removeEventListener("change",syncViewport);
      window.removeEventListener("resize",queueViewportSync);
    };
  },[applyPosition,clampToViewport]);

  useEffect(()=>()=>{if(frameRef.current!==null)cancelAnimationFrame(frameRef.current)},[]);

  const schedulePosition=(next:DragPosition)=>{
    pendingPositionRef.current=next;
    if(frameRef.current!==null)return;
    frameRef.current=requestAnimationFrame(()=>{
      frameRef.current=null;
      if(pendingPositionRef.current)applyPosition(pendingPositionRef.current);
      pendingPositionRef.current=null;
    });
  };

  const startDrag=(event:PointerEvent<HTMLElement>)=>{
    if(!dragEnabled||!isCampaignSummaryDragEnabled(document.documentElement.clientWidth)||isInteractiveDragTarget(event.target)||(event.pointerType==="mouse"&&event.button!==0))return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current={pointerId:event.pointerId,pointerX:event.clientX,pointerY:event.clientY,position:positionRef.current};
    setDragging(true);
    setAnnouncement("Campaign summary ready to move.");
  };

  const moveDrag=(event:PointerEvent<HTMLElement>)=>{
    const start=dragStartRef.current;
    if(!dragEnabled||!start||start.pointerId!==event.pointerId)return;
    event.preventDefault();
    schedulePosition(clampToViewport({x:start.position.x+event.clientX-start.pointerX,y:start.position.y+event.clientY-start.pointerY}));
  };

  const finishDrag=(event:PointerEvent<HTMLElement>)=>{
    const start=dragStartRef.current;
    if(!start||start.pointerId!==event.pointerId)return;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    dragStartRef.current=null;
    setDragging(false);
    setAnnouncement("Campaign summary position saved for this browser session.");
  };

  const resetPosition=()=>{
    if(frameRef.current!==null){cancelAnimationFrame(frameRef.current);frameRef.current=null;pendingPositionRef.current=null}
    applyPosition(DEFAULT_CAMPAIGN_SUMMARY_POSITION);
    sessionStorage.removeItem(CAMPAIGN_SUMMARY_STORAGE_KEY);
    setAnnouncement("Campaign summary position reset.");
  };

  const moveWithKeyboard=(event:KeyboardEvent<HTMLElement>)=>{
    if(!dragEnabled||!isCampaignSummaryDragEnabled(document.documentElement.clientWidth)||isInteractiveDragTarget(event.target))return;
    const direction:{[key:string]:DragPosition}={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}};
    const delta=direction[event.key];
    if(!delta)return;
    event.preventDefault();
    const distance=event.shiftKey?36:12;
    applyPosition(clampToViewport({x:positionRef.current.x+delta.x*distance,y:positionRef.current.y+delta.y*distance}));
    setAnnouncement("Campaign summary moved.");
  };

  const style={transform:dragEnabled?`translate3d(${position.x}px, ${position.y}px, 0)`:"translate3d(0, 0, 0)"} as CSSProperties;
  return <section ref={panelRef} className={`surface dashboard-card campaign-summary draggable-campaign-summary${dragging?" is-dragging":""}`} style={style}>
    <header className="panel-header summary-drag-handle" aria-label="Drag campaign summary" role="group" tabIndex={dragEnabled?0:-1} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag} onKeyDown={moveWithKeyboard}>
      <span className="panel-icon"><Icon name="palette"/></span>
      <div><p className="eyebrow">Live brief</p><h2>Campaign summary</h2></div>
      <div className="summary-header-actions"><span className="summary-drag-grip" aria-hidden="true"><i/><i/><i/><i/><i/><i/></span><StatusBadge tone={mode==="mock"?"good":"wait"}>{mode}</StatusBadge><Button type="button" variant="ghost" className="summary-reset-position" disabled={!dragEnabled||position.x===0&&position.y===0} onClick={resetPosition}><Icon name="refresh"/>Reset position</Button></div>
    </header>
    <p className="sr-only" aria-live="polite">{announcement}</p>
    <dl className="summary-list"><div><dt>Product</dt><dd>{productName||"Not named"}</dd></div><div><dt>Style</dt><dd>{styleName||"Not selected"}</dd></div><div><dt>Formats</dt><dd>{formatCount}</dd></div><div><dt>Asset</dt><dd>{assetReady?"Ready":"Required"}</dd></div></dl>
  </section>;
}
