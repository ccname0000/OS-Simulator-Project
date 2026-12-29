"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const colors=["#75a9ff","#53e3be","#f5c176","#c89df7","#ff8f9d","#80d4ed","#b4dd85","#a6aebd"];
const names={cpu:"CPU Scheduling",sync:"Process Synchronization",page:"Page Replacement",ai:"AI Agent"};
const fmt=x=>Number(x).toFixed(2);
const esc=x=>String(x).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const clamp=(x,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(x)||0)));
let cpu={algorithm:"FCFS",q:2,ps:[{id:1,a:0,b:5},{id:2,a:1,b:3},{id:3,a:2,b:2}],next:4};
let page={algorithm:"FIFO",str:"1, 2, 3, 1, 4, 2, 1, 5",frames:3,visible:Infinity};
let sync={mutex:false,counter:0,pc:[0,0],reg:[null,null],owner:null,log:[]};
let tab="cpu", last="cpu", mode="Ask", msgs=[{who:"agent",text:"你好！我是 OS Lab 實驗助理。可以查詢三個模擬器目前的實驗資料、比較演算法、找出 Lost Update，或生成反例。\n先選一個範例問題，或直接輸入你的問題。"}], timer=null;
function schedule(ps,alg,q){
 let incoming=ps.map((p,i)=>({...p,i,r:p.b})).sort((a,b)=>a.a-b.a||a.i-b.i),i=0,t=0,queue=[],segments=[],done={};
 while(Object.keys(done).length<ps.length){
  while(i<incoming.length&&incoming[i].a<=t)queue.push(incoming[i++]);
  if(!queue.length){let nt=incoming[i].a;segments.push({id:"Idle",start:t,end:nt});t=nt;continue}
  if(alg==="SJF")queue.sort((a,b)=>a.b-b.b||a.a-b.a||a.i-b.i);
  let p=queue.shift(),dur=alg==="RR"?Math.min(q,p.r):p.r;
  segments.push({id:p.id,start:t,end:t+dur});t+=dur;p.r-=dur;
  while(i<incoming.length&&incoming[i].a<=t)queue.push(incoming[i++]);
  if(p.r===0)done[p.id]=t;else queue.push(p);
 }
 let rows=ps.map(p=>({...p,end:done[p.id],turn:done[p.id]-p.a,wait:done[p.id]-p.a-p.b}));
 return {segments,rows,t,avg:rows.reduce((s,p)=>s+p.wait,0)/ps.length,turn:rows.reduce((s,p)=>s+p.turn,0)/ps.length,util:100*ps.reduce((s,p)=>s+p.b,0)/t};
}
function replacePages(refs,frames,alg){
 let slots=[],queue=[],last={},rows=[];
 refs.forEach((v,i)=>{
  let hit=slots.includes(v),out=null;
  if(!hit){if(slots.length<frames)slots.push(v);else {out=alg==="FIFO"?queue.shift():slots.reduce((a,b)=>last[a]<last[b]?a:b);slots[slots.indexOf(out)]=v}if(alg==="FIFO")queue.push(v)}
  last[v]=i;rows.push({v,hit,out,slots:[...slots]});
 });
 return {rows,hits:rows.filter(r=>r.hit).length,faults:rows.filter(r=>!r.hit).length};
}
const refs=()=>page.str.split(/[\s,，]+/).filter(x=>/^\d{1,6}$/.test(x)).slice(0,40).map(Number);
const metrics=arr=>'<div class="metrics">'+arr.map(([n,v,em])=>'<div class="metric '+(em?'em':'')+'"><label>'+n+'</label><strong>'+v+'</strong></div>').join("")+'</div>';
const heading=(label,title,sub,pill)=>'<div class="heading"><div><div class="eyebrow">'+label+'</div><h1>'+title+'</h1><p class="subtitle">'+sub+'</p></div><span class="pill">'+pill+'</span></div>';
const seg=(opts,sel,kind)=>'<div class="seg">'+opts.map(a=>'<button class="'+(a[0]===sel?'on':'')+'" data-'+kind+'="'+a[0]+'">'+a[1]+'</button>').join("")+'</div>';
const bar=(name,val,max,good)=>'<div class="barrow"><b>'+name+'</b><div class="track"><div class="fill" style="width:'+Math.max(0,100*val/(max||1))+'%;background:'+(good?'var(--mint)':'var(--blue)')+'"></div></div><span>'+fmt(val)+'</span></div>';
function drawCPU(){
 let r=schedule(cpu.ps,cpu.algorithm,cpu.q),comp=["FCFS","SJF","RR"].map(a=>[a,schedule(cpu.ps,a,cpu.q).avg]),best=Math.min(...comp.map(x=>x[1])),max=Math.max(...comp.map(x=>x[1]));
 $("#cpu").innerHTML=heading("CPU SCHEDULING","CPU 排程實驗室","調整程序與排程策略，探索 CPU 如何分配執行時間。","FCFS · SJF · RR")+
 '<div class="layout"><div class="stack"><div class="panel"><div class="panel-head"><h2>程序設定</h2><button class="ghost" id="addP" '+(cpu.ps.length>=8?'disabled':'')+'>＋ Process</button></div><div class="table-scroll"><table><thead><tr><th>Process</th><th>Arrival</th><th>Burst</th><th></th></tr></thead><tbody>'+cpu.ps.map((p,i)=>'<tr><td><span class="p-dot" style="background:'+colors[i]+'"></span>P'+p.id+'</td><td><input aria-label="P'+p.id+' arrival" type="number" data-p="'+p.id+'" data-field="a" min="0" max="50" value="'+p.a+'"></td><td><input aria-label="P'+p.id+' burst" type="number" data-p="'+p.id+'" data-field="b" min="1" max="30" value="'+p.b+'"></td><td><button title="移除 P'+p.id+'" class="remove" data-remove="'+p.id+'" '+(cpu.ps.length===1?'disabled':'')+'>×</button></td></tr>').join("")+'</tbody></table></div><label class="label">Scheduling Algorithm</label>'+seg([["FCFS","FCFS"],["SJF","SJF"],["RR","RR"]],cpu.algorithm,"cpualg")+
 (cpu.algorithm==="RR"?'<label class="label">Time Quantum</label><input type="number" id="quantum" min="1" max="30" value="'+cpu.q+'">':'')+'<div class="buttonrow"><button class="ghost" id="cpuReset">重設</button><button class="primary" id="cpuRun">▶ 執行模擬</button></div></div>'+
 '<div class="panel insight"><h2>✦ Agent Insight</h2><p>目前 '+cpu.algorithm+' 平均等待時間為 '+fmt(r.avg)+'。'+(r.avg>best?'同組輸入有更低等待時間的策略。':'目前策略達到這組輸入的最低平均等待時間。')+'</p><button class="ghost" data-ask="比較目前 CPU 排程結果">分析這組實驗</button></div></div>'+
 '<div class="stack"><div class="panel"><div class="panel-head"><h2>Execution timeline</h2><span class="tag good">'+cpu.algorithm+'</span></div>'+metrics([["Avg. Waiting Time",fmt(r.avg),true],["Avg. Turnaround",fmt(r.turn)],["CPU Utilization",fmt(r.util)+"%"]])+'<div class="chart-wrap"><div class="chartshell"><div class="gantt" style="min-width:'+Math.max(290,r.segments.length*34)+'px">'+r.segments.map(s=>'<div class="gantt-seg" title="'+(s.id==="Idle"?"Idle":"P"+s.id)+' : '+s.start+'–'+s.end+'" style="flex:'+(s.end-s.start)+';background:'+(s.id==="Idle"?"#66758c":colors[cpu.ps.findIndex(p=>p.id===s.id)])+'">'+(s.id==="Idle"?"Idle":"P"+s.id)+'<span class="time-label">'+s.start+'</span></div>').join("")+'</div><div class="gantt-end">'+r.t+'</div></div></div><div class="table-scroll"><table><thead><tr><th>Process</th><th>Completion</th><th>Turnaround</th><th>Waiting</th></tr></thead><tbody>'+r.rows.map(p=>'<tr><td>P'+p.id+'</td><td>'+p.end+'</td><td>'+p.turn+'</td><td>'+p.wait+'</td></tr>').join("")+'</tbody></table></div></div><div class="panel"><h2>Algorithm comparison <span class="small">· Avg. Waiting</span></h2><div class="bars">'+comp.map(([a,v])=>bar(a,v,max,v===best)).join("")+'</div><p class="small">使用相同輸入；RR Quantum = '+cpu.q+'，數值越低代表平均等待時間越短。</p></div></div></div>';
}
function resetSync(mutex=sync.mutex){clearInterval(timer);timer=null;sync={mutex,counter:0,pc:[0,0],reg:[null,null],owner:null,log:[]}}
function syncStep(i){
 if(sync.pc[i]>=3||(sync.mutex&&sync.owner!==null&&sync.owner!==i))return false;
 let op=["LOAD","ADD","STORE"][sync.pc[i]];
 if(op==="LOAD"){sync.reg[i]=sync.counter;if(sync.mutex)sync.owner=i}
 else if(op==="ADD")sync.reg[i]++;
 else {sync.counter=sync.reg[i];sync.owner=null}
 sync.pc[i]++;sync.log.push({i,op,val:sync.reg[i],counter:sync.counter});return true;
}
function exampleSync(mutex){resetSync(mutex);let seq=mutex?[0,0,0,1,1,1]:[0,1,0,1,0,1];seq.forEach(syncStep);drawSync()}
function drawSync(){
 let finished=sync.pc.every(p=>p===3);
 $("#sync").innerHTML=heading("PROCESS SYNCHRONIZATION","程序同步實驗室","控制兩個 Thread 的執行順序，觀察 Race Condition 與 Mutex。","LOAD · ADD · STORE")+
 '<div class="layout"><div class="stack"><div class="panel"><h2>Synchronization controls</h2>'+seg([["false","No Lock"],["true","Mutex"]],String(sync.mutex),"mutex")+'<div class="label">預設實驗</div><button class="prompt" id="lostExample">重現 Lost Update（無鎖）</button><button class="prompt" id="mutexExample">正確更新（Mutex）</button><div class="buttonrow"><button class="ghost" id="syncReset">重設</button><button class="primary" id="syncAuto" '+(finished?'disabled':'')+'>▶ 自動完成</button></div><div class="notice">切換同步模式會重設實驗，使用下方 Thread 控制鈕單步執行。</div></div><div class="panel insight"><h2>✦ Race Condition Detective</h2><p>'+(finished?(sync.counter===2?'兩次更新已正確完成。':'兩個 Thread 的更新互相覆蓋，結果為 1。'):'觀察兩個 Thread 讀取與寫回共享值的順序。')+'</p><button class="ghost" data-ask="分析目前程序同步執行紀錄">分析執行紀錄</button></div></div>'+
 '<div class="stack"><div class="panel"><div class="center small">SHARED COUNTER</div><div class="counter">'+sync.counter+'</div><div class="center"><span class="tag '+(finished&&sync.counter!==2?'warn':'good')+'">'+(finished?(sync.counter===2?'Correct result':'Lost Update'):sync.mutex?(sync.owner===null?'Mutex unlocked':'Mutex held by T'+(sync.owner+1)):'無鎖模式')+'</span></div><div class="threads" style="margin-top:22px">'+[0,1].map(i=>{let wait=sync.mutex&&sync.owner!==null&&sync.owner!==i;return '<div class="thread"><h3>Thread '+(i+1)+'</h3><div class="small">Register = '+(sync.reg[i]??"—")+'</div>'+["LOAD","ADD","STORE"].map((op,j)=>'<div class="step '+(sync.pc[i]>j?'done':sync.pc[i]===j?'next':'')+'">'+(sync.pc[i]>j?'✓':sync.pc[i]===j?'▶':'○')+' '+op+'</div>').join("")+'<button class="primary wide" data-step="'+i+'" '+(wait||sync.pc[i]===3?'disabled':'')+'>'+(sync.pc[i]===3?'已完成':wait?'等待 Mutex':'執行 '+["LOAD","ADD","STORE"][sync.pc[i]])+'</button></div>'}).join("")+'</div></div><div class="panel"><h2>Execution trace</h2><div class="log">'+(sync.log.length?sync.log.map((l,i)=>'<div class="logline"><span class="small">'+String(i+1).padStart(2,"0")+'</span> &nbsp; T'+(l.i+1)+' '+l.op+' &nbsp; Reg='+l.val+' · Counter='+l.counter+'</div>').join(""):'<div class="empty">執行 Thread 以開始記錄。</div>')+'</div></div></div></div>';
}
function drawPage(){
 let vals=refs(),full=replacePages(vals,page.frames,page.algorithm),shown=full.rows.slice(0,page.visible),hit=shown.filter(r=>r.hit).length,fault=shown.length-hit;
 let f=replacePages(vals,page.frames,"FIFO").faults,l=replacePages(vals,page.frames,"LRU").faults;
 $("#page").innerHTML=heading("PAGE REPLACEMENT","頁面置換實驗室","調整記憶體頁框與存取序列，觀察置換策略和缺頁次數。","FIFO · LRU")+
 '<div class="layout"><div class="stack"><div class="panel"><h2>Memory configuration</h2><label class="label" for="refs">Reference String</label><input id="refs" value="'+esc(page.str)+'" placeholder="1, 2, 3, 4"><div class="small">以逗號或空白分隔，最多 40 筆非負整數。</div><label class="label" for="frames">Frame 數量</label><input id="frames" type="number" min="1" max="8" value="'+page.frames+'"><label class="label">Replacement policy</label>'+seg([["FIFO","FIFO"],["LRU","LRU"]],page.algorithm,"pagealg")+'<div class="buttonrow"><button class="ghost" id="pageReset">重設</button><button class="primary" id="pageRun">▶ 執行全部</button></div><div class="buttonrow"><button class="ghost" id="pageStart">從頭播放</button><button class="ghost" id="pageNext" '+(shown.length>=vals.length?'disabled':'')+'>下一步</button></div><button class="prompt" id="belady">載入 Belady 異常案例</button></div><div class="panel insight"><h2>✦ Counterexample Finder</h2><p>找出 FIFO 與 LRU 結果不同的輸入，或比較增加 Frame 是否必然降低 Page Fault。</p><button class="ghost" data-ask="尋找 Belady 反例並解釋">尋找反例</button></div></div>'+
 '<div class="stack"><div class="panel"><div class="panel-head"><h2>Frame timeline</h2><span class="tag">'+page.algorithm+'</span></div>'+metrics([["Page Hit",hit],["Page Fault",fault,true],["Hit Rate",shown.length?fmt(hit*100/shown.length)+"%":"—"]])+'<div class="table-scroll"><table class="fault-table"><thead><tr><th>Page</th>'+shown.map(r=>'<th>'+r.v+'</th>').join("")+'</tr></thead><tbody>'+Array.from({length:page.frames},(_,i)=>'<tr><td>F'+(i+1)+'</td>'+shown.map(r=>'<td class="'+(r.slots[i]===r.v?(r.hit?'hit':'fault'):'')+'">'+(r.slots[i]??"–")+'</td>').join("")+'</tr>').join("")+'<tr><td>Result</td>'+shown.map(r=>'<td class="'+(r.hit?'hit':'fault')+'">'+(r.hit?'H':'F')+'</td>').join("")+'</tr></tbody></table></div><p class="small">'+shown.length+' / '+vals.length+' 次存取 · H = Hit，F = Fault</p>'+(shown.length?'<p class="small">最後一步：'+(shown.at(-1).hit?'Page 已在記憶體':'Page Fault'+(shown.at(-1).out!==null?'，置換 '+shown.at(-1).out:'，使用空頁框'))+'</p>':'')+'</div><div class="panel"><h2>Policy comparison <span class="small">· 完整序列</span></h2><div class="bars">'+bar("FIFO",f,Math.max(f,l),f<=l)+bar("LRU",l,Math.max(f,l),l<=f)+'</div><p class="small">Page Fault 次數越少越好。</p></div></div></div>';
}
function contextSnapshot(){
 let r=schedule(cpu.ps,cpu.algorithm,cpu.q),p=replacePages(refs(),page.frames,page.algorithm);
 return [['CPU Scheduling',cpu.algorithm+' · '+cpu.ps.length+' processes · Avg. '+fmt(r.avg)],['Process Synchronization',(sync.mutex?'Mutex':'No Lock')+' · Counter '+sync.counter+' · '+sync.log.length+' steps'],['Page Replacement',page.algorithm+' · '+page.frames+' frames · '+p.faults+' faults（完整序列）']];
}
const prompts={
 Ask:["FCFS、SJF、RR 有什麼差異？","為什麼會發生 Lost Update？","FIFO 和 LRU 有什麼不同？"],
 Analyze:["比較目前 CPU 排程結果","分析目前程序同步執行紀錄","比較目前 FIFO 和 LRU 的 Page Fault"],
 Experiment:["比較 RR 的 Time Quantum 1、2、4、8","尋找 Belady 反例並解釋","找出 FIFO 和 LRU 不同的案例"],
 Control:["切換 CPU 到 RR，Quantum 2","重現 Lost Update","載入 Belady 案例"]
};
function drawAI(){
 $("#ai").innerHTML=heading("OS AI AGENT","智慧實驗助理","查詢目前模擬狀態、分析結果，或直接控制實驗。","本機規則式 Demo")+
 '<div class="chat-grid"><div class="panel chat"><div class="panel-head"><h2>✦ OS Assistant</h2><button class="ghost" id="clearChat">清除對話</button></div>'+seg(Object.keys(prompts).map(m=>[m,m]),mode,"mode")+'<div class="messages" id="messages">'+msgs.map(m=>'<div class="msg '+m.who+'"><div class="msg-name">'+(m.who==="agent"?"OS Assistant":"You")+'</div>'+esc(m.text)+'</div>').join("")+'</div><form class="compose" id="chatForm"><input aria-label="問題" id="chatInput" placeholder="詢問 OS 問題或輸入實驗指令…" autocomplete="off" required><button class="primary" type="submit">送出</button></form><div class="small" style="margin-top:9px">Demo 使用本地規則與模擬器函式，未串接大型語言模型。</div></div>'+
 '<div class="stack"><div class="panel"><h2>Live context</h2>'+contextSnapshot().map(([n,v])=>'<div class="context"><b>'+n+'</b><span>'+v+'</span></div>').join("")+'</div><div class="panel"><h2>Suggested prompts</h2>'+prompts[mode].map(x=>'<button class="prompt" data-ask="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div><div class="panel"><h2>實驗工具</h2><div class="buttonrow"><button class="ghost" data-nav="cpu">CPU</button><button class="ghost" data-nav="sync">Sync</button><button class="ghost" data-nav="page">Page</button></div><p class="small">回到模擬器查看更新後的資料。</p></div></div></div>';
 if($("#messages"))$("#messages").scrollTop=$("#messages").scrollHeight;
}
function openTab(t){
 if(t!=="ai")last=t;tab=t;$$(".screen").forEach(s=>s.classList.toggle("hidden",s.id!==t));$$("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));$("#crumb").textContent=names[t];if(t==="ai")drawAI();scrollTo({top:0,behavior:"instant"});
}
function answer(input){
 let x=input.toLowerCase(),has=(...words)=>words.some(w=>x.includes(w)),r=schedule(cpu.ps,cpu.algorithm,cpu.q),rs=refs();
 let isCPU=has("cpu","fcfs","sjf","rr","quantum","waiting","排程","等待時間","時間片"),isSync=has("mutex","thread","lost update","race","同步","競爭","鎖","counter"),isPage=has("fifo","lru","page","frame","頁面","頁框","缺頁","belady","記憶體");
 if(has("重現 lost update","重現lost update")||(mode==="Control"&&has("lost update"))){exampleSync(false);return "已執行無鎖案例：T1 LOAD → T2 LOAD → T1 ADD → T2 ADD → T1 STORE → T2 STORE。\n共享 counter = "+sync.counter+"，原本預期 2，發生 Lost Update。請切換到 Process Synchronization 查看完整紀錄。"}
 if(has("載入 belady","載入belady")){page.str="1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5";page.frames=3;page.algorithm="FIFO";page.visible=Infinity;drawPage();return "已載入 Belady 異常案例（FIFO, 3 Frames）。3 Frames 產生 9 次 Page Fault；改成 4 Frames 則為 10 次。請到 Page Replacement 修改 Frame 數量驗證。"}
 if(has("切換","設定","set ","switch ")&&isCPU){
  cpu.algorithm=has("fcfs")?"FCFS":has("sjf")?"SJF":has("rr")?"RR":cpu.algorithm;
  let match=x.match(/(?:quantum|時間片)\s*(?:為|成|=|:|：)?\s*(\d+)/);if(match)cpu.q=clamp(match[1],1,30);
  drawCPU();r=schedule(cpu.ps,cpu.algorithm,cpu.q);return "已更新 CPU Scheduling： "+cpu.algorithm+"，Time Quantum = "+cpu.q+"。平均 Waiting Time = "+fmt(r.avg)+"，平均 Turnaround = "+fmt(r.turn)+"。請切回 CPU 分頁檢視。";
 }
 if(has("belady","異常")||isPage&&has("反例")){
  let seq=[1,2,3,4,1,2,5,1,2,3,4,5],f3=replacePages(seq,3,"FIFO").faults,f4=replacePages(seq,4,"FIFO").faults;
  return "反例工具找到 Belady's Anomaly：\nReference String: "+seq.join(", ")+"\nFIFO / 3 Frames → "+f3+" 次 Page Fault\nFIFO / 4 Frames → "+f4+" 次 Page Fault\n增加頁框反而增加缺頁。FIFO 按載入先後置換，不考慮最近存取。輸入「載入 Belady 案例」可帶入模擬器。";
 }
 if(has("quantum","時間片")&&has("比較","實驗","影響")){
  return "固定目前的 Process 參數，只改變 RR Time Quantum：\n"+[1,2,4,8].map(q=>"Quantum "+q+" → Avg. Waiting "+fmt(schedule(cpu.ps,"RR",q).avg)).join("\n")+"\n時間片越小不一定平均等待越少。過小在真實 OS 中還可能增加 context switch 成本；本模擬不計切換開銷。";
 }
 if(isPage&&has("不同","找出","案例")&&!has("差異","差別","目前")){
  let arr=[1,2,3,1,4,1],f=replacePages(arr,3,"FIFO").faults,l=replacePages(arr,3,"LRU").faults;
  return "測試序列 "+arr.join(", ")+"，Frame = 3。\nFIFO："+f+" faults，LRU："+l+" faults。\n第 4 次存取 1 屬於 Hit；FIFO 不更新載入順序，LRU 則保留最近使用的 1，因此之後可能少一次缺頁。";
 }
 if(isSync&&(has("目前","分析","紀錄","結果","counter")||mode==="Analyze")){
  let trace=sync.log.map((l,i)=>(i+1)+". T"+(l.i+1)+" "+l.op+" → counter = "+l.counter).join("\n");
  return "讀取程序同步目前狀態：\n模式："+(sync.mutex?"Mutex":"No Lock")+"；Counter = "+sync.counter+"。\n"+(trace||"尚未執行任何步驟。")+"\n"+(sync.pc.every(p=>p===3)?sync.counter===2?"兩次更新都已完成，結果正確。":"偵測到 Lost Update：兩次更新完成，結果卻只有 1。兩個 Thread 讀取相同的 counter，後一次 STORE 覆寫前一次。":"尚未完成，請繼續逐步執行並觀察兩個 Thread 的 Register。");
 }
 if(isCPU&&(has("目前","比較","分析","結果","等待時間")||mode==="Analyze")){
  let a=["FCFS","SJF","RR"].map(alg=>[alg,schedule(cpu.ps,alg,cpu.q)]),min=Math.min(...a.map(x=>x[1].avg));
  let proc=x.match(/p\s*(\d+)/);
  if(proc){let p=r.rows.find(z=>z.id===Number(proc[1]));if(p)return "目前 "+cpu.algorithm+"：P"+p.id+" Arrival="+p.a+"，Burst="+p.b+"，Completion="+p.end+"。\nWaiting = Completion − Arrival − Burst = "+p.end+" − "+p.a+" − "+p.b+" = "+p.wait+"。"}
  return "已讀取 CPU 實驗資料："+cpu.ps.map(p=>"P"+p.id+" (A="+p.a+", B="+p.b+")").join("，")+"。\n"+a.map(([k,z])=>k+"：平均等待 "+fmt(z.avg)+"；平均周轉 "+fmt(z.turn)).join("\n")+"\n此組輸入下最低平均等待："+a.filter(z=>z[1].avg===min).map(z=>z[0]).join("、")+"。RR Quantum = "+cpu.q+"；此比較不含切換成本。";
 }
 if(isPage&&(has("目前","比較","分析","結果","增加","假如")||mode==="Analyze")){
  let f=replacePages(rs,page.frames,"FIFO"),l=replacePages(rs,page.frames,"LRU"),match=x.match(/(?:增加到|改成|改為|frame\s*=?\s*)(\d+)/);
  if(match){let n=clamp(match[1],1,8),p=replacePages(rs,n,page.algorithm);return "使用目前的 Reference String 與 "+page.algorithm+"，Frame 從 "+page.frames+" 改成 "+n+" 時，Page Fault 從 "+replacePages(rs,page.frames,page.algorithm).faults+" 變成 "+p.faults+"。這次只是比較，未修改參數。"}
  return "讀取目前頁面存取： "+rs.join(", ")+"；Frame = "+page.frames+"。\nFIFO：Hit "+f.hits+" / Fault "+f.faults+"\nLRU：Hit "+l.hits+" / Fault "+l.faults+"\n"+(f.faults===l.faults?"兩者缺頁數相同。":(f.faults<l.faults?"FIFO":"LRU")+" 在這組序列下缺頁較少。")+" 結果取決於存取模式與頁框數。";
 }
 if(isSync)return "Race Condition 是多個 Thread 交錯操作共享變數，結果取決於執行順序。\nLOAD → ADD → STORE 並非原子操作：兩個 Thread 都讀取 0，就可能先後寫回 1。Mutex 使一個 Thread 在完成整個臨界區後才允許另一個進入。可以使用程序同步分頁逐步重現。";
 if(isPage)return "FIFO：置換最早載入的 Page，Hit 不改變順序。\nLRU：置換最久沒有被使用的 Page，每次存取都更新最近使用順序。\nPage Hit 代表 Page 已存在頁框；Page Fault 表示必須載入該 Page，必要時置換其他頁面。";
 if(isCPU)return "FCFS：依 Arrival Time 順序執行，非搶先式。\nSJF：每次 CPU 可用時，從已抵達程序中選 Burst Time 最短者，非搶先式。\nRR：依就緒佇列順序執行，每次最多一個 Time Quantum，尚未完成的程序重新排隊。";
 return "這是本機規則式 Agent Demo，目前支援 OS 關鍵字與指定實驗指令，尚不能像真正 LLM 一樣理解任意問題。\n可試：「比較目前 CPU 排程結果」、「分析目前程序同步執行紀錄」、「尋找 Belady 反例並解釋」、「切換 CPU 到 RR，Quantum 2」。";
}
function ask(q){q=q.trim();if(!q)return;openTab("ai");msgs.push({who:"user",text:q},{who:"agent",text:answer(q)});drawAI()}
document.addEventListener("click",e=>{
 let b=e.target.closest("button");if(!b)return;
 if(b.dataset.tab){openTab(b.dataset.tab);return}
 if(b.dataset.nav){openTab(b.dataset.nav);return}
 if(b.dataset.ask){ask(b.dataset.ask);return}
 if(b.dataset.cpualg){cpu.algorithm=b.dataset.cpualg;drawCPU();return}
 if(b.dataset.remove){cpu.ps=cpu.ps.filter(p=>p.id!==Number(b.dataset.remove));drawCPU();return}
 if(b.dataset.mutex!==undefined){resetSync(b.dataset.mutex==="true");drawSync();return}
 if(b.dataset.step!==undefined){syncStep(Number(b.dataset.step));drawSync();return}
 if(b.dataset.pagealg){page.algorithm=b.dataset.pagealg;page.visible=Infinity;drawPage();return}
 if(b.dataset.mode){mode=b.dataset.mode;drawAI();return}
 switch(b.id){
 case "openAgent":openTab("ai");break;
 case "addP":if(cpu.ps.length<8){cpu.ps.push({id:cpu.next++,a:0,b:3});drawCPU()}break;
 case "cpuReset":cpu={algorithm:"FCFS",q:2,ps:[{id:1,a:0,b:5},{id:2,a:1,b:3},{id:3,a:2,b:2}],next:4};drawCPU();break;
 case "cpuRun":drawCPU();break;
 case "syncReset":resetSync();drawSync();break;
 case "lostExample":exampleSync(false);break;
 case "mutexExample":exampleSync(true);break;
 case "syncAuto":if(timer)return;timer=setInterval(()=>{let valid=[0,1].filter(i=>sync.pc[i]<3&&(!sync.mutex||sync.owner===null||sync.owner===i));if(!valid.length){clearInterval(timer);timer=null;return}let i=sync.mutex?valid[0]:valid.sort((a,b)=>sync.pc[a]-sync.pc[b]||a-b)[0];syncStep(i);drawSync()},320);break;
 case "pageReset":page={algorithm:"FIFO",str:"1, 2, 3, 1, 4, 2, 1, 5",frames:3,visible:Infinity};drawPage();break;
 case "pageRun":page.visible=Infinity;drawPage();break;
 case "pageStart":page.visible=0;drawPage();break;
 case "pageNext":page.visible=Math.min(refs().length,page.visible+1);drawPage();break;
 case "belady":page.str="1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5";page.frames=3;page.algorithm="FIFO";page.visible=Infinity;drawPage();break;
 case "clearChat":msgs=[{who:"agent",text:"對話已清除。你可以詢問目前模擬器的問題。"}];drawAI();break;
 }
});
document.addEventListener("change",e=>{
 let el=e.target;if(el.dataset.p){let p=cpu.ps.find(x=>x.id===Number(el.dataset.p));p[el.dataset.field]=el.dataset.field==="a"?clamp(el.value,0,50):clamp(el.value,1,30);drawCPU()}
 if(el.id==="quantum"){cpu.q=clamp(el.value,1,30);drawCPU()}
 if(el.id==="refs"){page.str=el.value.slice(0,400);page.visible=Infinity;drawPage()}
 if(el.id==="frames"){page.frames=clamp(el.value,1,8);page.visible=Infinity;drawPage()}
});
document.addEventListener("submit",e=>{if(e.target.id==="chatForm"){e.preventDefault();ask($("#chatInput").value)}});
drawCPU();drawSync();drawPage();openTab("cpu");
if(typeof module!=="undefined")module.exports={schedule,replacePages};
