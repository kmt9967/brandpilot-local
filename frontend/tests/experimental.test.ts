import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {
  canSubmitExperimental,
  clearRuntimeConnection,
  isTerminalJobStatus,
  loadRuntimeConnection,
  resultLabel,
  saveRuntimeConnection,
} from "../lib/experimental.ts";

class MemorySessionStorage{
  values=new Map<string,string>();
  getItem(key:string){return this.values.get(key)??null}
  setItem(key:string,value:string){this.values.set(key,value)}
  removeItem(key:string){this.values.delete(key)}
}

test("mock label remains distinct and default UI mode is mock",()=>{
  assert.equal(resultLabel(undefined),"Mock output");
  assert.equal(resultLabel("rocm"),"Verified Radeon experimental output");
  const studio=readFileSync(new URL("../app/studio/page.tsx",import.meta.url),"utf8");
  assert.match(studio,/useState<"mock"\|"rocm">\("mock"\)/);
});

test("runtime connection uses sessionStorage and clears on disconnect",()=>{
  const storage=new MemorySessionStorage();
  Object.assign(globalThis,{window:{},sessionStorage:storage});
  saveRuntimeConnection({baseUrl:"https://example.test",token:"secret"});
  assert.deepEqual(loadRuntimeConnection(),{baseUrl:"https://example.test",token:"secret"});
  clearRuntimeConnection();
  assert.equal(loadRuntimeConnection(),null);
  const source=readFileSync(new URL("../lib/experimental.ts",import.meta.url),"utf8");
  assert.doesNotMatch(source,/localStorage|document\.cookie/);
});

test("access code is masked and cleared after connection",()=>{
  const source=readFileSync(new URL("../components/ui.tsx",import.meta.url),"utf8");
  assert.match(source,/id="radeon-code" type="password"/);
  assert.match(source,/setCode\(""\)/);
});

test("failed connection clears stale state",()=>{
  const source=readFileSync(new URL("../components/ui.tsx",import.meta.url),"utf8");
  assert.match(source,/catch\(\(\)=>\{clearRuntimeConnection\(\);setStatus\(null\)/);
});

test("job polling terminates on completed and failed states",()=>{
  assert.equal(isTerminalJobStatus("completed"),true);
  assert.equal(isTerminalJobStatus("failed"),true);
  assert.equal(isTerminalJobStatus("generating"),false);
});

test("experimental submission requires connection and blocks duplicates",()=>{
  assert.equal(canSubmitExperimental(false,false),false);
  assert.equal(canSubmitExperimental(true,true),false);
  assert.equal(canSubmitExperimental(true,false),true);
});
