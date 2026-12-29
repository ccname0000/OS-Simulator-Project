"use strict";
(function(){
 const section=document.getElementById("egg");
 names.egg="Secret Challenge";
 let backTab="cpu", picked="", feedback=false;
 const variants=[
   {key:"A",edges:[[0,1],[1,2]]},
   {key:"B",edges:[[0,1],[1,2],[2,0]]},
   {key:"C",edges:[[0,1],[0,2]]},
   {key:"D",edges:[[0,2],[1,2]]}
 ];
 const positions=[[110,26],[170,114],[50,114]];
 function diagram(option){
  const nodes=positions.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="19" fill="#192c43" stroke="#91b9db" stroke-width="1.6"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" fill="#eef6ff" font-size="13" font-weight="700">P'+(i+1)+'</text>').join("");
  const links=option.edges.map(([i,j])=>{
    const a=positions[i],b=positions[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
    return '<line x1="'+(a[0]+dx*20)+'" y1="'+(a[1]+dy*20)+'" x2="'+(b[0]-dx*23)+'" y2="'+(b[1]-dy*23)+'" stroke="#79b4ed" stroke-width="2" marker-end="url(#arrow-'+option.key+')"/>';
  }).join("");
  const desc=option.edges.map(([i,j])=>'P'+(i+1)+' 等待 P'+(j+1)).join('；');
  return '<svg viewBox="0 0 220 146" role="img" aria-label="'+desc+'"><defs><marker id="arrow-'+option.key+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#79b4ed"/></marker></defs>'+links+nodes+'</svg>';
 }
 function renderQuiz(){
  section.innerHTML='<div class="egg-wrap"><button class="ghost egg-back" data-egg-back>返回實驗室</button><div class="egg-intro"><div class="egg-symbol">⌘</div><div class="eyebrow">SECRET CHALLENGE</div><h1>Deadlock Challenge</h1><p class="subtitle">解開這個 OS 題目，發現隱藏彩蛋。</p></div><div class="panel quiz-panel"><h2>下列哪一個情況會形成 Deadlock？</h2><p class="quiz-description">假設每種資源都只有一個實例。以下為 Wait-for Graph，箭頭 P1 → P2 代表 P1 正在等待 P2 釋放資源。</p><form id="eggQuiz"><fieldset><legend class="sr-only">選擇一個等待圖</legend><div class="quiz-options">'+variants.map(option=>'<label class="quiz-option'+(picked===option.key?' selected':'')+'"><span class="option-heading"><input type="radio" name="deadlock" value="'+option.key+'" '+(picked===option.key?'checked':'')+'><strong>選項 '+option.key+'</strong></span>'+diagram(option)+'</label>').join('')+'</div></fieldset><div class="quiz-actions"><div class="egg-feedback" aria-live="polite">'+(feedback?'這個都不會？去重修 OS 😂　再試一次！':'')+'</div><button class="primary" type="submit" '+(picked?'':'disabled')+'>確認答案</button></div></form></div></div>';
 }
 function renderSuccess(){
  section.innerHTML='<div class="egg-wrap"><button class="ghost egg-back" data-egg-back>返回實驗室</button><div class="tribute"><div class="tribute-top"><div class="tribute-badge">✦ 彩蛋解鎖成功</div><h1>獻給家銘老師</h1><p>Thank you, Professor!</p></div><figure class="teacher-art"><img src="teacher-os-illustration.png" alt="家銘老師於教室講授作業系統與計算機概論的 AI 插畫"><figcaption>老師與他的 OS 課堂 · AI 插畫</figcaption></figure><div class="tribute-message"><h2>徐家銘老師</h2><p>徐家銘老師是資工系裡面最認真教學、上課上起來最容易懂的老師。</p><p>感謝家銘老師的認真教學，備課一定花很多時間跟心思。</p><p class="thanks">感謝家銘老師!!</p></div><div class="correct-explanation"><strong>答對了！</strong> 選項 B 中 P1 等待 P2、P2 等待 P3，而 P3 又等待 P1，形成循環等待，三者都無法繼續執行。</div><button class="ghost" id="eggRetry">再挑戰一次</button></div></div>';
 }
 document.getElementById("eggTrigger").addEventListener("click",()=>{
  if(tab!=="egg")backTab=tab;
  picked="";feedback=false;renderQuiz();openTab("egg");
 });
 section.addEventListener("change",e=>{
  if(e.target.name!=="deadlock")return;
  picked=e.target.value;
  section.querySelectorAll(".quiz-option").forEach(l=>l.classList.toggle("selected",l.querySelector("input").checked));
  section.querySelector("button[type=submit]").disabled=false;
  if(feedback){feedback=false;section.querySelector(".egg-feedback").textContent=""}
 });
 section.addEventListener("submit",e=>{
  if(e.target.id!=="eggQuiz")return;
  e.preventDefault();if(!picked)return;
  if(picked==="B"){renderSuccess();window.scrollTo({top:0,behavior:"smooth"})}
  else{feedback=true;section.querySelector(".egg-feedback").textContent="這個都不會？去重修 OS 😂　再試一次！";e.target.classList.remove("quiz-shake");void e.target.offsetWidth;e.target.classList.add("quiz-shake")}
 });
 section.addEventListener("click",e=>{
  if(e.target.closest("[data-egg-back]"))openTab(backTab);
  if(e.target.closest("#eggRetry")){picked="";feedback=false;renderQuiz();window.scrollTo({top:0,behavior:"smooth"})}
 });
})();
