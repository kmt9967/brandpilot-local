import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {
  CAMPAIGN_SUMMARY_STORAGE_KEY,
  clampCampaignSummaryPosition,
  DEFAULT_CAMPAIGN_SUMMARY_POSITION,
  INTERACTIVE_DRAG_SELECTOR,
  isCampaignSummaryDragEnabled,
  isInteractiveDragTarget,
  parseCampaignSummaryPosition,
} from "../lib/campaign-summary-drag.ts";

const component=readFileSync(new URL("../components/draggable-campaign-summary.tsx",import.meta.url),"utf8");
const studio=readFileSync(new URL("../app/studio/page.tsx",import.meta.url),"utf8");

test("campaign summary exposes a labelled header drag handle and grip",()=>{
  assert.match(component,/className="panel-header summary-drag-handle"/);
  assert.match(component,/aria-label="Drag campaign summary"/);
  assert.match(component,/className="summary-drag-grip"/);
  assert.match(component,/onPointerDown=\{startDrag\}/);
});

test("interactive descendants never initiate campaign summary dragging",()=>{
  assert.equal(INTERACTIVE_DRAG_SELECTOR,'button,input,textarea,select,a,[role="button"]');
  const interactive={closest:(selector:string)=>selector.includes("button")?{}:null};
  const passive={closest:()=>null};
  assert.equal(isInteractiveDragTarget(interactive),true);
  assert.equal(isInteractiveDragTarget(passive),false);
  assert.match(component,/isInteractiveDragTarget\(event\.target\)/);
});

test("reset position returns to the original rail and clears saved state",()=>{
  assert.deepEqual(DEFAULT_CAMPAIGN_SUMMARY_POSITION,{x:0,y:0});
  assert.match(component,/className="summary-reset-position"/);
  assert.match(component,/onClick=\{resetPosition\}/);
  assert.match(component,/sessionStorage\.removeItem\(CAMPAIGN_SUMMARY_STORAGE_KEY\)/);
});

test("a valid saved position is restored while invalid data is ignored",()=>{
  assert.deepEqual(parseCampaignSummaryPosition('{"x":84,"y":120}'),{x:84,y:120});
  assert.deepEqual(parseCampaignSummaryPosition('{"x":"outside","y":2}'),{x:0,y:0});
  assert.deepEqual(parseCampaignSummaryPosition("not-json"),{x:0,y:0});
  assert.equal(CAMPAIGN_SUMMARY_STORAGE_KEY,"brandpilotCampaignSummaryPosition");
  assert.match(component,/sessionStorage\.getItem\(CAMPAIGN_SUMMARY_STORAGE_KEY\)/);
  assert.match(component,/sessionStorage\.setItem\(CAMPAIGN_SUMMARY_STORAGE_KEY/);
});

test("dragged positions clamp inside viewport, below navigation, with escape space",()=>{
  const bounds={baseLeft:1000,baseTop:96,width:350,height:240,viewportWidth:1440,viewportHeight:900,minimumTop:88,edgeMargin:12};
  assert.deepEqual(clampCampaignSummaryPosition({x:1000,y:-1000},bounds),{x:78,y:-8});
  assert.deepEqual(clampCampaignSummaryPosition({x:-1000,y:1000},bounds),{x:-988,y:552});
});

test("dragging is disabled at tablet and mobile widths",()=>{
  assert.equal(isCampaignSummaryDragEnabled(1440),true);
  assert.equal(isCampaignSummaryDragEnabled(1280),true);
  assert.equal(isCampaignSummaryDragEnabled(1101),true);
  assert.equal(isCampaignSummaryDragEnabled(1100),false);
  assert.equal(isCampaignSummaryDragEnabled(1024),false);
  assert.equal(isCampaignSummaryDragEnabled(360),false);
});

test("campaign summary still receives live Studio values",()=>{
  assert.match(studio,/productName=\{form\.product_name\}/);
  assert.match(studio,/styleName=\{form\.creative_styles\[0\]\|\|""\}/);
  assert.match(studio,/formatCount=\{form\.output_formats\.length\}/);
  assert.match(studio,/assetReady=\{!!file\}/);
});
