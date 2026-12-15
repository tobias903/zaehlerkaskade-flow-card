/* v1.2.1 zaehlerkaskade-flow-card: animierter Stromfluss fuer die Zaehlerkaskade (Netz > Z1 > WP / Z2 > Haus) */
(()=>{
const NS="http://www.w3.org/2000/svg";
const C={grid:"#5aa9ff",pv:"#ffc542",bat:"#3ddc97",wp:"#ff8a3d",eg:"#e6d65a",og:"#b57bff",allg:"#e46fb5",wb:"#4fd6d0"};
const P_WIDE={netz:[80,260],z1:[230,260],hub:[470,260],pv:[470,110],bat:[330,110],wp:[230,500],eg:[760,80],og:[760,225],allg:[760,380],wb:[760,535]};
const P_COMPACT={netz:[260,120],z1:[260,235],wp:[440,235],hub:[260,390],pv:[90,310],bat:[90,490],eg:[70,650],og:[190,650],allg:[310,650],wb:[430,650]};
let P=P_WIDE,COMPACT=false;
let svg;
function el(n,a={},p=svg){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}
const fmt=w=>{w=Math.abs(w);return w>=1000?(w/1000).toFixed(1).replace(".",",")+" kW":Math.round(w)+" W"};
function curve(a,b){const [x1,y1]=P[a],[x2,y2]=P[b];
 if(Math.abs(y1-y2)<4)return `M${x1},${y1} L${x2},${y2}`;
 if(Math.abs(x1-x2)<4)return `M${x1},${y1} L${x2},${y2}`;
 if(Math.abs(y2-y1)>Math.abs(x2-x1)){const my=(y1+y2)/2;return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
 const mx=(x1+x2)/2; return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
function reverse(a,b){return curve(b,a)}
function draw(s){
 svg.innerHTML="";svg.setAttribute("viewBox",COMPACT?"0 0 520 770":"0 0 860 640");
 const load=s.eg+s.og+s.allg+s.wb;
 const z2=s.z2!==undefined?s.z2:load-s.pv-s.bat;
 const z1=s.z1!==undefined?s.z1:z2+s.wp;
 const defs=el("defs");
 const f=el("filter",{id:"g",x:"-50%",y:"-50%",width:"200%",height:"200%"},defs);
 el("feGaussianBlur",{stdDeviation:"3.2",result:"b"},f);
 const m=el("feMerge",{},f);el("feMergeNode",{in:"b"},m);el("feMergeNode",{in:"SourceGraphic"},m);
 // Zonen
 // Flüsse: [von,nach,Watt (+ in Richtung von→nach), Farbe]
 const flows=[
  ["netz","z1",z1,z1>=0?C.grid:C.pv],
  ["z1","wp",s.wp,C.wp],
  ["z1","hub",z2,z2>=0?C.grid:C.pv],
  ["pv","hub",s.pv,C.pv],
  ["bat","hub",s.bat,C.bat],
  ["hub","eg",s.eg,C.eg],["hub","og",s.og,C.og],["hub","allg",s.allg,C.allg],["hub","wb",s.wb,C.wb]];
 flows.forEach(([a,b,w,col])=>{
  const d=w>=0?curve(a,b):reverse(a,b);
  el("path",{d:curve(a,b),fill:"none",stroke:"rgba(255,255,255,.10)","stroke-width":6,"stroke-linecap":"round"});
  const aw=Math.abs(w); if(aw<20)return;
  el("path",{d,fill:"none",stroke:col,"stroke-width":2.2,opacity:.55,filter:"url(#g)"});
  const n=Math.min(9,Math.max(1,Math.round(aw/700)+1));
  const dur=Math.max(1.6,6-aw/2200);
  const r=2.6+Math.min(2.4,aw/4000);
  for(let i=0;i<n;i++){
   const c=el("circle",{r,fill:col,filter:"url(#g)"});
   const am=el("animateMotion",{dur:dur+"s",repeatCount:"indefinite",begin:(-dur*i/n)+"s",path:d},c);
  }
 });
 // Knoten
 const node=(k,icon,label,val,col,sub)=>{
  const g=el("g",{class:"node",transform:`translate(${P[k][0]},${P[k][1]})`});
  el("circle",{r:46,class:"base"},g);
  el("circle",{r:46,class:"tint"},g);
  el("circle",{r:46,class:"ring",stroke:col,fill:"none",filter:"url(#g)",opacity:.9},g);
  if(icon=="EG"||icon=="OG"){const ig=el("g",{transform:"translate(-15,-30) scale(1.25)"},g);
   const fy=icon=="EG"?16:11.5;
   el("rect",{x:5,y:fy,width:14,height:4.5,fill:col,opacity:.75,filter:"url(#g)"},ig);
   el("path",{d:"M3 7l9-5 9 5M5 7v14h14V7M5 11.5h14M5 16h14M5 21h14",class:"ico2",stroke:col,transform:"translate(3,0)"},ig).setAttribute("transform","translate(0,0)");
   ig.setAttribute("transform","translate(-12.5,-29) scale(1.04)");
   ig.lastChild.setAttribute("stroke-width","1.4");
  } else if(icon.length<=2){const t=el("text",{y:-6,class:"tag",fill:col},g);t.textContent=icon;t.style.fill=col}
  else{const ig=el("g",{transform:"translate(-11,-26) scale(0.92)"},g);
   el("path",{d:icon,class:"ico2",stroke:col},ig)}
  el("text",{y:16,class:"val"},g).textContent=val;
  const up=(COMPACT?["netz","pv","bat"]:["pv","bat"]).includes(k);
  const side=COMPACT&&k=="hub";
  if(side){const t=el("text",{x:58,y:-2,class:"lbl"},g);t.textContent=label;t.style.textAnchor="start";
   if(sub){const u=el("text",{x:58,y:14,class:"lbl"},g);u.textContent=sub;u.style.textAnchor="start";u.style.fill=col}}
  else{el("text",{y:up?-76:66,class:"lbl"},g).textContent=label;
  if(sub){const u=el("text",{y:up?-60:82,class:"lbl"},g);u.textContent=sub;u.style.fill=col}}
 };
 const dirTxt=w=>w>=20?"Bezug":w<=-20?"Einspeisung":"";
 node("netz","M12 2v20M7 22l5-20 5 20M8 9h8M9.5 14.5h5M4 6h16","Netz",fmt(z1),z1>=0?C.grid:C.pv,dirTxt(z1));
 const jg=el("g",{transform:`translate(${P.z1[0]},${P.z1[1]})`});
 el("circle",{r:6,fill:"#0d1430",stroke:C.grid,"stroke-width":2},jg);
 node("hub","M3 12l9-8 9 8M5.5 10.5V21h13V10.5M10 21v-6h4v6","Haus",fmt(load),"#cfd8ff","Verbrauch");
 node("pv","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8","PV",fmt(s.pv),C.pv);
 node("bat","M5 7h12v10H5zM17 10h2.5v4H17zM8 10v4M11 10v4","Batterie "+s.soc+" %",fmt(s.bat),C.bat,s.bat>20?"entlädt":s.bat<-20?"lädt":"");
 node("wp","M4 5h16v14H4zM12 12m-3.5 0a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M12 8.5v7M8.5 12h7","Wärmepumpe",fmt(s.wp),C.wp,"eigener Tarif");
 node("eg","EG","EG",fmt(s.eg),C.eg);
 node("og","OG","OG",fmt(s.og),C.og);
 node("allg","M13 2L5 13h6l-1 9 8-11h-6z","Allgemein",fmt(s.allg),C.allg);
 node("wb","M8 2v5M16 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5","Wallboxen",fmt(s.wb),C.wb,"Alfen + Wattpilot");
}

const DEF={z1:"sensor.sm_all_total_active_power",z2:"sensor.solarnet_leistung_netzbezug",z2_out:"sensor.solarnet_leistung_netzeinspeisung",wp:"sensor.current_power_wp",
 eg:"sensor.sm_eg_total_active_power",og:"sensor.sm_og_total_active_power",allg:"sensor.current_power_allgemeinstrom",
 home_wo_wb:"sensor.current_power_home_wo_wb",pv:"sensor.solarnet_pv_leistung",bat:"sensor.solarnet_leistung_von_der_batterie",
 soc:"sensor.byd_battery_box_premium_hv_ladezustand",wb:"sensor.wallboxes_power_charging"};
class ZaehlerkaskadeFlowCard extends HTMLElement{
 setConfig(c){this._c={...DEF,...(c.entities||{})};this._title=c.title||"";
  if(!this._root){this._root=this.attachShadow({mode:"open"});
   this._root.innerHTML=`<style>
:host{display:block}
.card.glass .node .lbl{stroke:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.65))}
.card.glass{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));backdrop-filter:blur(18px)}.card{border:1px solid rgba(255,255,255,.14);border-radius:24px;background:linear-gradient(160deg,#16213f,#0d1430);padding:10px;--tx:#e8ecf6;--mut:#8f9ab5}
svg{width:100%;height:auto;display:block}
.node .ring{stroke-width:2}.node .base{fill:#111a35}.node .tint{fill:rgba(255,255,255,.05)}.node .ico2{fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.node .tag{font-size:19px;font-weight:600;letter-spacing:.04em}
.node text{fill:var(--tx);text-anchor:middle}
.node .val{font-size:18px;font-weight:700}
.node .lbl{font-size:13.5px;font-weight:500;fill:#dbe3f5;paint-order:stroke;stroke:#0d1430;stroke-width:6px;stroke-linejoin:round}
.node .ico{font-size:22px}
</style><div class="card ${c.glass?"glass":""}"><svg viewBox="0 0 860 640"></svg></div>`;
   svg=this._svg=this._root.querySelector("svg");
   new ResizeObserver(()=>{const w=this.clientWidth;if(!w)return;const cm=w<640;if(cm!==this._cm){this._cm=cm;this._sig=null;if(this._last)this._render()}}).observe(this);}}
 set hass(h){const c=this._c;const v=k=>{const e=c[k]&&h.states[c[k]];const n=e?parseFloat(e.state):NaN;return isNaN(n)?0:n};
  const z2=v("z2")-v("z2_out"),pv=Math.max(0,v("pv")),bat=v("bat");
  const eg=Math.max(0,v("eg")),og=Math.max(0,v("og")),allg=Math.max(0,v("allg"));
  const home=c.home_wo_wb?v("home_wo_wb"):eg+og+allg;
  const wb=c.wb?Math.max(0,v("wb")):Math.max(0,z2+pv+bat-home);
  const s={pv,bat,eg,og,allg,wb,wp:Math.max(0,v("wp")),soc:Math.round(v("soc"))};
  const sig=[pv,bat,eg,og,allg,wb,s.wp,z2,v("z1"),s.soc].map(x=>Math.round(x/40)).join("|");
  if(sig===this._sig)return;this._sig=sig;
  s.z2=z2;s.z1=v("z1");this._last=s;this._render()}
 _render(){svg=this._svg;COMPACT=!!this._cm;P=COMPACT?P_COMPACT:P_WIDE;draw(this._last)}
 getCardSize(){return 7}
 static getStubConfig(){return{}}
}
customElements.define("zaehlerkaskade-flow-card",ZaehlerkaskadeFlowCard);
window.customCards=window.customCards||[];
console.info("%c ZAEHLERKASKADE-FLOW-CARD %c v1.2.1","color:#fff;background:#3b82f6","");
window.customCards.push({type:"zaehlerkaskade-flow-card",name:"Zaehlerkaskade Stromfluss"});
})();
