const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* 話語 */
WORDS.forEach(w=>{
  const a=el("article","say");const h=el("h3");w.say.match(/[^，。]+[，。]?/g).forEach(s=>h.append(el("span","",s)));const d=el("div");d.append(el("p","",w.text),el("p","by",w.who));a.append(h,d);
  $("#says").append(a);
});

/* 年表 */
YEARS.forEach(y=>{const l=el("li");l.append(el("b","",y.y),el("span","who "+y.who,y.who),el("p","",y.t));$("#tl").append(l)});

/* 導覽目前位置 */
const links=[...document.querySelectorAll("nav a")];
const bar=$("nav"),secs=[...document.querySelectorAll("main section")];
function where(){
  const h=bar.offsetHeight;document.documentElement.style.scrollPaddingTop=h-1+"px";
  let now="";secs.forEach(s=>{if(s.getBoundingClientRect().top<=h+innerHeight*.25)now="#"+s.id});
  links.forEach(a=>a.classList.toggle("on",a.hash===now));
}
addEventListener("scroll",where,{passive:true});addEventListener("resize",where);where();
