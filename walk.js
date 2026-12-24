/* ── 走路 ── */
const A=$("#s0"),B=$("#s1"),hold=$("#hold"),panel=$("#panel"),wt=$("#wtext");let w=null,held=false,wraf=0;
const src=n=>"img/s-"+n+".jpg";
/* 車廂：窗外遠山慢、近樹快，和窗框一起畫在同一張畫布上，手機才不會閃 */
const cab=$("#cab"),cg=cab.getContext("2d"),CI=["s-far.jpg","s-near.webp","s-cabin.webp"].map(()=>new Image());
const loadCab=()=>{if(!CI[0].src)["s-far.jpg","s-near.webp","s-cabin.webp"].forEach((n,i)=>CI[i].src="img/"+n)};
function ride(x,op=1,z=1){
  cab.style.opacity=op;if(!op)return;const W=cab.offsetWidth,H=cab.offsetHeight,d=Math.min(devicePixelRatio||1,1.75),cw=Math.round(W*d),ch=Math.round(H*d);if(cab.width!==cw||cab.height!==ch){cab.width=cw;cab.height=ch}
  const[far,near,fr]=CI,ok=i=>i.complete&&i.naturalWidth;if(!ok(fr))return;
  const s=Math.max(cw/1498,ch/996)*z,X=(cw-1498*s)/2,Y=(ch-996*s)/2,wx=X+338*s,wy=Y+106*s,ww=828*s,h=612*s;
  if(ok(far))cg.drawImage(far,clamp(x*.095,0,far.naturalWidth*612/far.naturalHeight-828)*far.naturalHeight/612,0,828*far.naturalHeight/612,far.naturalHeight,wx,wy,ww,h);
  if(ok(near)){const p=near.naturalWidth*h/near.naturalHeight;let a=(900-x)*s%p;if(a>0)a-=p;cg.save();cg.beginPath();cg.rect(wx,wy,ww,h);cg.clip();for(;a<ww;a+=p)if(a+p>0)cg.drawImage(near,wx+a,wy,p,h);cg.restore()}
  cg.drawImage(fr,X,Y,1498*s,996*s);
}
/* 每一段的環境聲與腳步聲：溪底是碎石泥土、橋是木板、石階是落葉 */
const AMB={river:{Lcreek:1},flood:{Lriver:1.15},bridge:{Lbridge:.9,Lriver:.35},trail:{Ltrail:1},train:{Ltrail:.5},cabin:{Ltrain:1},road:{Ltrail:.8},debris:{Lbridge:.4}};
const FEET={river:["soil",1],bridge:["board",1],trail:["leaf",1.1],train:["deck",1]};
function amb(n){const a=AMB[n]||{};["Lcreek","Lriver","Lbridge","Ltrail","Ltrain"].forEach(k=>Sound.loop(k,a[k]||0,.6))}
/* 三段照年代走，走完一段才開下一段；三段都走完才收進記憶盒，之後隨意選 */
const ROUTES={old:"民國六十年代，去嘉義市",now:"有了路以後",quake:"民國八十八年，站在橋上"},walked=new Set(load("fengshan-walked",[])),nextUp=()=>Object.keys(ROUTES).find(k=>!walked.has(k)),free=()=>!!got.walk||!nextUp();
const toBox=["打開記憶盒",()=>location.hash="box"],toDesk=["放回去",()=>location.hash="desk"];
function ask(h,p,bs,more){panel.replaceChildren(el("h2","",h),el("p","",p));const d=el("div","btns");const lead=Math.max(0,bs.findIndex(b=>b[2]==="lead"));bs.forEach(([t,f,o],i)=>{const b=btn(t,f,"btn"+(i===lead?"":" line"));b.disabled=o==="off";d.append(b)});panel.append(d);if(more){const e=el("div","ends");more.forEach(([t,f])=>e.append(btn(t,f,"")));panel.append(e)}panel.classList.add("on");hold.hidden=true;held=false;hold.classList.remove("tip");d.children[lead].focus({preventScroll:true})}
const shut=()=>{panel.classList.remove("on");hold.hidden=false};
function say(x){if(wt.dataset.t===x)return;wt.dataset.t=x;wt.style.opacity=0;setTimeout(()=>{if(wt.dataset.t===x){wt.textContent=x;wt.style.opacity=1}},calm?0:260)}
function menu(){
  cancelAnimationFrame(wraf);w=null;$("#wnav").hidden=true;$("#mid").textContent="許銘顯說的路";$("#clock").hidden=true;say("");A.src=src("river");A.style.cssText="";B.style.opacity=0;ride(0,0);Sound.hush();$("#scene").style.transform="";
  ask("走出豐山","許銘顯手邊沒有照片。他說起小時候的路，我們照著他的話，走一趟。",Object.keys(ROUTES).map(k=>[ROUTES[k]+(walked.has(k)?"（走過了）":""),()=>start(k),free()||walked.has(k)?"":k===nextUp()?"lead":"off"]));
}
function start(k){
  shut();ride(0,0);if(k==="old")loadCab();$("#wnav").hidden=!free();$("#wskip").textContent=WALKS[k].still||WALKS[k].scenes.length<2?"跳到結尾":"跳到下一段";w={k,d:WALKS[k],i:0,s:0,sw:0,last:performance.now(),step:0,tr:0};$("#mid").textContent=w.d.name;
  if(w.d.still){hold.hidden=true;A.style.cssText="";A.src=src(w.d.img[0]);B.src=src(w.d.img[1]);B.style.opacity=0;w.t=0;say("");amb("bridge")}
  else{$("#clock").hidden=k!=="old";scene()}
  cancelAnimationFrame(wraf);wraf=requestAnimationFrame(tick);
}
function scene(){
  const c=w.d.scenes[w.i],n=w.d.scenes[w.i+1];w.s=0;w.sw=0;w.tr=0;w.block=false;w.x=0;w.idle=0;if(c.train)ride(0);else{A.src=src(c.img);A.style.cssText=""}B.style.opacity=0;if(n&&!n.train)B.src=src(n.img);say("");amb(c.img);
  hold.hidden=!!c.train;$("#wcredit").textContent="場景為 AI 繪製的示意插畫"+(c.train?"。鐵路資料是本站補充":"");if(w.i&&!n)$("#wskip").textContent="跳到結尾";
  if(c.stop)ask(c.title,c.text,[[c.go,cross],[c.wait,()=>ask("還在漲。",c.waitText,[[c.go,cross]])]]);
}
/* 換場景自己走完，不會停在兩張圖疊在一起的地方 */
function cross(){shut();w.s=1;w.tr=.001;hold.classList.remove("tip");amb(w.d.scenes[w.i+1].img)}
function tick(now){
  if(!w)return;wraf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-w.last)/1000);w.last=now;
  if(w.d.still)return quake(dt);
  const c=w.d.scenes[w.i],n=w.d.scenes[w.i+1];if(panel.classList.contains("on"))return;
  if(w.tr){w.tr+=dt/(calm?.3:1.05);const e=clamp(w.tr,0,1),z=1+.75+e*.35,o=e<.5?2*e*e:1-2*(1-e)**2;A.style.transform=`scale(${c.stop?1+e*.3:z})`;if(n.train)ride(0,o,.94+.06*e);else{B.style.opacity=o;B.style.transform=`scale(${.94+.06*e})`}if(w.tr>=1){w.i++;scene()}return}
  let mv=held||c.train;                                    /* 上了火車就自己開 */
  if(c.sway){w.sw=clamp(w.sw+(held&&!w.block?.24:-.6)*dt,0,1.15);if(w.sw>1&&w.s<.82){w.block=true;Sound.play("creak",1.2)}if(w.sw<.45)w.block=false;if(w.block)mv=false}
  if(mv){w.s=Math.min(1,w.s+dt/c.len);w.step+=dt*(c.train?9:c.fast?0:5.8);
    const f=Math.floor(w.step/Math.PI);if(f!==w.f){w.f=f;const q=FEET[c.img];if(q)Sound.play(q[0],q[1]*(f%2?1:.88),f%2?1:.96);if(c.sway&&Math.random()<.3+w.sw*.4)Sound.play("creak",.5+w.sw*.6)}}
  const b=calm||c.fast?0:Math.sin(w.step),z=1+w.s*.75,t=now/1000,sw=c.sway&&!calm?w.sw*Math.sin(t*2.6)*4.2:0;
  if(!c.train)A.style.transform=`translate(${Math.cos(w.step/2)*5+sw*6}px,${Math.abs(b)*8}px) rotate(${sw}deg) scale(${z})`;
  /* 剛開始，或停下來太久，才提示要按住 */
  w.idle=mv?0:w.idle+dt;hold.classList.toggle("tip",!c.train&&!w.block&&!held&&((!w.i&&w.s<.02)||w.idle>3));
  if(c.train){w.v=(w.v||0)+((mv?1:0)-(w.v||0))*Math.min(1,dt*1.6);w.x+=w.v*dt*c.speed;ride(w.x,1,1+w.s*.04)}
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
  walked.add(k);save("fengshan-walked",[...walked]);$("#wnav").hidden=true;
  const go=nextUp(),was=got.walk;if(!go)earn("walk");
  const other=Object.keys(ROUTES).filter(q=>q!==k).map(q=>[ROUTES[q],()=>start(q)]),again=["再走一次",()=>start(k)];
  if(!free())ask(d.end[0],d.end[1],[["接著走："+ROUTES[go],()=>start(go)]],[again,toDesk]);
  else if(!was)ask(d.end[0],d.end[1],[toBox,toDesk],[["再選一段走",menu]]);
  else ask(d.end[0],d.end[1],other,[again,toBox,toDesk]);
  $("#clock").hidden=true;
}
function skip(){if(!w||w.tr||panel.classList.contains("on"))return;up();if(w.d.still||!w.d.scenes[w.i+1]){finish();return}say("");cross()}
$("#wskip").onclick=skip;$("#wmenu").onclick=()=>{$("#scene").style.transform="";menu()};
const dn=e=>{e.preventDefault();held=true},up=()=>{held=false};
/* 畫面上任何地方按住都能走 */
$("#walk").addEventListener("pointerdown",e=>{if(!w||hold.hidden||e.button||e.target.closest("a,button,#panel.on"))return;dn(e)});$("#walk").oncontextmenu=e=>e.preventDefault();addEventListener("pointerup",up);addEventListener("pointercancel",up);addEventListener("blur",up);
addEventListener("keydown",e=>{if(view==="walk"&&!hold.hidden&&(e.key===" "||e.key==="ArrowUp"||e.key==="Enter")){e.preventDefault();held=true}});addEventListener("keyup",up);
enter.walk=menu;leave.walk=()=>{cancelAnimationFrame(wraf);w=null;Sound.hush(.25)};
