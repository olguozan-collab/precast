/* DWG föylerini tarayıcıda okur (LibreDWG, GPL-3.0: github.com/mlightcad/libredwg-web) ve eleman satırları döndürür. */
import { Dwg_File_Type, LibreDwg } from "./lib/libredwg-web.js";
import { clean, satirlar } from "./foyoku.js";
let lib=null;
function yazilar(buf){
 const d=lib.dwg_read_data(buf,Dwg_File_Type.DWG);
 if(!d)throw new Error("okunamadı");
 let db;try{db=lib.convert(d)}finally{lib.dwg_free(d)}
 const blocks={};for(const b of db.tables?.BLOCK_RECORD?.entries||[])blocks[b.name]=b;
 const out=[];
 const walk=(ents,tf,depth)=>{for(const e of ents||[]){
  let p,t;
  if(e.type==="TEXT"){t=e.text;p=e.startPoint}
  else if(e.type==="MTEXT"){t=e.text;p=e.insertionPoint}
  else if(e.type==="INSERT"){
   for(const a of e.attribs||[]){const tx=a.text||{};const s=clean(tx.text);if(s&&tx.startPoint)out.push({t:s,...tf(tx.startPoint)})}
   const b=blocks[e.name];
   if(b&&depth<4&&b.entities?.length){const ip=e.insertionPoint,sx=e.xScale||1,sy=e.yScale||1,r=e.rotation||0,c=Math.cos(r),s=Math.sin(r);
    walk(b.entities,q=>{const x=q.x*sx,y=q.y*sy;return tf({x:ip.x+x*c-y*s,y:ip.y+x*s+y*c})},depth+1)}
   continue}
  else continue;
  const s=clean(t);if(s&&p)out.push({t:s,...tf(p)})}};
 walk(db.entities,p=>({x:p.x,y:p.y}),0);
 return out}
self.onmessage=async ev=>{
 const files=ev.data.files;
 try{
  if(!lib){self.postMessage({tip:"durum",m:"yukle"});lib=await LibreDwg.create()}
  const okunan=[],hatali=[];
  for(let i=0;i<files.length;i++){
   const f=files[i];self.postMessage({tip:"durum",m:"oku",i:i+1,n:files.length,ad:f.ad});
   try{const T=yazilar(f.buf);okunan.push({ad:f.ad,T})}catch(e){hatali.push(f.ad)}}
  const rows=satirlar(okunan);
  const say={};for(const r of rows)say[r.dosya]=(say[r.dosya]||0)+1;
  self.postMessage({tip:"bitti",rows,hatali,bos:okunan.filter(o=>!say[o.ad]).map(o=>o.ad)});
 }catch(e){self.postMessage({tip:"hata",m:String(e&&e.message||e)})}
};
