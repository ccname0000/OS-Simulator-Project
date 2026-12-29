"use strict";
// Dependency-free tests on the actual browser application functions.
// Usage: node tests/test-simulators.js
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const src = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const elements = new Map();
const doc = {
  querySelector(selector) {
    if (!elements.has(selector)) elements.set(selector,{innerHTML:"",textContent:"",scrollTop:0,scrollHeight:0});
    return elements.get(selector);
  }
};
const ctx=vm.createContext({console,document:doc,clearInterval(){},setInterval(){return 0;}});
vm.runInContext(src.split('document.addEventListener("click"')[0],ctx);
function run(code){return JSON.parse(JSON.stringify(vm.runInContext(code,ctx))); }
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`expected ${b}, actual ${a}`);
const ps1=[{id:1,a:0,b:5},{id:2,a:1,b:3},{id:3,a:2,b:2}];
const ps2=[{id:1,a:2,b:4},{id:2,a:2,b:1},{id:3,a:4,b:2}];
for (const [label,ps,expect,util] of [
  ["CPU-1",ps1,{FCFS:[0,4,6],SJF:[0,6,3],RR:[5,5,2]},100],
  ["CPU-2",ps2,{FCFS:[0,4,3],SJF:[1,0,3],RR:[3,2,1]},700/9]
]){
  for (const alg of ["FCFS","SJF","RR"]){
    const result=run(`schedule(${JSON.stringify(ps)},"${alg}",2)`);
    const waiting=result.rows.map(p=>p.wait);
    assert.deepEqual(waiting,expect[alg]);approx(result.avg,expect[alg].reduce((s,x)=>s+x,0)/ps.length);approx(result.util,util);
    assert.equal(result.segments.reduce((s,z)=>s+z.end-z.start,0),result.t);
    assert.equal(result.turn,result.rows.reduce((s,p)=>s+p.turn,0)/ps.length);
    console.log(`PASS ${label} ${alg}: waits=[${waiting}], avg=${result.avg.toFixed(2)}, turnaround=${result.turn.toFixed(2)}, utilization=${result.util.toFixed(2)}%, timeline=${result.segments.map(z=>(z.id==="Idle"?"Idle":"P"+z.id)+":"+z.start+"-"+z.end).join(" ")}`);
  }
}
const noLock=run('resetSync(false);[0,1,0,1,0,1].forEach(syncStep);({counter:sync.counter,pc:sync.pc,registers:sync.reg,log:sync.log})');
assert.equal(noLock.counter,1);assert.deepEqual(noLock.pc,[3,3]);
console.log("PASS SYNC-1 No Lock: final counter="+noLock.counter+", registers="+noLock.registers+", trace="+noLock.log.map(z=>z.counter).join(","));
const locked=run('resetSync(true);syncStep(0);let blocked=syncStep(1);[0,0,1,1,1].forEach(syncStep);({blocked,counter:sync.counter,owner:sync.owner,pc:sync.pc,registers:sync.reg,log:sync.log})');
assert.equal(locked.blocked,false);assert.equal(locked.counter,2);assert.equal(locked.owner,null);assert.deepEqual(locked.pc,[3,3]);
console.log("PASS SYNC-2 Mutex: blocked attempt="+!locked.blocked+", final counter="+locked.counter+", registers="+locked.registers+", trace="+locked.log.map(z=>z.counter).join(","));
const sequential=run('resetSync(false);[0,0,0,1,1,1].forEach(syncStep);({counter:sync.counter,pc:sync.pc})');
assert.equal(sequential.counter,2);
console.log("PASS SYNC-3 No Lock but sequential: final counter="+sequential.counter);
for(const [label,seq,n,expected] of [
  ["PAGE-1",[1,2,3,1,4,1],3,{FIFO:5,LRU:4}],
  ["PAGE-2A",[1,2,3,4,1,2,5,1,2,3,4,5],3,{FIFO:9,LRU:10}],
  ["PAGE-2B",[1,2,3,4,1,2,5,1,2,3,4,5],4,{FIFO:10,LRU:8}]
]){
  for(const alg of ["FIFO","LRU"]){
    const result=run(`replacePages(${JSON.stringify(seq)},${n},"${alg}")`);
    assert.equal(result.faults,expected[alg]);assert.equal(result.hits,seq.length-expected[alg]);
    console.log(`PASS ${label} ${alg} frames=${n}: faults=${result.faults}, hits=${result.hits}, trace=${result.rows.map(r=>r.hit?"H":"F").join("")}`);
  }
}
// Additional verification of the assistant's actual rules using default values.
run('resetSync(false); cpu={algorithm:"FCFS",q:2,ps:[{id:1,a:0,b:5},{id:2,a:1,b:3},{id:3,a:2,b:2}],next:4}; 0');
const cpua=run('answer("比較目前 CPU 排程結果")');
assert.match(cpua,/FCFS：平均等待 3\.33/);assert.match(cpua,/SJF：平均等待 3\.00/);assert.match(cpua,/RR：平均等待 4\.00/);
console.log("PASS AGENT-1 reads CPU state and reports all three real results");
const control=run('answer("切換 CPU 到 RR，Quantum 3");({algorithm:cpu.algorithm,q:cpu.q})');
assert.deepEqual(control,{algorithm:"RR",q:3});
console.log("PASS AGENT-2 changes CPU algorithm and quantum");
const la=run('answer("重現 Lost Update");({counter:sync.counter,pc:sync.pc})');
assert.equal(la.counter,1);assert.deepEqual(la.pc,[3,3]);
console.log("PASS AGENT-3 invokes synchronization simulation");
const bel=run('answer("尋找 Belady 反例並解釋")');
assert.match(bel,/9 次 Page Fault/);assert.match(bel,/10 次 Page Fault/);
const lc=run('answer("載入 Belady 案例");({frames:page.frames,algorithm:page.algorithm,faults:replacePages(refs(),page.frames,page.algorithm).faults})');
assert.deepEqual(lc,{frames:3,algorithm:"FIFO",faults:9});
console.log("PASS AGENT-4 calculates Belady example and can load it");
console.log("ALL PASS");
