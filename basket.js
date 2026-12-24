/* 竹籃：照官宗德工作棚的竹籃畫。直的是寬竹片，橫的是細而硬的竹篾，一條接一條，繞著往上編。
   左右相鄰的直篾、上下相鄰的兩圈，都要一裡一外。直篾是單數，繞一圈回來自動換邊；
   是雙數，回到起點會和上一圈同一邊，只好在接頭連過兩根，硬換過來，那兩根中間就沒有篾條穿過。
   load 0→1：裝筍、壓石頭之後的樣子（雙數時，接頭那兩根往兩邊張開；變形有放大）。 */
function Basket(cv){
  const g=cv.getContext("2d"),TAU=Math.PI*2,ROW=24,SUB=4,H=292,TH=5;
  let N=23,spin=0,prog=0,fill=0,load=0;
  const Z=1.02,TILT=.33,ct=Math.cos(TILT),st=Math.sin(TILT),CX=450,CY=520;
  const rad=y=>236+20*Math.sin(clamp(y/H,0,1)*1.9);
  const P=(r,a,y)=>[CX+r*Math.sin(a)*Z,CY-y*ct*Z+r*Math.cos(a)*st*Z];
  const h=(n,k=1)=>{const x=Math.sin(n*127.1*k+k*311.7)*43758.5453;return x-Math.floor(x)};
  const side=n=>(Math.floor(n/N)+n%N)%2?1:-1;                /* 第 n 個交叉點：1 外面、-1 裡面 */
  const off=u=>{const n=Math.floor(u),t=u-n,a=side(n),b=side(n+1);return a===b?a:a*Math.cos(Math.PI*t)};
  /* 離接頭多遠（以一格為單位） */
  const gap=a=>{let d=(a-spin)/TAU*N+.5;d=((d+N/2)%N+N)%N-N/2;return d},bell=(d,w)=>Math.exp(-(d/w)*(d/w));
  const shoot=new Image(),rock=[new Image(),new Image()];let onimg=()=>draw();shoot.onload=onimg;shoot.src="img/k-vat1.webp";rock.forEach((m,i)=>{m.onload=onimg;m.src="img/k-stone"+(i+1)+".webp"});
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
  const GREEN=[178,160,92],GOLD=[214,176,104],PALE=[228,202,142],DARK=[70,48,22];
  function quad(a,b,c,d,f){g.fillStyle=f;g.strokeStyle=f;g.lineWidth=.8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();g.stroke()}
  const ln=(a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()};
  const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const even=()=>N%2===0,seam=k=>even()&&(k===0||k===N-1);
  /* 橫篾在高度上的位置：鬆掉以後往下滑、歪掉 */
  const wy=(y,a,u)=>{const row=Math.round((u+.5)/N);if(N%2||!load)return y;const q=clamp(y/H,0,1);return y-load*q*bell(gap(a),1.5)*(16*q*q+2*Math.sin(row*2.3))};
  /* 接頭往外鼓、往兩邊張開 */
  const bul=(a,y)=>N%2?load*3:load*(3+30*Math.pow(clamp(y/H,0,1),1.4)*bell(gap(a),2));
  const spread=(k,y)=>{if(N%2||!load)return 0;let d=k%N+.5;if(d>N/2)d-=N;const b=Math.abs(d);return Math.sign(d)*load*Math.pow(clamp(y/H,0,1.12),1.5)*.6*(b<.5?b*2:Math.exp(-(b-.5)/1.6))*TAU/N};
  function stake(k,back){
    const a=spin+k/N*TAU,co=Math.cos(a);if((co<0)!==back)return;
    const mark=k===0||seam(k),len=H+46+h(k+1)*34,w=.058,lit=back?.34:.5+.5*co,seg=16,nd=.25+h(k+3)*.4;let p=null;
    const base=mark?[236,92,36]:mix(PALE,GOLD,h(k+9)*.8),col=mix(DARK,base,lit);
    for(let i=0;i<=seg;i++){
      const y=len*i/seg,q=y/H,r=rad(y)+bul(a,y)+(y>H?(y-H)*.05:0),e=a+spread(k,y);
      const A=P(r,e-w,y),B=P(r,e+w,y);
      if(p){quad(p.A,A,B,p.B,rgb(col));if(!back){ln(at(p.A,p.B,.3),at(A,B,.3),"#4a321655",1);ln(at(p.A,p.B,.66),at(A,B,.66),"#fff3cf30",1.2)}ln(p.A,A,"#3a260f",1.2);ln(p.B,B,"#3a260f",1.2);
        if(p.t<nd&&i/seg>=nd){const m=at(p.A,A,.5),n=at(p.B,B,.5);ln(m,n,"#4a3216",2.4);ln([m[0],m[1]-2.5],[n[0],n[1]-2.5],"#ffeebf70",1.2)}}
      p={A,B,t:i/seg};
    }
    ln(p.A,p.B,"#3a260f",1.4);
  }
  /* 一條橫篾大約繞一圈半，用完再疊上下一條 */
  const LEN=31,hh=H/ROW*.415;
  function strip(which,back){
    const end=Math.min(prog,ROW*N),m=Math.floor(end*SUB+1e-6);
    for(let i=0;i<m;i++){
      const u0=i/SUB,u1=(i+1)/SUB,um=(u0+u1)/2,n=Math.round(um),s=side(n);if((s>0)!==which)continue;
      const a0=spin+u0/N*TAU,a1=spin+u1/N*TAU,am=(a0+a1)/2,co=Math.cos(am);if((co<0)!==back)continue;
      const f=u=>{const y=(u/N+.5)*H/ROW,a=spin+u/N*TAU;return[rad(y)+off(u)*TH+bul(a,y),wy(y,a,u),a+spread(((u%N)+N)%N,y)]};
      const[r0,y0,e0]=f(u0),[r1,y1,e1]=f(u1),pc=Math.floor(um/LEN),t=h(pc+2),edge=um%LEN;
      const A=P(r0,e0,y0+hh),B=P(r1,e1,y1+hh),C=P(r1,e1,y1-hh),D=P(r0,e0,y0-hh);
      const base=mix(t<.5?GREEN:GOLD,PALE,h(pc+5)*.55),lit=back?.3:.46+.5*co;
      quad(A,B,C,D,rgb(mix(DARK,base,lit)));
      if(!back){ln(at(A,D,.36),at(B,C,.36),"#4a321638",.9);ln(at(A,D,.16),at(B,C,.16),"#fff6d838",1.3)}
      ln(A,B,back?"#2a1a0a":"#543a18",1);ln(D,C,"#2a1a0a",1.5);
      if(!back){const nd=Math.floor(um/7.3+h(pc)*3);if(Math.floor(u0/7.3+h(pc)*3)!==Math.floor(u1/7.3+h(pc)*3)){ln(B,C,"#4a3216",2.6);ln([B[0]-2.6,B[1]],[C[0]-2.6,C[1]],"#ffeebf66",1.2)}
        if(edge<1/SUB)ln(A,D,"#2a1a0a",2.2)}
    }
  }
  function inside(){                                      /* 裡面的筍和石頭 */
    if(fill<=0)return;const lv=6+fill*H*.7,r=rad(lv)-9,c=P(0,0,lv),b=P(0,0,8),rx=r*Z,ry=r*st*Z;
    g.save();g.beginPath();g.ellipse(c[0],c[1],rx,ry,0,Math.PI,0,true);g.lineTo(b[0]+(rad(8)-9)*Z,b[1]);g.ellipse(b[0],b[1],(rad(8)-9)*Z,(rad(8)-9)*st*Z,0,0,Math.PI);g.closePath();g.fillStyle="#a98f4f";g.fill();g.clip();
    for(let i=0;i<150;i++){const x=c[0]+(h(i+1)*2-1)*rx,y=b[1]+ry-(h(i+7)*(b[1]-c[1]+ry)),q=(h(i+13)-.5)*2.4,L=16+h(i+4)*20;ln([x,y],[x+Math.cos(q)*L,y+Math.sin(q)*L],i%3?"#d9c482":"#7d6630",3.5)}g.restore();
    g.save();g.beginPath();g.ellipse(c[0],c[1],rx,ry,0,0,TAU);g.clip();g.fillStyle="#d8c27c";g.fillRect(c[0]-rx,c[1]-ry,rx*2,ry*2);if(shoot.complete&&shoot.width)g.drawImage(shoot,130,130,740,740,c[0]-rx,c[1]-ry,rx*2,ry*2);
    g.restore();
    const n=Math.round(clamp((fill-.72)/.28,0,1)*17);const S=[];for(let i=0;i<n;i++){const ring=i<1?0:i<6?.4:.74,q=i<1?0:i<6?i/5*TAU:(i-6)/11*TAU;S.push([Math.sin(q)*ring,Math.cos(q)*ring,i])}
    S.sort((a,b)=>a[1]-b[1]).forEach(([x,y,i])=>{const m=rock[i%3===1?1:0];if(!m.complete||!m.width)return;const w=rx*.33,hh2=w*.52;g.drawImage(m,c[0]+x*rx-w/2,c[1]+y*ry-hh2*.72,w,hh2)});
  }
  function draw(){
    g.clearRect(0,0,cv.width,cv.height);g.lineCap="butt";const c=P(0,0,0),R=rad(0);
    g.fillStyle="#0c060266";g.beginPath();g.ellipse(c[0],c[1]+12,R*1.13,R*st*1.25,0,0,TAU);g.fill();
    g.fillStyle="#5d4420";g.beginPath();g.ellipse(c[0],c[1],R*Z,R*st*Z,0,0,TAU);g.fill();
    for(let k=0;k<N;k++){const p=P(R,spin+k/N*TAU,0);ln(c,p,"#8d6d38",7);ln(c,p,"#b8934f",4)}
    const ks=[...Array(N).keys()];
    strip(true,true);ks.forEach(k=>stake(k,true));strip(false,true);   /* 後半圈：從裡面看 */
    inside();
    strip(false,false);ks.forEach(k=>stake(k,false));strip(true,false);
  }
  return{draw,get total(){return ROW*N},set(o){if("N"in o)N=o.N;if("prog"in o)prog=o.prog;if("spin"in o)spin=o.spin;if("fill"in o)fill=o.fill;if("load"in o)load=o.load;draw()}};
}
/* 接頭放大：左邊從外面看，右邊從上往下看。編到哪一圈，就畫到哪一圈 */
function flatView(cv,N,rows){
  const g=cv.getContext("2d"),W=cv.width,H=cv.height,GP=62,X=j=>172+j*GP,Y=r=>H-32-r*42,F='"Hei","Noto Sans TC","Microsoft JhengHei",sans-serif',even=N%2===0;g.clearRect(0,0,W,H);
  /* 第 j 根直篾（接頭在 -1 和 0 之間），由下往上第 r 條：1 外面、-1 裡面。過了接頭就是下一圈 */
  const S=(r,j)=>((j<0?N+j+r:j+r+1)%2)?1:-1,hot=j=>j===0||(even&&j===-1);
  const box=(x,y,w,h,a,b,v)=>{g.fillStyle=b;g.fillRect(x,y,w,h);g.fillStyle=a;v?g.fillRect(x+2,y,w-4,h):g.fillRect(x,y+2,w,h-4);g.fillStyle="#4a321630";v?g.fillRect(x+w*.36,y,1.5,h):g.fillRect(x,y+h*.4,w,1.5);g.fillStyle="#fff6d866";v?g.fillRect(x+w*.66,y,2,h):g.fillRect(x,y+h*.22,w,2)};
  const bar=(j,a,b)=>box(X(j)-14,a,28,b-a,hot(j)?"#ec5c24":"#e2c486",hot(j)?"#7d2a0c":"#5b421c",1),C=["#b9a562","#d3b878"],T=36;
  for(let j=-2;j<=2;j++)bar(j,T,H-6);
  for(let r=0;r<rows;r++){const y=Y(r);box(8,y-13,328,26,C[r%2],"#4a3216");for(let j=-2;j<=2;j++)if(S(r,j)<0)bar(j,y-15,y+15)}
  g.textBaseline="middle";g.fillStyle="#1c2b30";g.font="700 19px "+F;g.textAlign="center";g.fillText("從外面看",172,18);g.fillText("從上往下看",528,18);
  const x=j=>528+j*GP,cy=122,A=26;g.font="700 17px "+F;g.fillText("裡",368,cy-34);g.fillText("外",368,cy+36);
  const wave=(r,c)=>{g.beginPath();for(let i=0;i<=80;i++){const u=-2.3+i/80*4.6,n=clamp(Math.floor(u),-3,2),t=u-n,a=S(r,n),b=S(r,n+1),o=a===b?a:a*Math.cos(Math.PI*t);g[i?"lineTo":"moveTo"](x(u),cy+o*A)}g.lineCap="butt";g.lineJoin="round";g.strokeStyle="#4a3216";g.lineWidth=13;g.stroke();g.strokeStyle=c;g.lineWidth=9;g.stroke()};
  if(rows>1)wave(1,C[1]);if(rows)wave(0,C[0]);
  for(let j=-2;j<=2;j++){g.fillStyle=hot(j)?"#7d2a0c":"#5b421c";g.fillRect(x(j)-13,cy-10,26,20);g.fillStyle=hot(j)?"#ec5c24":"#e2c486";g.fillRect(x(j)-11,cy-8,22,16)}
  if(rows>1){g.fillStyle="#1c2b30";g.font="700 17px "+F;g.fillText(even?"接頭這兩根中間，沒有篾條穿過":"每兩根中間，都有篾條穿過",528,H-22)}
}
