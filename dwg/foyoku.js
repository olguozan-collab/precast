/* Föy (DWG) okuma kuralları: antet bloğundaki ELEMAN ADI, ELEMAN BOYUTLARI, BENZER ADET, BETON, AĞIRLIK
   alanlarını bulur ve eleman satırlarına çevirir. Tarayıcı (worker) ve node içinde aynı kod çalışır. */
const LAB={ad:/^ELEMAN ADI\s*:?$/i,boy:/^ELEMAN BOYUT(LARI)?\s*:?$/i,adet:/^BENZER ADET\s*:?$/i,beton:/^BETON\s*\(m.?\)\s*:?$/i,ton:/^AĞIRLIK\s*\(ton\)\s*:?$/i,pafta:/^PAFTA ADI\s*:?$/i};
const isLab=s=>Object.values(LAB).some(R=>R.test(s));
export function clean(t){return String(t||"").replace(/\\[A-Za-z][^;\\]*;/g,"").replace(/\\P/g," ").replace(/[{}]/g,"").replace(/%%[Uu]/g,"").replace(/%%[cC]/g,"Ø").replace(/\s+/g," ").trim()}
/* Antet blokları: her "ELEMAN ADI" etiketi bir antettir; diğer etiketler en yakın olanlardır, değer etiketin sağındaki ilk yazıdır. */
export function antetler(T){
 const L={};for(const k in LAB)L[k]=T.filter(t=>LAB[k].test(t.t));
 const out=[];
 for(const a of L.ad){
  const near=k=>L[k].map(t=>({t,d:Math.hypot(t.x-a.x,t.y-a.y)})).sort((p,q)=>p.d-q.d)[0];
  const nb=near("boy");const sp=nb?(Math.abs(nb.t.y-a.y)||nb.d):30;
  const r={};
  for(const k in LAB){const l=k==="ad"?{t:a,d:0}:near(k);if(!l||l.d>sp*8)continue;
   const c=T.filter(t=>t!==l.t&&t.x>l.t.x+sp*0.3&&Math.abs(t.y-l.t.y)<sp*0.35&&t.x-l.t.x<sp*8&&!isLab(t.t)).sort((p,q)=>p.x-q.x)[0];
   if(c)r[k]=c.t}
  if(r.ad)out.push(r)}
 return out}
const TIPK=[["RS","Kolon"],["KCP","Düz Cephe"],["CP","Düz Cephe"],["CM","Çatı Makası"],["AK","Aşık Kirişi"],["OK","Oluk Kirişi"],["DP","TT Plak"],["TT","TT Plak"],["DK","Düz Kiriş"],["LK","L Kiriş"],["TK","T Kiriş"],["CK","Düz Kiriş"],["KK","Kren Kirişi"],["S","Kolon"],["K","Düz Kiriş"]];
const PAF=[[/AŞIK|ASIK/i,"Aşık Kirişi"],[/OLUK/i,"Oluk Kirişi"],[/MAKAS/i,"Çatı Makası"],[/TT|DÖŞEME/i,"TT Plak"],[/KREN/i,"Kren Kirişi"],[/CEPHE/i,"Düz Cephe"],[/KOLON/i,"Kolon"],[/KİRİŞ|KIRIS/i,"Düz Kiriş"]];
export function tipBul(poz,boyut,pafta,dosya){
 const b=boyut||"";
 if(/\(L\)|\bL$/.test(b)&&/\+/.test(b))return "L Kiriş";
 if(/\(T\)/.test(b)&&/\dx\d.*\+.*x.*\/\d/.test(b))return "T Kiriş";
 if(/\bTT\b/i.test(b))return "TT Plak";
 if(/Nervürlü/i.test(b))return "Nervürlü Cephe";
 if(/Cephe/i.test(b))return "Düz Cephe";
 if(/\(?U\)?\s*$/.test(b)&&/^\s*\d+\s*\/\s*\d+\s*x/.test(b))return "Oluk Kirişi";
 if(/^\s*\d+\s*-\s*\d+\s*\/\s*\d+\s*x/.test(b))return "Aşık Kirişi";
 const p=String(poz||"").toUpperCase().replace(/^\W+/,"");
 for(const [k,t] of TIPK)if(p.startsWith(k)&&!/^[A-Z]/.test(p.slice(k.length,k.length+1)||"0"))return t;
 for(const [k,t] of TIPK)if(p.startsWith(k))return t;
 for(const [R,t] of PAF)if(R.test(pafta||""))return t;
 const m=String(dosya||"").match(/-(KLN|KRS|ASK|OLK|MKS|DSM|CPH)-/);
 return m?{KLN:"Kolon",KRS:"Düz Kiriş",ASK:"Aşık Kirişi",OLK:"Oluk Kirişi",MKS:"Çatı Makası",DSM:"TT Plak",CPH:"Düz Cephe"}[m[1]]:"Diğer"}
const n=s=>parseFloat(String(s).replace(",","."));
const f2=x=>+(+x).toFixed(3);
const kx=(a,b)=>`${f2(a)}x${f2(b)}`;
/* Boyut yazısından kesit adı ve boy (m). Boylar föyde cm yazılır. */
export function boyutCoz(tip,s){
 s=String(s||"");let m;
 const N=(s.match(/\d+(?:[.,]\d+)?/g)||[]).map(n);
 if(tip==="TT Plak"){
  if(m=s.match(/\((\d+)\s*\+\s*(\d+)\)\s*x\s*\(\s*([\d.,]+)\s*[x*]\s*([\d.,]+)\s*\)/i))return {kesit:`${m[1]}+${m[2]}`,boy:n(m[4])/100};
  if(m=s.match(/^\s*([\d.,]+)\s*x\s*([\d.,]+)\s*x\s*([\d.,]+)\s*\/\s*(\d+)/))return {kesit:`${m[4]}+${f2(n(m[1]))}`,boy:n(m[3])/100};
 }
 if(tip==="Düz Cephe"||tip==="Nervürlü Cephe"){
  if(m=s.match(/\((\d+)\s*\+\s*(\d+)\)\s*x\s*\(\s*([\d.,]+)\s*[x*]\s*([\d.,]+)\s*\)/))return {kesit:`${m[1]}+${m[2]}`,boy:n(m[4])/100};
  if(m=s.match(/^\s*([\d.,]+)\s*x\s*([\d.,]+)\s*x\s*([\d.,]+)/))return {kesit:`${f2(n(m[1]))}`,boy:Math.max(n(m[2]),n(m[3]))/100};
 }
 if(m=s.match(/^\s*(\d+(?:[.,]\d+)?)\s*-\s*\d+(?:[.,]\d+)?\s*\/\s*(\d+(?:[.,]\d+)?)\s*x\s*(\d+(?:[.,]\d+)?)/))return {kesit:kx(n(m[1]),n(m[2])),boy:n(m[3])/100};
 if(N.length<2)return {kesit:"",boy:null};
 const esik=tip==="Çatı Makası"?600:250;
 let bi=-1;N.forEach((v,i)=>{if(v>=esik&&(bi<0||v>N[bi]))bi=i});
 const rest=N.filter((_,i)=>i!==bi);
 return {kesit:rest.length>=2?kx(rest[0],rest[1]):"",boy:bi>=0?N[bi]/100:null}}
/* Dosya adındaki revizyon (R06 gibi) ile aynı pozun en yeni föyü seçilir. */
const rev=f=>{const m=String(f).match(/-R(\d+)/i);return m?+m[1]:0};
export function satirlar(dosyalar){
 const by=new Map();
 for(const {ad:dosya,T} of dosyalar){
  for(const a of antetler(T)){
   const poz=clean(a.ad).replace(/\s+/g,"");if(!poz||!/[A-Za-z]/.test(poz))continue;
   const tip=tipBul(poz,a.boy,a.pafta,dosya);
   const {kesit,boy}=boyutCoz(tip,a.boy);
   const adet=parseInt(String(a.adet||"").replace(/\D+/g,""))||null;
   const hac=n(String(a.beton||"").replace(/[^\d.,]/g,""));
   const ton=n(String(a.ton||"").replace(/[^\d.,]/g,""));
   const r={poz,tip,kesit,boy:boy&&isFinite(boy)?+boy.toFixed(3):null,adet,hacim:isFinite(hac)&&hac>0?hac:null,ton:isFinite(ton)?ton:null,boyut:a.boy||"",dosya,rev:rev(dosya)};
   const o=by.get(poz);
   if(!o||r.rev>o.rev||(r.rev===o.rev&&!o.boy&&r.boy))by.set(poz,r)}}
 return [...by.values()]}
