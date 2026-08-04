export type DragPosition={x:number;y:number};

export type DragBounds={
  baseLeft:number;
  baseTop:number;
  width:number;
  height:number;
  viewportWidth:number;
  viewportHeight:number;
  minimumTop:number;
  edgeMargin:number;
};

export const CAMPAIGN_SUMMARY_STORAGE_KEY="brandpilotCampaignSummaryPosition";
export const CAMPAIGN_SUMMARY_DRAG_MIN_WIDTH=1101;
export const CAMPAIGN_SUMMARY_EDGE_MARGIN=12;
export const DEFAULT_CAMPAIGN_SUMMARY_POSITION:DragPosition={x:0,y:0};
export const INTERACTIVE_DRAG_SELECTOR='button,input,textarea,select,a,[role="button"]';

const clamp=(value:number,minimum:number,maximum:number)=>Math.min(Math.max(value,minimum),Math.max(minimum,maximum));

export function clampCampaignSummaryPosition(position:DragPosition,bounds:DragBounds):DragPosition{
  const minimumX=bounds.edgeMargin-bounds.baseLeft;
  const maximumX=bounds.viewportWidth-bounds.edgeMargin-bounds.baseLeft-bounds.width;
  const minimumY=bounds.minimumTop-bounds.baseTop;
  const maximumY=bounds.viewportHeight-bounds.edgeMargin-bounds.baseTop-bounds.height;
  return {x:clamp(position.x,minimumX,maximumX),y:clamp(position.y,minimumY,maximumY)};
}

export function parseCampaignSummaryPosition(value:string|null):DragPosition{
  if(!value)return DEFAULT_CAMPAIGN_SUMMARY_POSITION;
  try{
    const parsed=JSON.parse(value) as Partial<DragPosition>;
    if(Number.isFinite(parsed.x)&&Number.isFinite(parsed.y))return {x:Number(parsed.x),y:Number(parsed.y)};
  }catch{}
  return DEFAULT_CAMPAIGN_SUMMARY_POSITION;
}

export function isCampaignSummaryDragEnabled(viewportWidth:number):boolean{
  return viewportWidth>=CAMPAIGN_SUMMARY_DRAG_MIN_WIDTH;
}

export function isInteractiveDragTarget(target:unknown):boolean{
  if(!target||typeof target!=="object"||!("closest" in target))return false;
  const closest=(target as {closest?:(selector:string)=>unknown}).closest;
  return typeof closest==="function"&&Boolean(closest.call(target,INTERACTIVE_DRAG_SELECTOR));
}
