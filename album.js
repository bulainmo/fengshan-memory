/* ── 相簿 ── 封面、內頁說明、七頁照片（一頁兩張）、後記、兩個空格、封底 */
const book=$("#book"),stage=$("#stage"),FACES=12,LEAF=6;let page=0,leaves=[],pw=0,ph=0,seen=new Set(load("fengshan-seen",[])),flipping=0;
const title=p=>SHORT[p.id]||p.title;
function slot(i){
  const p=PHOTOS[i],b=el("button","slot");b.type="button";b.dataset.i=i;b.setAttribute("aria-label","拿起照片："+title(p));b.style.setProperty("--r",[-1.6,1.1,.7,-1.2,1.7,-.6,-1][i%7]+"deg");
  const f=el("span","ph"),m=el("img");m.src="img/"+p.id+".jpg";m.width=p.w;m.height=p.h;m.alt="";m.draggable=false;f.style.aspectRatio=p.w+"/"+p.h;f.append(m);b.classList.toggle("wide",p.w>p.h);
  b.append(f,el("b","",title(p)));return b;
}
function face(i){
  const g=el("div","pg"+(i%2?" l":""));
  if(i===0){g.classList.add("cover");g.append(el("h2","","相簿"),el("p","","官輝紅"));return g}
  if(i===11){g.classList.add("cover","rear");return g}
  const d=el("div","in");g.append(d);
  if(i===1){d.classList.add("txt");d.append(el("p","","訪談那天，官輝紅自己把相簿拿出來，一張一張指著說。"),el("p","","照片可以拿起來，背面也看一看。"));return g}
  if(i===9){d.classList.add("txt");d.append(el("h3","","還有很多張"),el("p","","這裡放了十四張。更多的照片還在他的相簿裡，等人坐下來聽他說。"));return g}
  if(i===10){d.classList.add("empty");d.append(el("span","hole"),el("span","hole"),btn("我也有一張",()=>memo("一張豐山的老照片","照片裡是誰？在哪裡拍的？"),"btn line"));return g}
  const k=(i-2)*2;d.classList.add("two");d.append(slot(k),slot(k+1));return g;
}
for(let k=0;k<LEAF;k++){const l=el("div","leaf");l.append(face(k*2),face(k*2+1));book.append(l);leaves.push(l)}
const turned=()=>Math.ceil(page/2);
function place(){
  const t=turned(),m=small.matches,x=m?(page%2?pw/2:-pw/2):t===0?-pw/2:t===LEAF?pw/2:0;stage.style.setProperty("--ox",x+"px");
  const l=m||t>0,r=m||t<LEAF;$("#bk").hidden=page===0||page>=FACES-1;$("#fw").hidden=false;
  /* 頁角的位置：左頁左下、右頁右下 */
  const L=m?-pw/2:t===LEAF?-pw/2:-pw,R=m?pw/2:t===0?pw/2:pw,end=page>=FACES-1;
  $("#bk").style.transform=`translate(${L}px,${ph/2}px) translateY(-100%)`;$("#fw").style.transform=`translate(${R}px,${ph/2}px) translate(-100%,-100%)`;
  $("#fw").classList.toggle("shut",end);$("#fw").setAttribute("aria-label",end?"闔上相簿，放回去":page===0?"翻開相簿":"往後翻一頁");stage.classList.toggle("closed",page===0||end);
  status();
}
function lay(){
  const W=stage.clientWidth,H=stage.clientHeight;pw=small.matches?Math.min(W*.92,H*.74):Math.min(W*.42,H*.73);ph=Math.min(pw/.75,H*.97);
  stage.style.setProperty("--pw",pw+"px");stage.style.setProperty("--ph",ph+"px");const t=turned();
  leaves.forEach((l,k)=>{l.style.transform=`rotateY(${k<t?-180:0}deg)`;l.style.zIndex=k<t?k:LEAF-k+20});place();
}
function status(){
  const f=$("#pn"),s=clamp(seen.size,0,3);f.replaceChildren();
  if(page===0)f.append("點一下，翻開");else if(page>=FACES-1)f.append("再點一下，把相簿放回去",btn("打開記憶盒",()=>location.hash="box",""));
  else if(got.album)f.append("點頁角或空白處翻頁");
  else{f.append("看看照片的背面 ");for(let i=0;i<3;i++)f.append(el("i",i<s?"on":""))}
}
function go(d){
  if(d>0&&page>=FACES-1){Sound.play("close");location.hash="desk";return}
  const a=turned();if(small.matches)page=clamp(page+d,0,FACES-1);else{const t=clamp(a+d,0,LEAF);page=t===LEAF?FACES-1:t*2}
  const b=turned();if(a===b){place();Sound.play("back",.7);return}
  const l=leaves[Math.min(a,b)];l.style.zIndex=60;l.classList.add("mov");l.style.transform=`rotateY(${b>a?-180:0}deg)`;place();
  Sound.play(a===0||b===0||b===LEAF||a===LEAF?(b===0||b===LEAF?"close":"open"):"page");
  clearTimeout(flipping);flipping=setTimeout(()=>{leaves.forEach(q=>q.classList.remove("mov"));lay()},calm?0:760);
}
$("#fw").onclick=()=>go(1);$("#bk").onclick=()=>go(-1);
/* 抓著書頁拖，或點照片以外的地方 */
let dr=null;
stage.addEventListener("pointerdown",e=>{if(e.button||e.target.closest(".curl,.btn"))return;dr={x:e.clientX,y:e.clientY,b:e.target.closest(".slot"),p:e.target.closest(".pg"),l:null}});
addEventListener("pointermove",e=>{
  if(!dr)return;const dx=e.clientX-dr.x;if(small.matches)return;if(Math.abs(dx)<10&&!dr.l)return;const t=turned();
  if(!dr.l){const k=dx<0?t:t-1;if(k<0||k>=LEAF){dr=null;return}dr.k=k;dr.f=dx<0;dr.l=leaves[k];dr.l.classList.add("drag");dr.l.style.zIndex=60}
  const r=clamp((dr.f?-dx:dx)/(pw*1.5),0,1);dr.r=r;dr.l.style.transform=`rotateY(${dr.f?-180*r:-180+180*r}deg)`;
});
addEventListener("pointerup",e=>{
  if(!dr)return;const d=dr;dr=null;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(d.l){d.l.classList.remove("drag");d.l.getBoundingClientRect();if(d.r>.18)go(d.f?1:-1);else lay();return}
  if(small.matches&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){go(dx<0?1:-1);return}
  if(Math.abs(dx)>10||Math.abs(dy)>10||view!=="album")return;
  if(d.b){lift(d.b);return}
  if(page===0||page>=FACES-1){if(d.p)go(1);return}
  const q=stage.getBoundingClientRect(),mid=q.left+q.width/2;go(e.clientX>mid-(small.matches?q.width*.15:0)?1:-1);
});
addEventListener("pointercancel",()=>{if(dr?.l){dr.l.classList.remove("drag");lay()}dr=null});
book.addEventListener("click",e=>{const b=e.target.closest(".slot");if(b&&e.detail===0)lift(b)});
addEventListener("resize",()=>{if(!small.matches&&page%2&&page<FACES-1)page++;lay()});
addEventListener("keydown",e=>{if(view!=="album"||$("dialog[open]"))return;if(!$("#lift").hidden){if(e.key==="Escape")put();if(e.key==="ArrowRight"||e.key==="ArrowLeft"){spinTo(e.key==="ArrowRight"?180:-180)}return}if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)});
enter.album=()=>{if(!small.matches&&page%2&&page<FACES-1)page++;if(page>=FACES-1)page=0;lay()};
leave.album=()=>{if(!$("#lift").hidden)put(true)};

/* ── 拿起照片：從相簿飛到眼前，可以拖著轉，點一下翻面 ── */
const Lf=$("#lift"),pr=$("#print"),tn=$("#turner"),nt=$("#notes");let cur=null,ry=0,rx=0,goal=0,vy=0,traf=0,flipped=false;
const pose=()=>{tn.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`};
function settle(){
  cancelAnimationFrame(traf);(function f(){const d=goal-ry;vy=(vy+d*.055)*.8;ry+=vy;rx*=.86;if(Math.abs(d)<.15&&Math.abs(vy)<.15){ry=goal;rx=0;vy=0;pose();return}pose();traf=requestAnimationFrame(f)})();
  const b=Math.round(goal/180)%2!==0;if(b!==flipped){flipped=b;Sound.play("flip");arrange();if(b&&cur){seen.add(cur.p.id);save("fengshan-seen",[...seen]);status();if(seen.size>=3)earn("album")}}
}
function spinTo(d){goal=Math.round(goal/180)*180+d;if(calm){ry=goal;vy=0}settle()}
function size(){
  const p=cur.p,W=innerWidth,H=innerHeight,m=small.matches,w=Math.min(m?W*.94:W*.66,(m?H*.72:H*.86)*p.w/p.h);return[w,w*p.h/p.w];
}
function arrange(){
  const m=small.matches,[w,h]=size();pr.style.width=w+"px";pr.style.height=h+"px";Lf.classList.toggle("turned",flipped);$("#tip").hidden=flipped;
  if(!flipped){pr.style.transform="translate(-50%,-50%)";return}
  if(m){const k=Math.min(1,innerHeight*.36/h);pr.style.transform=`translate(-50%,-50%) translateY(${-innerHeight*.5+h*k/2+66}px) scale(${k})`}
  else{const nw=Math.min(400,innerWidth*.32),k=Math.min(1,(innerWidth-nw-130)/w);pr.style.transform=`translate(-50%,-50%) translateX(${-(nw+30)/2}px) scale(${k})`}
}
function lift(b){
  if(cur)return;const i=+b.dataset.i,p=PHOTOS[i],z=PUZZLES[p.id],f=b.querySelector(".ph");cur={p,b,f};ry=rx=goal=vy=0;flipped=false;pose();
  $("#di").src="img/"+p.id+".jpg";$("#di").alt=title(p);const k=$("#pb");k.replaceChildren(el("small","","還不知道"),el("p","",p.ask));
  nt.replaceChildren(el("h3","",title(p)));if(p.note)nt.append(el("p","",p.note));
  if(z){const m=el("img");m.src=z.edge;m.alt="相紙邊緣的小字";const o=el("div","opts"),a=el("p");a.setAttribute("aria-live","polite");
    z.opts.forEach((t,j)=>o.append(btn(t,()=>{a.textContent=(j===z.ok?z.yes:z.no);if(j===z.ok){o.querySelectorAll("button").forEach(q=>q.disabled=true);a.append(el("br"),"（這是我們從小字推測的。）");earn("album");status()}},"btn line")));nt.append(m,el("p","",z.q),o,a)}
  nt.append(btn("我知道",()=>memo("照片「"+title(p)+"」",p.ask)),el("p","src",z?"來源：官輝紅的相簿":"來源："+p.source));nt.scrollTop=0;
  Lf.hidden=false;Lf.classList.remove("turned","out");arrange();const s=f.getBoundingClientRect(),q=pr.getBoundingClientRect(),K=f.offsetWidth/q.width,R=parseFloat(getComputedStyle(b).getPropertyValue("--r"))||0;
  f.classList.add("gone");Sound.play("lift");
  if(!calm)pr.animate([{transform:`translate(-50%,-50%) translate(${s.left+s.width/2-q.left-q.width/2}px,${s.top+s.height/2-q.top-q.height/2}px) rotate(${R}deg) scale(${K})`},{offset:.55,transform:`translate(-50%,-50%) translate(${(s.left+s.width/2-q.left-q.width/2)*.2}px,${(s.top+s.height/2-q.top-q.height/2)*.2-26}px) rotate(${-R}deg) scale(${K+(1-K)*.8})`},{transform:"translate(-50%,-50%)"}],{duration:560,easing:"cubic-bezier(.3,.1,.2,1)"});
  $("#px").focus({preventScroll:true});
}
function put(now){
  if(!cur)return;const c=cur;goal=Math.round(ry/360)*360;const done=()=>{Lf.hidden=true;c.f.classList.remove("gone");cur=null;if(!now)c.b.focus({preventScroll:true})};
  cancelAnimationFrame(traf);if(now||calm){done();return}
  Lf.classList.add("out");Lf.classList.remove("turned");const a0=ry,x0=rx,t0=performance.now();(function f(t){const k=clamp((t-t0)/380,0,1),e=1-(1-k)**2;ry=a0+(goal-a0)*e;rx=x0*(1-e);pose();if(k<1)traf=requestAnimationFrame(f)})(t0);
  const from=getComputedStyle(pr).transform,[w]=size(),s=c.f.getBoundingClientRect(),K=c.f.offsetWidth/w,R=parseFloat(getComputedStyle(c.b).getPropertyValue("--r"))||0;
  Sound.play("back",1,1,.28);
  pr.animate([{transform:from},{transform:`translate(-50%,-50%) translate(${s.left+s.width/2-innerWidth/2}px,${s.top+s.height/2-innerHeight/2}px) rotate(${R}deg) scale(${K})`}],{duration:500,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}).finished.then(a=>{done();a.cancel()});
}
drag(tn,{start(){cancelAnimationFrame(traf);vy=0},move(s){if(s.far<6)return;ry+=s.dx*.42;rx=clamp(rx-s.dy*.18,-20,20);vy=s.dx*.42;pose()},
  end(s){if(s.far<6){spinTo(180);return}goal=Math.round((ry+vy*7)/180)*180;settle()}});
$("#px").onclick=()=>put();Lf.addEventListener("click",e=>{if(e.target.classList.contains("veil"))put()});addEventListener("resize",()=>{if(cur)arrange()});
