/* ── 醃筍 ── 每一步都可以自由試，隨時能回上一步 */
const work=$("#work"),NAMES=["編","切","燙","鹽","壓","等","賣"];let st=0,far=got.bamboo?6:0,stepEnd=null;
const pic=(n,c="")=>{const m=el("img",c);m.src="img/"+n+".webp";m.alt="";m.draggable=false;return m};
function step(i){
  stepEnd?.();stepEnd=null;["Lboil","Lsalt"].forEach(k=>Sound.loop(k,0,.15));st=i;far=Math.max(far,i);work.dataset.s=i;
  const nav=el("ol","steps");NAMES.forEach((n,k)=>{const li=el("li",k===i?"on":k<=far?"ok":""),b=btn(n,()=>step(k),"");b.disabled=k>far;b.setAttribute("aria-label","第 "+(k+1)+" 步："+n);if(k===i)b.setAttribute("aria-current","step");li.append(b);nav.append(li)});$("#mid").replaceChildren(nav);
  const p=el("div","play"),s=el("div","say"),t=el("div","talks"),f=el("div","flow");t.setAttribute("aria-live","polite");
  if(i)f.append(btn("上一步",()=>step(i-1),"flat prev"));const nx=btn(i<6?"下一步":"再做一桶",()=>step(i<6?i+1:0),"btn nx"),sk=btn("先跳過",()=>step(i+1),"flat");nx.hidden=i>=far;sk.hidden=i>5||!nx.hidden;f.append(nx,sk);
  work.replaceChildren(p,s);work.scrollTop=0;
  const ctx={p,s,tell(...a){t.replaceChildren(...a.map(x=>typeof x==="string"?el("p","",x):x))},ok(){if(nx.hidden){nx.hidden=false;sk.hidden=true;nx.classList.add("fresh");if(small.matches){const go=()=>{if(nx.isConnected)nx.scrollIntoView({block:"nearest",behavior:"smooth"})};Sound.down()?addEventListener("pointerup",()=>setTimeout(go,300),{once:true}):setTimeout(go,300)}}},head(h,d){s.append(el("h2","",h),el("p","",d),t,f);return t},tools(...b){const d=el("div","tools");d.append(...b);s.insertBefore(d,t);return d}};
  STEPS[i](ctx);
}
const Q=x=>el("p","talk","「"+x+"」"),N1=x=>el("p","note",x);
/* 可以拿起來放的東西 */
function thing(e,box,{pick,drop}={}){
  e.classList.add("thing");let ox=0,oy=0,x=0,y=0;const pos=()=>{e.style.translate=`${x}px ${y}px`};
  drag(e,{start(){ox=x;oy=y;e.classList.add("held");box.append(e);pick?.()},move(s){x+=s.dx;y+=s.dy;pos()},end(s){e.classList.remove("held");if(drop?.(s,e)===false){x=ox;y=oy;e.classList.add("home");pos();setTimeout(()=>e.classList.remove("home"),320)}}});
  return{reset(){x=y=0;pos()},get xy(){return[x,y]},to(a,b){x=a;y=b;pos()}};
}
const STEPS=[
/* 編 */c=>{
  c.head("先編一個籃子","要醃筍，得先有裝筍的竹籃。立著的竹條要幾根，你決定。然後抓著籃子左右拖，一圈一圈編上去。");
  const cv=el("canvas","wv"),fv=el("canvas","fv");cv.width=900;cv.height=680;fv.width=700;fv.height=236;c.p.append(cv,fv);
  const K=Basket(cv);let N=22,prog=0,fill=0,load=0,turn=0,raf=0,auto=0,vel=0,state="weave",beat=0;
  const paint=()=>{K.set({N,prog,fill,load,spin:.12-prog/N*Math.PI*2+turn});flatView(fv,N,clamp(Math.floor(prog/N+.02),0,4))};
  const o=el("output","",N),reset=n=>{cancelAnimationFrame(raf);raf=0;N=clamp(n,17,29);o.textContent=N;prog=fill=load=turn=vel=auto=0;state="weave";c.tell();paint()};
  const m=btn("−",()=>reset(N-1),""),q=btn("＋",()=>reset(N+1),"");m.setAttribute("aria-label","少一根");q.setAttribute("aria-label","多一根");const n=el("div","num");n.append(m,o,q);
  c.tools(n,btn("幫我編完",()=>{if(state==="done")reset(N);if(state==="weave"){auto=1;run()}},"btn line"));
  function finish(){state="done";const t=btn("裝筍、壓石頭試試",()=>{t.disabled=true;press()},"btn line");
    c.tell("編好了，抓著它轉轉看。",N%2?N+" 根是單數。篾條繞一圈回來，自己就換到另一邊，一路編上去，沒有接不上的地方。":N+" 根是雙數。每一圈繞回起點，都會跟上一圈撞在同一邊，只好連過兩根，硬換過來。放著看，好像也沒怎樣。",t)}
  function press(){
    state="press";if(small.matches)work.scrollTo({top:0,behavior:"smooth"});const t0=performance.now();let k=0;Sound.play("back",.9);
    (function f(t){const s=(t-t0)/1000;fill=1-(1-clamp(s/2.2,0,1))**2;if(s>1.1+k*.35&&k<4){k++;Sound.play("stone",.8)}
      if(s>2.5&&k<9){k=9;Sound.play("creak",N%2?.7:1.5);if(N%2===0)Sound.play("weave",1.2,.8,.3)}const l=clamp((s-2.5)/(N%2?.5:1.5),0,1);load=1-(1-l)**3;paint();
      if(l<1){raf=requestAnimationFrame(f);return}raf=0;state="done";
      const by="單雙數的差別，是本站查資料，再用簡化的受力模擬推的，不是官宗德的說法。這裡假設篾條用完接下一條，一路繞著往上編。";
      if(N%2){c.tell("撐住了。",Q("古早就傳來，我哪知。"),N1("問他為什麼一定要單數，官宗德這樣回答。"+by));setTimeout(()=>c.ok(),small.matches?1600:0)}
      else c.tell("接頭那裡，撐開了。","其他地方都編得好好的。只有橘色這兩根，中間沒有篾條穿過，夾得比較鬆，筍和石頭往外擠，就從這裡張開。","官宗德說，二十三、二十五都可以，就是不能二十二。",btn("拆掉，重編",()=>reset(N),"btn line"),N1(by+"撐開的樣子畫得比較明顯。"))})(t0);
  }
  function add(d){const T=K.total,b=prog;prog=clamp(prog+d,0,T);if(Math.floor(prog/7)!==beat){beat=Math.floor(prog/7);if(prog>b)Sound.play("weave",.9)}
    if(b<N*1.3&&prog>=N*1.3)c.tell(N%2?"看橘色那根：上一圈篾條在裡面，這一圈就在外面。":"看橘色那兩根：繞回來撞在同一邊了，這裡要連過兩根，才換得過來。");if(prog>=T)finish()}
  function run(){if(raf)return;let l=performance.now();(function f(t){const d=Math.min(.05,(t-l)/1000);l=t;raf=0;if(state==="weave"){if(auto)add(d*N*4.6)}else if(state==="done"){turn+=vel;vel*=.95}
    if(state==="press")return;paint();if((state==="weave"&&auto)||Math.abs(vel)>.0006)raf=requestAnimationFrame(f)})(l)}
  drag(cv,{start(){vel=0;auto=0},move(s){if(state==="weave"){add(Math.abs(s.dx)/cv.clientWidth*N*3.6);if(state==="weave")paint()}else if(state==="done"){turn+=s.dx*.008;vel=s.dx*.008;paint()}},end(){if(state==="done")run()}});
  paint();stepEnd=()=>{cancelAnimationFrame(raf);state="off"};
},
/* 切 */c=>{
  c.head("切開","從山上割回來，先分開。移動菜刀，按下去就切。想切幾刀都可以。");
  const b=el("div","board"),kn=pic("k-knife","knife"),sv=pic("k-sieve","sieve");c.p.append(sv,b,kn);let cuts=[],mode="cut",ps=[];sv.hidden=true;
  const LO=15,HI=84,BIG=42;
  function render(){
    b.replaceChildren();ps=[];const e=[0,...cuts,100];for(let i=0;i<e.length-1;i++){const d=el("div","piece"+(cuts.length&&e[i+1]-e[i]>BIG?" big":""));d.append(pic("k-shoot"));d.style.clipPath=`inset(-20% ${100-e[i+1]}% -20% ${e[i]}%)`;const g=(i-(e.length-2)/2)*Math.min(2.4,13/e.length);d.style.left=g+"%";d.a=e[i];d.b=e[i+1];b.append(d);ps.push(d)}
  }
  const at=x=>{const r=b.getBoundingClientRect(),n=ps.length;for(const d of ps){const q=(x-r.left)/r.width*100-parseFloat(d.style.left);if(q>=d.a&&q<=d.b)return q}return clamp((x-r.left)/r.width*100,LO,HI)};
  const aim=e=>{const r=c.p.getBoundingClientRect();kn.style.left=e.clientX-r.left+"px";kn.style.top=e.clientY-r.top+"px"};
  c.p.onpointermove=e=>{if(mode==="cut")aim(e)};
  c.p.onpointerdown=e=>{if(mode!=="cut")return;aim(e);if(!inside(e.clientX,e.clientY,b,30))return;const q=at(e.clientX);kn.classList.remove("chop");kn.getBoundingClientRect();kn.classList.add("chop");
    if(q<LO||q>HI||cuts.some(k=>Math.abs(k-q)<5)){Sound.play("cut",.4);say("這裡太薄了，換個地方下刀。");return}
    cuts.push(q);cuts.sort((a,z)=>a-z);Sound.play("cut");render();say("帶尖尖的那頭是筍尾，粗的那頭是筍頭。")};
  const say=t=>{const e=[0,...cuts,100],z=e.slice(1).map((x,i)=>x-e[i]),k=z.findIndex(x=>x>BIG);if(!cuts.length){c.tell(t);return}
    k<0?c.tell(t,sort):c.tell(t,(k===0?"筍頭":k===z.length-1?"筍尾":"中間")+"那段還太大塊，再切一刀。")};
  const sort=btn("切好了，來分",()=>{mode="sort";kn.hidden=true;sv.hidden=false;c.p.classList.add("sorting");
    c.tell("哪一段最好賣？把它拖進竹篩。");ps.forEach((d,i)=>{const tip=i===ps.length-1||d.a>=62,head=i===0;d.classList.remove("big");
      thing(d,b,{pick(){Sound.play("lift",.6)},drop(s){if(!inside(s.x,s.y,sv,10))return;Sound.play("back",.9);
        if(tip){c.tell("對，筍尾。帶酸味，也賣得比較貴，筍乾控肉用的就是它。","厚的部分還可以醃成醬筍，煮豬肉、煮雞肉。",Q("可能你們都沒聽過。"));c.ok();return}
        c.tell(head?"這是筍頭，拿來做脆筍片、筍絲。最好賣的是另一頭。":"這是中間。最好賣的還要再往尖的那頭找。");return false}})})},"btn line");
  c.tools(btn("換一支筍",()=>{cuts=[];mode="cut";kn.hidden=false;sv.hidden=true;c.p.classList.remove("sorting");render();c.tell()},"flat"));render();
},
/* 燙 */c=>{
  c.head("下鍋燙","切片的切片，切絲的切絲。把筍絲拖進鍋裡，再抓著鍋裡的筍絲攪一攪。");
  const w=el("div","potw"),pot=pic("k-pot","pot"),soup=el("div","soup");w.append(pot,soup);c.p.append(w);let n=0,stir=0,ang=0,warm=0;Sound.loop("Lboil",.9,.5);
  const pile=i=>{const m=pic("k-shred","pile p"+i);c.p.append(m);thing(m,c.p,{pick(){Sound.play("back",.6)},drop(s){if(!inside(s.x,s.y,soup,14))return false;m.remove();Sound.play("splash");n++;const k=pic("k-shred");k.style.cssText=`left:${[8,30,18][i]}%;top:${[8,18,30][i]}%;rotate:${i*70}deg`;soup.append(k);soup.classList.add("wave");setTimeout(()=>soup.classList.remove("wave"),700);say()}})};
  const say=()=>c.tell(n<3?"還有 "+(3-n)+" 把。":stir<1?"攪一攪，讓每一根都燙到。":"燙好了，可以撈起來。",...(stir>=1?[up]:[]));
  const up=btn("撈起來",()=>{Sound.play("splash",.8);soup.querySelectorAll("img").forEach((k,i)=>{k.classList.add("out");k.style.transitionDelay=i*.12+"s"});c.tell("官宗德說，每一種筍的工序都差不多，都要先燙過，再下鹽。");c.ok()},"btn line");
  drag(soup,{move(s){if(!n)return;const d=Math.hypot(s.dx,s.dy);ang+=d*.12*(s.dx+s.dy<0?-1:1);soup.style.setProperty("--a",ang+"deg");const b=stir;stir+=d/900;warm=clamp(stir,0,1);soup.style.setProperty("--w",warm);if(Math.floor(b*6)!==Math.floor(stir*6))Sound.play("splash",.35);if(b<1&&stir>=1&&n>=3)say()}});
  const fill=()=>{n=0;stir=0;soup.replaceChildren();soup.style.setProperty("--w",0);c.p.querySelectorAll(".pile").forEach(x=>x.remove());[0,1,2].forEach(pile);c.tell()};c.tools(btn("再燙一鍋",fill,"flat"));fill();
},
/* 鹽 */c=>{
  c.head("撒粗鹽","一層筍、一層鹽。按住，在竹籃上來回撒。這是醃漬，不是調味。");
  const v=vat(c.p),cv=el("canvas","salt"),bk=pic("k-salt","bucket");cv.width=cv.height=760;v.append(cv);c.p.append(bk);const g=cv.getContext("2d"),G=22,A=new Float32Array(G*G),M=[];let tool=1,down=false,last=[0,0],lt=0,once=false,cur="";
  for(let i=0;i<G*G;i++){const x=(i%G+.5)/G-.5,y=(Math.floor(i/G)+.5)/G-.5;M[i]=Math.hypot(x,y)<.47}const cnt=M.filter(Boolean).length;
  const t1=btn("撒鹽",()=>pick(1),"seg on"),t2=btn("撥掉一點",()=>pick(0),"seg"),sg=el("div","segs");sg.append(t1,t2);
  const pick=k=>{tool=k;t1.classList.toggle("on",!!k);t2.classList.toggle("on",!k);t1.setAttribute("aria-pressed",!!k);t2.setAttribute("aria-pressed",!k)};pick(1);
  c.tools(sg,btn("重撒",()=>{A.fill(0);g.clearRect(0,0,760,760);cur="";c.tell()},"flat"));
  const grain=(x,y,r,n)=>{for(let i=0;i<n;i++){const q=Math.sqrt(Math.random())*r*(1+Math.random()*.35),w=Math.random()*7,z=2.5+Math.random()*6,X=x+Math.cos(w)*q,Y=y+Math.sin(w)*q;if(Math.hypot(X-380,Y-380)>366)continue;const l=226+Math.random()*29|0;g.fillStyle="rgba(120,104,84,.28)";g.fillRect(X+1.5,Y+1.8,z,z*.8);g.fillStyle=`rgb(${l},${l},${l-3})`;g.fillRect(X,Y,z,z*.85)}};
  function pour(){
    const r=cv.getBoundingClientRect(),x=(last[0]-r.left)/r.width*760,y=(last[1]-r.top)/r.height*760,R=tool?78:70;if(Math.hypot(x-380,y-380)>420)return;
    if(tool)grain(x,y,R,190);else{g.save();g.globalCompositeOperation="destination-out";const h=g.createRadialGradient(x,y,8,x,y,R);h.addColorStop(0,"rgba(0,0,0,.42)");h.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=h;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.restore()}
    for(let i=0;i<G*G;i++){if(!M[i])continue;const X=(i%G+.5)/G*760,Y=(Math.floor(i/G)+.5)/G*760,d=Math.hypot(X-x,Y-y);if(d<R*1.15)A[i]=clamp(A[i]+(tool?.075:-.13)*(1-d/(R*1.3)),0,4)}
    judge();
  }
  function judge(){
    let s=0,c0=0;for(let i=0;i<G*G;i++)if(M[i]){s+=A[i];if(A[i]>.3)c0++}const a=s/cnt,cov=c0/cnt,k=a>1.6?"much":a<.15?"few":cov<.9?"gap":a<.5?"thin":"good";if(k===cur)return;cur=k;
    if(k==="good"){c.tell("可以了，看起來像下過雪。",Q("我的東西就是鹹的。"),"他不放添加物，靠的是鹽。所以下鍋前，一定要先泡水。",N1("鹽多少才夠，是這個小遊戲設定的。他沒有告訴我們確切的份量。"));c.ok()}
    else c.tell({few:"這一點不夠，再撒。",gap:"還有地方沒撒到。",thin:"都撒到了，再厚一點。",much:"太多了。改用「撥掉一點」，收一些回來。"}[k]);
  }
  c.p.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;e.preventDefault();down=true;last=[e.clientX,e.clientY];if(!tool)Sound.play("scoop");tip(e);tickit()});
  const mv=e=>{if(!c.p.isConnected)return;tip(e);if(down){const d=Math.hypot(e.clientX-last[0],e.clientY-last[1]);last=[e.clientX,e.clientY];if(!tool&&d>14&&Date.now()-lt>380){lt=Date.now();Sound.play("scoop",.8)}}},up=()=>{down=false;Sound.loop("Lsalt",0,.08);bk.classList.remove("pour")};
  const tip=e=>{const r=c.p.getBoundingClientRect();bk.classList.toggle("near",inside(e.clientX,e.clientY,v)&&!!tool&&e.pointerType!=="touch");bk.style.setProperty("--x",e.clientX-r.left+"px");bk.style.setProperty("--y",e.clientY-r.top+"px")};
  let tm=0;function tickit(){clearInterval(tm);if(tool){Sound.loop("Lsalt",1,.05);bk.classList.add("pour")}pour();tm=setInterval(()=>{if(!down){clearInterval(tm);return}pour()},45)}
  addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up);stepEnd=()=>{clearInterval(tm);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up)};
},
/* 壓 */c=>{
  c.head("蓋好，壓石頭","布掛在籃子外面，有四片。一片一片拉過來，蓋住筍。");
  const lead=c.s.querySelector("p"),v=vat(c.p,"folding"),cv=el("canvas","flaps"),g=cv.getContext("2d");v.append(el("i","snow"),cv);cv.width=cv.height=1200;
  c.tools(btn("重來",()=>step(4),"flat"));
  /* 四片布：從蓋好的圖切下來。t 是沿著籃邊的方向，每一小條以籃邊為軸翻過去 */
  const FL=[{n:"下面",ax:[0,-1],p:[[118,745],[250,640],[485,525],[700,640],[870,765]],s:Math.PI*.5},{n:"左邊",ax:[1,0],p:[[105,250],[350,395],[485,525],[250,640],[118,745]],s:Math.PI},{n:"右邊",ax:[-1,0],p:[[835,185],[350,395],[485,525],[700,640],[870,765]],s:0},{n:"上面",ax:[0,1],p:[[105,250],[480,455],[835,185]],s:-Math.PI*.5}];
  const im=new Image();let ready=false,raf=0,off=false;im.onload=()=>{FL.forEach(f=>{f.v=0;[f.c,f.k]=[0,1].map(z=>{const o=el("canvas"),q=o.getContext("2d");o.width=o.height=1000;q.beginPath();const P=f.p,A=([x,y])=>Math.atan2(y-500,x-500);q.moveTo(...P[0]);P.slice(1).forEach(x=>q.lineTo(...x));
      let a0=A(P[P.length-1]),a1=A(P[0]);const mid=f.s,near=x=>{while(x-mid>Math.PI)x-=2*Math.PI;while(x-mid<-Math.PI)x+=2*Math.PI;return x};a0=near(a0);a1=near(a1);q.arc(500,500,467,a0,a1,a0>a1);q.closePath();
      q.save();q.clip();if(z){q.fillStyle="#2a1a0c";q.fillRect(0,0,1000,1000)}else q.drawImage(im,0,0,1000,1000);q.restore();if(!z){q.strokeStyle="#b9ab9a";q.lineWidth=2;q.stroke()}return o})});ready=true;paint()};im.src="img/k-vat2.webp";
  function flap(f,g=top){
    const vert=!f.ax[0],neg=(vert?f.ax[1]:f.ax[0])<0,W=4;
    for(const pass of f.v<1?[0,1]:[1])for(let t=36;t<964;t+=W){const u=(t+W/2-500)/467,h=500+(neg?1:-1)*467*Math.sqrt(Math.max(0,1-u*u)),e=clamp(f.v*1.35-.35*u*u,0,1),k=-.4+1.4*e;
      const put=(src,al,dx,dy)=>{g.save();g.globalAlpha=al;g.translate(300+dx,300+dy);if(vert){g.translate(0,h);g.scale(1,k);g.translate(0,-h);g.drawImage(src,t,neg?0:h,W+1,neg?h:1000-h,t,neg?0:h,W+1,neg?h:1000-h)}else{g.translate(h,0);g.scale(k,1);g.translate(-h,0);g.drawImage(src,neg?0:h,t,neg?h:1000-h,W+1,neg?0:h,t,neg?h:1000-h,W+1)}g.restore()};
      if(pass===0)put(f.k,.055,9,14);else{put(f.c,1,0,0);const sh=(k<0?.02:0)+(1-Math.min(1,Math.abs(k)))*.13;if(sh>.01)put(f.k,sh,0,0)}}
  }
  /* 沒在動的幾片先畫好放著，只重畫手上這一片，手機才跟得上 */
  const rest=el("canvas"),bg=rest.getContext("2d"),top=g;rest.width=rest.height=1200;let key="";
  function paint(){if(!ready)return;const k=FL.map(f=>f===hold?"h":f.v).join();if(k!==key){key=k;bg.setTransform(.75,0,0,.75,0,0);bg.clearRect(0,0,1600,1600);FL.filter(f=>f.v>=1&&f!==hold).forEach(f=>flap(f,bg));FL.filter(f=>f.v<1&&f!==hold).forEach(f=>flap(f,bg))}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1200,1200);g.drawImage(rest,0,0);g.setTransform(.75,0,0,.75,0,0);if(hold)flap(hold)}
  let hold=null;const left=()=>FL.filter(f=>f.v<1).length;
  const glide=(f,to)=>{cancelAnimationFrame(raf);let l=performance.now();(function go(t){if(off)return;const d=Math.min(.04,(t-l)/1000)*3.2;l=t;f.v=to>f.v?Math.min(to,f.v+d):Math.max(to,f.v-d);paint();if(f.v!==to){raf=requestAnimationFrame(go);return}hold=null;f.busy=false;if(to===1){const n=left();if(n)c.tell(["","最後一片。","還有兩片。","還有三片。"][n]);else setTimeout(()=>{if(!off)lid()},350)}})(l)};
  drag(v,{start(s){if(!ready||!left()||hold)return false;const r=v.getBoundingClientRect(),a=Math.atan2(s.y-r.top-r.height/2,s.x-r.left-r.width/2),D=f=>Math.abs(Math.atan2(Math.sin(a-f.s),Math.cos(a-f.s)));hold=FL.filter(f=>f.v<1).sort((x,y)=>D(x)-D(y))[0];Sound.play("cloth",.9)},
    move(s){if(hold&&!hold.busy){hold.v=clamp(hold.v+(s.dx*hold.ax[0]+s.dy*hold.ax[1])/v.clientWidth*1.25,0,.98);paint()}},
    end(s){if(!hold)return;hold.busy=true;glide(hold,s.far<6||hold.v>.22?1:0)}});
  stepEnd=()=>{off=true;cancelAnimationFrame(raf)};
  let stones=[],L=null;
  function lid(){
    v.classList.remove("folding");c.p.classList.add("stoning");lead.textContent="包好了。放上木蓋，壓下去才會平均。";L=pic("k-lid","lid");c.p.append(L);c.tell("把木蓋拖到籃子上。");
    thing(L,c.p,{pick(){Sound.play("pick",.5)},drop(s){if(!inside(s.x,s.y,v,20))return false;L.onpointerdown=null;L.classList.remove("thing","held");L.classList.add("down");L.style.translate="";v.append(L);Sound.play("lid");setTimeout(rocks,300)}});
  }
  function rocks(){
    if(off)return;lead.textContent="再把石頭一顆一顆放上去，放好還可以再移。";const tray=el("div","tray");c.p.append(tray);
    for(let i=0;i<8;i++){const m=pic(i%3===1?"k-stone2":"k-stone1","stone"),h=el("div","rock");h.style.rotate=(i*47%50-25)+"deg";h.append(m);tray.append(h);stones.push(h);
      let x=0,y=0;h.xy=()=>{const r=m.getBoundingClientRect(),q=v.getBoundingClientRect();return[(r.left+r.width/2-q.left-q.width/2)/(q.width/2),(r.top+r.height/2-q.top-q.height/2)/(q.height/2)]};
      drag(h,{start(){Sound.play("pick",.9);h.classList.add("held");h.style.zIndex=50},move(s){x+=s.dx;y+=s.dy;h.style.translate=`${x}px ${y}px`},end(){h.classList.remove("held");h.style.zIndex=stones.length+1;const[a,b]=h.xy(),d=Math.hypot(a,b);h.on=d<.74;if(!h.on&&d<1.1){x-=a*(1-.7/d)*v.clientWidth/2;y-=b*(1-.7/d)*v.clientWidth/2;h.on=true;h.style.translate=`${x}px ${y}px`}Sound.play("stone",h.on?1:.6);setTimeout(judge,60)}})}
    c.tell("石頭要平均放，蓋子才不會歪一邊。");
  }
  const DIR=["右邊","右下","下面","左下","左邊","左上","上面","右上"];
  function judge(){
    const on=stones.filter(h=>h.on).map(h=>h.xy()),n=on.length,mx=on.reduce((a,q)=>a+q[0],0)/8,my=on.reduce((a,q)=>a+q[1],0)/8,m=Math.hypot(mx,my);
    L.style.transform=`perspective(900px) rotateX(${(-my*26).toFixed(1)}deg) rotateY(${(mx*26).toFixed(1)}deg)`;
    if(!n){c.tell("石頭要平均放，蓋子才不會歪一邊。");return}
    const near0=stones[0].firstChild.offsetWidth/v.clientWidth*1.3;let near=false;on.forEach((a,i)=>on.forEach((b,j)=>{if(j>i&&Math.hypot(a[0]-b[0],a[1]-b[1])<near0)near=true}));
    if(near){c.tell("有兩顆疊在一起，會滾下來。移開一點。");return}
    if(m>.11){const k=Math.round(Math.atan2(my,mx)/(Math.PI/4)+8)%8;c.tell("蓋子往"+DIR[k]+"歪了。另一邊也放一顆。");return}
    if(n<5){c.tell("蓋子是平的。才 "+n+" 顆，還壓不住，再放。");return}
    c.tell("蓋子平平的，都壓到了。","官宗德說，放了添加物的就不用壓石頭。他的要壓。",(()=>{const i=el("img","real");i.src="img/basket.jpg";i.alt="官宗德工作棚裡的大竹籃，裡面鋪著布套，石頭平均壓在上面";return i})(),N1("他工作棚裡真正的竹籃，2026 年 12 月。木蓋是本站為了說明加上去的，照片裡看不出有沒有。"));c.ok()
  }
},
/* 等 */c=>{
  c.head("等","這一步急不來。把日曆往下撕，讓時間過去。");
  const v=vat(c.p,"mini"),old=["k-fresh","k-gold"].map(k=>pic(k,"tint"));v.append(...old);old[0].style.opacity=1;const w=el("div","cal");w.append(el("i","nail"));c.p.append(w);
  const D=[["6","六月","剛醃下去"],["7","七月","第一個月"],["8","八月","第二個月"],["9","九月","第三個月"]];let k=0;
  D.slice().reverse().forEach(([a,b,t],r)=>{const i=D.length-1-r,g=el("div","leafc");g.append(el("b","mon",b),el("em","",a),el("small","",t));const gr=el("div","days");for(let d=1;d<=(i%3?31:30);d++)gr.append(el("i",(d+i*2)%7===0?"sun":"",d));g.insertBefore(gr,g.lastChild);w.append(g);if(i===3)return;
    drag(g,{start(){if(i!==k)return false;g.classList.add("held")},move(s){const y=clamp(s.y-s.y0,-10,400);g.style.transform=`translate(${(s.x-s.x0)*.3}px,${y*.55}px) rotate(${clamp((s.x-s.x0)*.05+y*.035,-16,16)}deg) skewX(${clamp(y*.02,0,4)}deg)`},
      end(s){g.classList.remove("held");if(s.y-s.y0>60||s.far<6)rip(g);else g.style.transform=""}})});
  function rip(g){g.classList.add("torn");Sound.play("tear");k++;old[0].style.opacity=[1,.45,0,0][k];old[1].style.opacity=[0,.2,.6,1][k];c.tell(...(k<3?[["","一個月過去了。白白的筍絲，開始轉黃。","兩個月過去了。顏色又深一點。"][k]]:["三個月，可以開桶了。筍絲變成金黃色。"]));if(k>=3)c.ok()}
  c.tools(btn("從頭等",()=>step(5),"flat"));
},
/* 賣 */c=>{
  c.head("拿去賣","先賣高麗菜。你也種了菜，一箱想賣多少？");const lead=c.s.querySelector("p"),m=pic("k-crate","goods");c.p.append(m);let day=0,what="veg";
  const o=el("output","","400 元"),r=el("input");r.type="range";r.setAttribute("aria-label","你想賣的價錢");const d=el("div","price");d.append(o,r);const set=(a,b,v,s)=>{r.min=a;r.max=b;r.step=s;r.value=v;o.textContent=v+" 元"};set(100,600,400,10);r.oninput=()=>{o.textContent=r.value+" 元"};
  const go=btn("就賣這個價",()=>what==="veg"?veg():pickle(),"btn line");c.tools(d,go);
  /* 菜價每天不一樣，但一定比你想賣的低 */
  const DAY=[.5,.72,.38,.85,.45,.6,.3,.78,.55,.4],past=[];
  function veg(){const v=+r.value,h=Math.min(v-10,Math.max(30,Math.round(v*DAY[day%10]/10)*10));day++;past.push(h);Sound.play("money");const x=el("p","bid");x.append(el("s","",v+" 元"),el("b","",h+" 元"));go.textContent="明天再賣賣看";const z=past.slice(-6,-1);
    c.tell("菜販說，今天是這個價。",x,...(z.length?[N1("前幾天賣到："+z.join("、")+" 元")]:[]),...(day===4?["你想賣多少，都不算數。"]:[]),"種菜的人，不能說自己今天要賣多少。官宗德說，今天一箱四百，明天可能就變兩百。",btn("改賣醃筍",()=>{what="p";m.src="img/k-bag.webp";lead.textContent="再賣醃筍。你編的籃子、你醃的筍，一斤要賣多少？";set(10,300,40,5);go.textContent="就賣這個價";c.tell()},"btn line"))}
  function pickle(){Sound.play("coin");Sound.play("money",.7,1,.15);go.textContent="換個價錢";c.tell("好，"+r.value+" 元。沒有人改你的價錢。",Q("我加工過，價錢是我在講的。"),"官宗德自己賣一斤四十元。他說，哪有貴。","問他以後誰來接，他說，應該是沒有了。",btn("打開記憶盒",()=>location.hash="box","btn line"),btn("放回去",()=>location.hash="desk","btn line"));earn("bamboo");c.ok()}
}];
function vat(p,k){const v=el("div","vat "+(k||""));v.append(pic("k-vat1"));p.append(v);return v}
enter.bamboo=()=>step(st);leave.bamboo=()=>{stepEnd?.();stepEnd=null;Sound.hush(.2)};
