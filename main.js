const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,f,c="btn")=>{const b=el("button",c,x);b.type="button";b.onclick=f;return b};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,small=matchMedia("(max-width:820px)");
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};

/* ── 聲音：sounds.js 是剪好的一整條音檔，SND 記錄每個聲音的位置 ── */
const Sound=(()=>{
  let ac,buf,master,mute=load("fengshan-mute",false),ready=null,last={},loops={},want={};
  async function wake(){
    if(!ac){try{ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.gain.value=mute?0:1;master.connect(ac.destination);
      const s=atob(SNDDATA),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
      ready=ac.decodeAudioData(b.buffer).then(x=>{buf=x;for(const k in want)loop(k,want[k])})}catch(e){ac=null;return}}
    if(ac.state!=="running")ac.resume();return ready;
  }
  function play(k,v=1,rate=1,delay=0){
    if(!ac||!buf||mute||!SND[k])return;let i=Math.floor(Math.random()*SND[k].length);if(SND[k].length>1&&i===last[k])i=(i+1)%SND[k].length;last[k]=i;
    const[a,d]=SND[k][i],s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=rate*(.95+Math.random()*.1);g.gain.value=v;s.connect(g).connect(master);s.start(ac.currentTime+delay,a,d);
  }
  function loop(k,v,t=.7){
    want[k]=v;if(!ac||!buf)return;let L=loops[k];
    if(!L){if(!v)return;const[a,d]=SND[k][0],s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=true;s.loopStart=a;s.loopEnd=a+d;g.gain.value=0;s.connect(g).connect(master);s.start(0,a);L=loops[k]={g,s}}
    L.g.gain.setTargetAtTime(v,ac.currentTime,t);
  }
  /* 一整段從頭放到尾的聲音（土石流），離開時會淡掉 */
  let one=null;
  function run(k,v=1){if(!ac||!buf)return;const[a,d]=SND[k][0],s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=v;s.connect(g).connect(master);s.start(0,a,d);one={g,s}}
  function hush(t=.4){for(const k in want)loop(k,0,t);if(one){const o=one;one=null;o.g.gain.setTargetAtTime(0,ac.currentTime,t);o.s.stop(ac.currentTime+t*5)}}
  function toggle(){mute=!mute;save("fengshan-mute",mute);wake();if(master)master.gain.setTargetAtTime(mute?0:1,ac.currentTime,.05);show()}
  function show(){const b=$("#snd");b.setAttribute("aria-pressed",!mute);b.setAttribute("aria-label",mute?"聲音關著，按一下打開":"聲音開著，按一下關掉")}
  addEventListener("pointerdown",wake,{capture:true});addEventListener("keydown",wake,{capture:true});
  document.addEventListener("visibilitychange",()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
  $("#snd").onclick=toggle;show();let dn=false;addEventListener("pointerdown",()=>dn=true,true);addEventListener("pointerup",()=>dn=false);addEventListener("pointercancel",()=>dn=false);
  return{play,loop,run,hush,wake,down:()=>dn,ready:()=>!!buf};
})();

/* ── 記憶卡 ── */
let got=load("fengshan-cards",{}),memos=load("fengshan-memos",[]),tt;
function toast(x){const t=$("#toast");t.textContent=x;try{if(t.matches(":popover-open"))t.hidePopover();t.showPopover()}catch(e){}t.getBoundingClientRect();t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),3800)}
const bro=()=>memos.some(m=>m.k==="bro"),mine=()=>memos.filter(m=>m.k!=="bro");
function count(){
  const a=[...Object.keys(CARDS).map(k=>!!got[k]),bro(),mine().length>0],n=a.filter(Boolean).length;
  $("#pips").replaceChildren(...a.map(x=>el("i",x?"on":"")));$("#boxlink").setAttribute("aria-label","記憶盒，已經有 "+n+" 張，共 5 格");
  $$(".spot").forEach(o=>o.classList.toggle("done",!!got[o.dataset.k]));
}
function earn(k){if(got[k])return;got[k]=1;save("fengshan-cards",got);count();const b=$("#boxlink");b.classList.remove("hop");b.getBoundingClientRect();b.classList.add("hop");Sound.play("lift",1,1,.1);toast("記憶盒多了一張：「"+CARDS[k].t+"」")}

/* ── 切換畫面：靠近那樣東西，再打開 ── */
const enter={},leave={};let view="desk";
function route(){
  const h=location.hash.slice(1),v=["album","walk","bamboo","box"].includes(h)?h:"desk";
  if(v!==view)leave[view]?.();const from=view;view=v;document.body.dataset.view=v;$("#mid").replaceChildren();
  $$(".view").forEach(e=>e.classList.toggle("on",e.id===v));
  if(v==="desk"&&from!=="desk"){spotOff();zoom(null)}
  enter[v]?.(from);
}
addEventListener("hashchange",route);

/* ── 屋簷下（首頁） ── */
const sc=$("#scenery"),SPOT={ /* 每樣東西在圖上的位置（百分比）：[橫式, 直式]，cx cy rx ry，標籤 x y */
  album:[[33,79,29,16,37,72],[51,76,32,9,42,76]],
  walk:[[72,42,14,26,72,36],[30,50,17,14,27,45]],
  bamboo:[[87,72,13,20,79,76],[73,55,16,11,60,57]]};
const tall=matchMedia("(max-aspect-ratio:1/1)");
function spots(){$$(".spot").forEach(a=>{const s=SPOT[a.dataset.k][tall.matches?1:0];a.style.cssText=`left:${s[0]-s[2]}%;top:${s[1]-s[3]}%;width:${s[2]*2}%;height:${s[3]*2}%;--lx:${(s[4]-s[0]+s[2])/(s[2]*2)*100}%;--ly:${(s[5]-s[1]+s[3])/(s[3]*2)*100}%`})}
function spotOn(k){const s=SPOT[k][tall.matches?1:0];sc.style.setProperty("--cx",s[0]+"%");sc.style.setProperty("--cy",s[1]+"%");sc.style.setProperty("--rx",s[2]*1.5+"%");sc.style.setProperty("--ry",s[3]*1.5+"%");sc.classList.add("look")}
function spotOff(){sc.classList.remove("look")}
function zoom(k){if(k){const s=SPOT[k][tall.matches?1:0];sc.style.transformOrigin=s[0]+"% "+s[1]+"%"}sc.classList.toggle("near",!!k)}
$$(".spot").forEach(a=>{a.onpointerenter=e=>{if(e.pointerType!=="touch")spotOn(a.dataset.k)};a.onfocus=()=>spotOn(a.dataset.k);a.onpointerleave=a.onblur=spotOff;
  a.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();const k=a.dataset.k;spotOn(k);zoom(k);Sound.wake();setTimeout(()=>location.hash=k,calm?0:620)}});
spots();tall.addEventListener("change",spots);
addEventListener("pointermove",e=>{if(view!=="desk"||calm||e.pointerType==="touch")return;sc.style.setProperty("--px",(e.clientX/innerWidth-.5)*-14+"px");sc.style.setProperty("--py",(e.clientY/innerHeight-.5)*-9+"px")});
enter.desk=()=>{Sound.loop("Ltrail",.35,1.5)};leave.desk=()=>Sound.loop("Ltrail",0,.5);
enter.desk();

/* ── 拖曳：滑鼠與手指共用 ── */
function drag(e,{start,move,end}){
  e.onpointerdown=v=>{if(v.button)return;v.preventDefault();v.stopPropagation();try{e.setPointerCapture(v.pointerId)}catch(x){}
    let lx=v.clientX,ly=v.clientY,go=true;const s={x0:lx,y0:ly,x:lx,y:ly,dx:0,dy:0,t:Date.now(),far:0};if(start?.(s,v)===false)return;
    const m=q=>{if(!go||q.pointerId!==v.pointerId)return;s.dx=q.clientX-lx;s.dy=q.clientY-ly;lx=s.x=q.clientX;ly=s.y=q.clientY;s.far=Math.max(s.far,Math.hypot(s.x-s.x0,s.y-s.y0));move?.(s,q)};
    const u=q=>{if(!go||q.pointerId!==v.pointerId)return;go=false;removeEventListener("pointermove",m);removeEventListener("pointerup",u);removeEventListener("pointercancel",u);end?.(s,q)};
    addEventListener("pointermove",m);addEventListener("pointerup",u);addEventListener("pointercancel",u)};
}
const inside=(x,y,e,p=0)=>{const r=e.getBoundingClientRect();return x>r.left-p&&x<r.right+p&&y>r.top-p&&y<r.bottom+p};

/* ── 記憶盒 ── */
function memo(t,q,k){const f=$("#memo");f.k=k||"";f.q=t;$("#mt0").textContent=t;$("#mi").textContent=q||"";$("#me").textContent="";$("#mt").value="";f.showModal();$("#mt").focus()}
$("#mx").onclick=()=>$("#memo").close();
$("#mf").onsubmit=e=>{const t=$("#mt").value.trim(),f=$("#memo");if(!t){e.preventDefault();$("#me").textContent="請先寫下你記得的事。";return}
  memos.unshift({q:(f.q+" "+$("#mi").textContent).trim(),t,n:$("#mn").value.trim(),k:f.k,d:Date.now()});const ok=save("fengshan-memos",memos);count();if(view==="box")box();toast(ok?"放進記憶盒了":"放進去了，但關掉網頁就會消失")};
async function share(m){const t="【豐山有憶】"+(m.q?m.q+"\n":"")+m.t+(m.n?"\n——"+m.n:"");try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);toast("文字已複製，可以貼到 LINE 傳給我們")}catch(e){if(e.name!=="AbortError")toast("這台裝置不能分享，請拍照傳給我們")}}
function notes(list){const d=el("div","memos");list.forEach(m=>{const p=el("p","",m.t+(m.n?"\n——"+m.n:""));const x=btn("拿掉",()=>{if(x.dataset.y){memos=memos.filter(z=>z!==m);save("fengshan-memos",memos);count();box()}else{x.dataset.y=1;x.textContent="再按一次就會刪除"}},"");d.append(p,btn("分享",()=>share(m),""),x)});return d}
function box(){
  const n=Object.keys(CARDS).filter(k=>got[k]).length,c=$("#cells"),all=n===3,full=all&&bro()&&mine().length;c.replaceChildren();
  $("#bh").textContent=!n?"盒子還是空的":!all?"還有記憶沒收進來":full?"盒子滿了":"還有格子是空的";
  $("#bp").textContent=!n?"回到屋簷下，把東西拿起來看看。":!all?"有的記憶拍了下來，有的說了出來，有的留在手上。":full?"謝謝你。記得把寫好的卡片分享給我們。":"拍下來的、說出來的、留在手上的，都在這裡了。剩下的，還沒有人留下來。";
  for(const k in CARDS){const d=CARDS[k],a=el("a","cell"+(got[k]?"":" no"));a.href="#"+k;
    if(got[k]){const m=el("img");m.src=d.img;m.alt="";const t=el("div");t.append(el("h3","",d.t),el("p","",d.s),el("small","",d.who));a.append(m,t)}else a.append(el("h3","",d.t),el("p","",k==="walk"&&walked.size?"還有 "+(3-walked.size)+" 段沒走完":"還在屋簷下"));c.append(a)}
  const b=el("div","cell"+(bro()?"":" no")),q=el("div");q.append(el("h3","","許家的大哥"),el("p","","民國 69 年前後，路還沒通，他就開始推動豐山的觀光。後來他整理豐山的歷史。我們沒有機會訪問他。"));b.append(q);if(bro())b.append(notes(memos.filter(m=>m.k==="bro")));b.append(btn("我認識他",()=>memo("許家的大哥","在你記憶裡，他是什麼樣的人？","bro")));c.append(b);
  const y=el("div","cell"+(mine().length?"":" no")),z=el("div");z.append(el("h3","","你的"),el("p","","你或你的家人，有什麼豐山的事，還沒有人記下來？"));y.append(z);if(mine().length)y.append(notes(mine()));y.append(btn("寫一張",()=>memo("寫下一段記憶",ASKS[mine().length%ASKS.length])));c.append(y);
}
enter.box=box;
