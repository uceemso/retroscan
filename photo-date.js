/* Optional historical photo dates. All parsing and metadata writes run locally. */
const PhotoDate=(()=>{
'use strict';
const months=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
const units=['zero','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix sept','dix huit','dix neuf'];
const words=new Map(units.map((word,n)=>[word,n]));words.set('une',1);words.set('premier',1);words.set('premiere',1);
for(let n=20;n<100;n++){
 let word;
 if(n<70){const tens=['','','vingt','trente','quarante','cinquante','soixante'][Math.floor(n/10)];word=tens+(n%10?' '+units[n%10]:'')}
 else if(n<80)word='soixante '+units[n-60];
 else word='quatre vingt'+(n>80?' '+units[n-80]:'');
 words.set(word,n);
}
function normalized(value){return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[-‐‑–]/g,' ').replace(/\bvingts\b/g,'vingt').replace(/\bcents\b/g,'cent').replace(/\bet\b/g,' ').replace(/\s+/g,' ').trim()}
function integer(value){
 const s=normalized(value);if(/^\d{1,4}$/.test(s))return Number(s);if(words.has(s))return words.get(s);
 const t=s.split(' '),thousand=t.indexOf('mille'),hundred=t.indexOf('cent');
 if(thousand>=0){const left=thousand?integer(t.slice(0,thousand).join(' ')):1,right=thousand===t.length-1?0:integer(t.slice(thousand+1).join(' '));return Number.isInteger(left)&&left>0&&left<10&&Number.isInteger(right)&&right>=0&&right<1000?left*1000+right:NaN}
 if(hundred>=0){const left=hundred?integer(t.slice(0,hundred).join(' ')):1,right=hundred===t.length-1?0:integer(t.slice(hundred+1).join(' '));return Number.isInteger(left)&&left>0&&left<100&&Number.isInteger(right)&&right>=0&&right<100?left*100+right:NaN}
 return NaN;
}
function parse(value){
 const original=String(value||'').trim();if(!original)return null;
 let year,month,day,m=original.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
 if(m)[year,month,day]=m.slice(1).map(Number);
 else if((m=original.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/)))[day,month,year]=m.slice(1).map(Number);
 else{
  const text=normalized(original.replace(/[.,!?]+$/,'' )).replace(/^(?:le|date de la photo|photo du|prise le)\s+/, '').replace(/\b1(?:er|ere)\b/g,'premier');
  const parts=text.split(' '),mi=parts.findIndex(p=>months.includes(p));
  if(mi<1||mi===parts.length-1)throw Error('Indique le jour, le mois et une année à quatre chiffres, par exemple « premier mai 1988 ».');
  day=integer(parts.slice(0,mi).join(' '));month=months.indexOf(parts[mi])+1;year=integer(parts.slice(mi+1).join(' '));
 }
 if(!Number.isInteger(year)||year<1000||year>9999||!Number.isInteger(month)||month<1||month>12||!Number.isInteger(day)||day<1||day>31)throw Error('Date non reconnue. Exemple : « premier mai 1988 » ou « 01/05/1988 ».');
 const instant=new Date(Date.UTC(year,month-1,day,12));
 if(instant.getUTCFullYear()!==year||instant.getUTCMonth()!==month-1||instant.getUTCDate()!==day)throw Error('Cette date n’existe pas. Vérifie le jour et le mois.');
 const pad=n=>String(n).padStart(2,'0'),iso=`${year}-${pad(month)}-${pad(day)}`;
 return {year,month,day,iso,exif:`${year}:${pad(month)}:${pad(day)} 12:00:00`,label:new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(instant),time:instant.getTime()};
}
const ascii=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
function tiff(date){
 // One timestamp shared by DateTime, DateTimeOriginal and DateTimeDigitized.
 const bytes=new Uint8Array(112),v=new DataView(bytes.buffer);bytes.set([73,73,42,0]);v.setUint32(4,8,true);v.setUint16(8,3,true);
 function entry(at,tag,type,count,value){v.setUint16(at,tag,true);v.setUint16(at+2,type,true);v.setUint32(at+4,count,true);v.setUint32(at+8,value,true)}
 entry(10,0x0112,3,1,1);entry(22,0x0132,2,20,92);entry(34,0x8769,4,1,50);v.setUint16(50,3,true);
 // ExifVersion is four inline bytes, not a pointer.
 entry(52,0x9000,7,4,0);bytes.set(ascii('0232'),60);
 entry(64,0x9003,2,20,92);entry(76,0x9004,2,20,92);bytes.set(ascii(date.exif+'\0'),92);return bytes;
}
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function chunk(type,data){const out=new Uint8Array(data.length+12),v=new DataView(out.buffer);v.setUint32(0,data.length);out.set(ascii(type),4);out.set(data,8);v.setUint32(out.length-4,crc32(out.subarray(4,out.length-4)));return out}
async function embed(blob,date){
 if(!date)return blob;
 const bytes=new Uint8Array(await blob.arrayBuffer()),metadata=tiff(date);
 if(blob.type==='image/jpeg'){
  if(bytes[0]!==255||bytes[1]!==216)throw Error('JPEG invalide : date non inscrite.');
  const exif=new Uint8Array(metadata.length+10),v=new DataView(exif.buffer);exif.set([255,225]);v.setUint16(2,metadata.length+8);exif.set(ascii('Exif\0\0'),4);exif.set(metadata,10);
  let position=2;
  if(bytes.length>6&&bytes[2]===255&&bytes[3]===224){const length=bytes[4]*256+bytes[5];if(length<2||4+length>bytes.length)throw Error('En-tête JPEG invalide.');position=4+length}
  // Canvas exports have no EXIF block. Do not copy metadata from the source photo.
  return new Blob([bytes.subarray(0,position),exif,bytes.subarray(position)],{type:blob.type});
 }
 if(blob.type==='image/png'){
  const signature=[137,80,78,71,13,10,26,10];if(!signature.every((b,i)=>bytes[i]===b))throw Error('PNG invalide : date non inscrite.');
  const v=new DataView(bytes.buffer),parts=[bytes.subarray(0,8)];let p=8,inserted=false,ended=false;
  while(p+12<=bytes.length){const size=v.getUint32(p),end=p+size+12;if(end>bytes.length)throw Error('Bloc PNG invalide.');const name=String.fromCharCode(...bytes.subarray(p+4,p+8));
   if(name!=='eXIf')parts.push(bytes.subarray(p,end));
   if(name==='IHDR'){parts.push(chunk('eXIf',metadata));inserted=true}
   p=end;if(name==='IEND'){ended=true;break}
  }
  if(!inserted||!ended)throw Error('Structure PNG invalide.');return new Blob(parts,{type:blob.type});
 }
 throw Error('Format non compatible avec la date de prise de vue.');
}
return Object.freeze({parse,embed,tiff,crc32});
})();
