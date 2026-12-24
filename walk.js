/* ── 走路 ── */
const A=$("#s0"),B=$("#s1"),hold=$("#hold"),panel=$("#panel"),wt=$("#wtext");let w=null,held=false,wraf=0;
const src=n=>"img/s-"+n+(n==="cabin"?".webp":".jpg");
/* 車窗外的風景：墊在車廂圖後面，火車開的時候往後退 */
const FARMAX=1020;
function view2(e,n,x=0){
  if(n!=="cabin"){e.style.background="";return}
  const W=e.offsetWidth,H=e.offsetHeight,s=Math.max(W/1498,H/996),X=(W-1498*s)/2+343*s,Y=(H-996*s)/2+113*s,h=602*s;
  e.style.background=`url(img/s-near.webp) ${X+(900-x)*s}px ${Y}px/auto ${h}px repeat-x,url(img/s-far.jpg) ${X-Math.min(x*.095,FARMAX)*s}px ${Y}px/auto ${h}px no-repeat`;
}
/* 每一段的環境聲與腳步聲：溪底是碎石泥土、橋是木板、石階是落葉 */
const AMB={river:{Lcreek:1},flood:{Lriver:1.15},bridge:{Lbridge:.9,Lriver:.35},trail:{Ltrail:1},train:{Ltrail:.5},cabin:{Ltrain:1},road:{Ltrail:.8},debris:{Lbridge:.4}};
const FEET={river:["soil",1],bridge:["board",1],trail:["leaf",1.1],train:["deck",1]};
function amb(n){const a=AMB[n]||{};["Lcreek","Lriver","Lbridge","Ltrail","Ltrain"].forEach(k=>Sound.loop(k,a[k]||0,.6))}
const ROUTES={old:"民國六十年代，去嘉義市",quake:"民國八十八年，站在橋上",now:"有了路以後"},walked=new Set();
const toBox=["打開記憶盒",()=>location.hash="box"],toDesk=["放回去",()=>location.hash="desk"];
function ask(h,p,bs,more){panel.replaceChildren(el("h2","",h),el("p","",p));const d=el("div","btns");bs.forEach(([t,f],i)=>d.append(btn(t,f,"btn"+(i?" line":""))));panel.append(d);if(more){const e=el("div","ends");more.forEach(([t,f])=>e.append(btn(t,f,"")));panel.append(e)}panel.classList.add("on");hold.hidden=true;held=false;hold.classList.remove("on");d.firstChild.focus({preventScroll:true})}
const shut=()=>{panel.classList.remove("on");hold.hidden=false};
function say(x){if(wt.dataset.t===x)return;wt.dataset.t=x;wt.style.opacity=0;setTimeout(()=>{if(wt.dataset.t===x){wt.textContent=x;wt.style.opacity=1}},calm?0:260)}
function menu(){
  cancelAnimationFrame(wraf);w=null;$("#wnav").hidden=true;$("#mid").textContent="許銘顯說的路";$("#clock").hidden=true;say("");A.src=src("river");A.style.cssText="";B.style.background="";B.style.opacity=0;Sound.hush();$("#scene").style.transform="";
  ask("走出豐山","許銘顯手邊沒有照片。他說起小時候的路，我們照著他的話，走一趟。",Object.keys(ROUTES).map(k=>[ROUTES[k]+(walked.has(k)?"（走過了）":""),()=>start(k)]));
}
function start(k){
  shut();$("#wnav").hidden=false;$("#wskip").textContent=WALKS[k].still||WALKS[k].scenes.length<2?"跳到結尾":"跳到下一段";w={k,d:WALKS[k],i:0,s:0,sw:0,last:performance.now(),step:0,tr:0};$("#mid").textContent=w.d.name;
  if(w.d.still){hold.hidden=true;A.style.cssText="";B.style.background="";A.src=src(w.d.img[0]);B.src=src(w.d.img[1]);B.style.opacity=0;w.t=0;say("");amb("bridge")}
  else{$("#clock").hidden=k!=="old";scene()}
  cancelAnimationFrame(wraf);wraf=requestAnimationFrame(tick);
}
function scene(){
  const c=w.d.scenes[w.i],n=w.d.scenes[w.i+1];w.s=0;w.sw=0;w.tr=0;w.block=false;A.src=src(c.img);A.style.cssText="";view2(A,c.img,w.x=0);B.style.opacity=0;if(n){B.src=src(n.img);view2(B,n.img)}say("");amb(c.img);
  hold.hidden=!!c.train;$("#wcredit").textContent="場景為 AI 繪製的示意插畫"+(c.train?"。鐵路資料是本站補充":"");hold.textContent="按住往前走";if(w.i&&!n)$("#wskip").textContent="跳到結尾";
  if(c.stop)ask(c.title,c.text,[[c.go,cross],[c.wait,()=>ask("還在漲。",c.waitText,[[c.go,cross]])]]);
}
/* 換場景自己走完，不會停在兩張圖疊在一起的地方 */
function cross(){shut();w.s=1;w.tr=.001;amb(w.d.scenes[w.i+1].img)}
function tick(now){
  if(!w)return;wraf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-w.last)/1000);w.last=now;
  if(w.d.still)return quake(dt);
  const c=w.d.scenes[w.i],n=w.d.scenes[w.i+1];if(panel.classList.contains("on"))return;
  if(w.tr){w.tr+=dt/(calm?.3:1.05);const e=clamp(w.tr,0,1),z=1+.75+e*.35,o=e<.5?2*e*e:1-2*(1-e)**2;A.style.transform=`scale(${c.stop?1+e*.3:z})`;B.style.opacity=o;B.style.transform=`scale(${.94+.06*e})`;if(w.tr>=1){w.i++;scene()}return}
  let mv=held||c.train;                                    /* 上了火車就自己開 */
  if(c.sway){w.sw=clamp(w.sw+(held&&!w.block?.24:-.6)*dt,0,1.15);if(w.sw>1&&w.s<.82){w.block=true;Sound.play("creak",1.2)}if(w.sw<.45)w.block=false;if(w.block)mv=false}
  if(mv){w.s=Math.min(1,w.s+dt/c.len);w.step+=dt*(c.train?9:c.fast?0:5.8);
    const f=Math.floor(w.step/Math.PI);if(f!==w.f){w.f=f;const q=FEET[c.img];if(q)Sound.play(q[0],q[1]*(f%2?1:.88),f%2?1:.96);if(c.sway&&Math.random()<.3+w.sw*.4)Sound.play("creak",.5+w.sw*.6)}}
  const b=calm||c.fast?0:Math.sin(w.step),z=1+w.s*(c.train?.05:.75),t=now/1000,sw=c.sway&&!calm?w.sw*Math.sin(t*2.6)*4.2:0;
  A.style.transform=`translate(${Math.cos(w.step/2)*(c.train?0:5)+sw*6}px,${Math.abs(b)*(c.train?2:8)}px) rotate(${sw}deg) scale(${z})`;
  if(c.train){w.v=(w.v||0)+((mv?1:0)-(w.v||0))*Math.min(1,dt*1.6);w.x+=w.v*dt*c.speed;view2(A,c.img,w.x)}
  if(w.block)say("晃得太厲害了。放開手，等它停。");else{const l=c.lines.filter(q=>q[0]<=w.s).pop();say(l?l[1]:"")}
  if(c.hours){const h=c.hours[0]+(c.hours[1]-c.hours[0])*w.s;$("#ck").textContent=(c.train?"搭火車":"走路")+"，"+(h<1?"不到 1":"約 "+h.toFixed(1))+" 小時";$("#cb").style.width=h/8*100+"%"}
  if(w.s>=1){if(n){say("");cross()}else finish()}
}
function quake(dt){
  w.t+=dt;const L=w.d.lines;say(L[Math.min(L.length-1,Math.floor(w.t/4.6))]);
  const p=clamp((w.t-7)/9,0,1);if(w.t>7&&!w.r){w.r=1;Sound.run("slide",1.1)}Sound.loop("Lbridge",.7*(1-p)**2,.5);if(w.t>17&&!w.q){w.q=1;Sound.play("creak",1.4)}
  const x=clamp((w.t-17.5)/1.8,0,1);B.style.opacity=x;const j=calm?0:(SLIDE[Math.floor((w.t-7)*20)]||0)**1.3*11;$("#scene").style.transform=`translate(${(Math.random()-.5)*j}px,${(Math.random()-.5)*j}px) scale(${calm?1:1.035})`;
  A.style.transform=`scale(${1.04+w.t*.003})`;B.style.transform=`scale(${1.06+Math.max(0,w.t-17)*.012}) translateY(${Math.max(0,w.t-17)*.25}px)`;
  if(w.t>L.length*4.6+1)finish();
}
function finish(){
  const k=w.k,d=w.d;w=null;cancelAnimationFrame(wraf);Sound.hush(.8);say("");$("#scene").style.transform="";
  walked.add(k);$("#wnav").hidden=true;
  /* 走完可以接到另外兩段，沒走過的排前面 */
  const n=Object.keys(ROUTES).filter(q=>q!==k).sort((x,y)=>walked.has(x)-walked.has(y)).map(q=>[ROUTES[q]+(walked.has(q)?"（走過了）":""),()=>start(q)]);
  ask(d.end[0],d.end[1],n,[["再走一次",()=>start(k)],toBox,toDesk]);$("#clock").hidden=true;earn("walk");
}
function skip(){if(!w||w.tr||panel.classList.contains("on"))return;up();if(w.d.still||!w.d.scenes[w.i+1]){finish();return}say("");cross()}
$("#wskip").onclick=skip;$("#wmenu").onclick=()=>{$("#scene").style.transform="";menu()};
const dn=e=>{e.preventDefault();held=true;hold.classList.add("on")},up=()=>{held=false;hold.classList.remove("on")};
/* 畫面上任何地方按住都能走，按鈕留著當提示 */
$("#walk").addEventListener("pointerdown",e=>{if(!w||hold.hidden||e.button||e.target.closest("a,button:not(#hold),#panel.on"))return;dn(e)});$("#walk").oncontextmenu=e=>e.preventDefault();addEventListener("pointerup",up);addEventListener("pointercancel",up);addEventListener("blur",up);hold.oncontextmenu=e=>e.preventDefault();
addEventListener("keydown",e=>{if(view==="walk"&&!hold.hidden&&(e.key===" "||e.key==="ArrowUp"||e.key==="Enter")){e.preventDefault();held=true;hold.classList.add("on")}});addEventListener("keyup",up);
enter.walk=menu;leave.walk=()=>{cancelAnimationFrame(wraf);w=null;Sound.hush(.25)};
