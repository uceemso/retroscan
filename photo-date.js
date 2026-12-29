/* Optional historical photo dates. All parsing and metadata writes run locally. */
const PhotoDate=(()=>{
'use strict';
const monthNames=[
 ['janvier','janv','january','jan'],['fevrier','fevr','february','feb'],['mars','march','mar'],['avril','avr','april','apr'],
 ['mai','may'],['juin','june','jun'],['juillet','juil','july','jul'],['aout','august','aug'],
 ['septembre','sept','september','sep'],['octobre','oct','october'],['novembre','nov','november'],['decembre','dec','december']
];
const monthIndex=new Map(monthNames.flatMap((names,i)=>names.map(name=>[name,i+1])));
const frUnits=['zero','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix sept','dix huit','dix neuf'];
const frWords=new Map(frUnits.map((word,n)=>[word,n]));frWords.set('une',1);frWords.set('premier',1);frWords.set('premiere',1);
for(let n=20;n<100;n++){
 let word;if(n<70){const tens=['','','vingt','trente','quarante','cinquante','soixante'][Math.floor(n/10)];word=tens+(n%10?' '+frUnits[n%10]:'')}
 else if(n<80)word='soixante '+frUnits[n-60];else word='quatre vingt'+(n>80?' '+frUnits[n-80]:'');frWords.set(word,n);
}
const enUnits=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const enOrdinals=['zeroth','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth'];
const enWords=new Map([...enUnits.map((word,n)=>[word,n]),...enOrdinals.map((word,n)=>[word,n])]);
const enTens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const enTensOrdinals=['','','twentieth','thirtieth','fortieth','fiftieth','sixtieth','seventieth','eightieth','ninetieth'];
for(let tens=2;tens<10;tens++){enWords.set(enTens[tens],tens*10);enWords.set(enTensOrdinals[tens],tens*10);for(let n=1;n<10;n++){enWords.set(enTens[tens]+' '+enUnits[n],tens*10+n);enWords.set(enTens[tens]+' '+enOrdinals[n],tens*10+n)}}
function normalized(value){return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[-‐‑–—]/g,' ').replace(/\bvingts\b/g,'vingt').replace(/\bcents\b/g,'cent').replace(/\b(?:et|and)\b/g,' ').replace(/\s+/g,' ').trim()}
function numberWords(value,words,thousandWord,hundredWord){
 const s=normalized(value);if(/^\d{1,4}$/.test(s))return Number(s);if(words.has(s))return words.get(s);
 const t=s.split(' '),thousand=t.indexOf(thousandWord),hundred=t.indexOf(hundredWord);
 if(thousand>=0){const left=thousand?numberWords(t.slice(0,thousand).join(' '),words,thousandWord,hundredWord):1,right=thousand===t.length-1?0:numberWords(t.slice(thousand+1).join(' '),words,thousandWord,hundredWord);return Number.isInteger(left)&&left>0&&left<10&&Number.isInteger(right)&&right>=0&&right<1000?left*1000+right:NaN}
 if(hundred>=0){const left=hundred?numberWords(t.slice(0,hundred).join(' '),words,thousandWord,hundredWord):1,right=hundred===t.length-1?0:numberWords(t.slice(hundred+1).join(' '),words,thousandWord,hundredWord);return Number.isInteger(left)&&left>0&&left<100&&Number.isInteger(right)&&right>=0&&right<100?left*100+right:NaN}
 return NaN;
}
function integer(value){const fr=numberWords(value,frWords,'mille','cent');return Number.isFinite(fr)?fr:numberWords(value,enWords,'thousand','hundred')}
function yearNumber(value){
 const plain=integer(value);if(plain>=1000&&plain<=9999)return plain;
 // Spoken English years: nineteen eighty-eight, twenty twenty-four, nineteen oh eight.
 const t=normalized(value).split(' '),head=enWords.get(t[0]);
 if(head>=10&&head<=99&&t.length>=2){let rest=t.slice(1),zero=rest[0]==='oh'||rest[0]==='zero';if(zero)rest=rest.slice(1);const tail=numberWords(rest.join(' '),enWords,'thousand','hundred');if(Number.isInteger(tail)&&tail>=0&&tail<100&&(tail>=10||zero))return head*100+tail}
 return NaN;
}
function validDate(year,month,day){if(!Number.isInteger(year)||year<1000||year>9999||!Number.isInteger(month)||month<1||month>12||!Number.isInteger(day)||day<1||day>31)return false;const date=new Date(Date.UTC(year,month-1,day,12));return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day}
function parse(value){
 const original=String(value||'').trim();if(!original)return null;
 const input=original.replace(/[.!?]+$/,'').trim();let year,month,day,order='written',ambiguousNumeric=false,m;
 if((m=input.match(/^(\d{4})[\s/.\-]+(\d{1,2})[\s/.\-]+(\d{1,2})$/))){[year,month,day]=m.slice(1).map(Number);order='year-first'}
 else if((m=input.match(/^(\d{4})(\d{2})(\d{2})$/))){[year,month,day]=m.slice(1).map(Number);order='year-first'}
 else if((m=input.match(/^(\d{1,2})[\s/.\-]+(\d{1,2})[\s/.\-]+(\d{4})$/))){
  const [a,b,y]=m.slice(1).map(Number);year=y;ambiguousNumeric=a<=12&&b<=12&&a!==b;
  if(a<=12&&b>12){month=a;day=b;order='month-first'}else{day=a;month=b;order='day-first'}
 }else{
  let text=normalized(input).replace(/\b(\d+)(?:st|nd|rd|th|er|ere|eme|e)(?=\b|[a-z])/g,'$1').replace(/(\d)([a-z])/g,'$1 $2').replace(/([a-z])(\d)/g,'$1 $2').replace(/[.,!?]/g,' ').replace(/\s+/g,' ').trim();
  text=text.replace(/^(?:date de la photo|photo du|prise le|photo date|taken on|on|le)\s+/,'').replace(/^(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s+/,'').replace(/^the\s+/,'');
  const parts=text.split(' '),positions=parts.map((p,i)=>monthIndex.has(p)?i:-1).filter(i=>i>=0);
  if(!positions.length)throw Error('Indique le jour, le mois et l’année. Exemples : « 1 mai 1988 », « 1 May 1988 », « May 1st, 1988 » ou « 1 05 1988 ».');
  const removeFillers=t=>t.filter(p=>!['the','of','de','du','en','in'].includes(p)),candidates=[];
  // « sept » can be the French day seven or a September abbreviation.
  for(const mi of positions){
   const candidateMonth=monthIndex.get(parts[mi]),before=removeFillers(parts.slice(0,mi)),after=removeFillers(parts.slice(mi+1));
   const add=(y,d)=>{if(validDate(y,candidateMonth,d)&&!candidates.some(c=>c.year===y&&c.month===candidateMonth&&c.day===d))candidates.push({year:y,month:candidateMonth,day:d})};
   if(mi>0){add(yearNumber(after.join(' ')),integer(before.join(' ')));add(yearNumber(before.join(' ')),integer(after.join(' ')))}
   else for(let split=1;split<after.length;split++)add(yearNumber(after.slice(split).join(' ')),integer(after.slice(0,split).join(' ')));
  }
  if(candidates.length!==1)throw Error('Date non reconnue ou impossible. Utilise un mois en français ou en anglais et une année complète, par exemple « May 1st, 1988 ».');
  ({year,month,day}=candidates[0]);
 }
 if(!validDate(year,month,day))throw Error('Cette date n’existe pas ou l’année est incomplète. Les dates chiffrées se lisent jour/mois/année, par exemple « 1 05 1988 ».');
 const instant=new Date(Date.UTC(year,month-1,day,12)),pad=n=>String(n).padStart(2,'0'),iso=`${year}-${pad(month)}-${pad(day)}`;
 return {year,month,day,iso,exif:`${year}:${pad(month)}:${pad(day)} 12:00:00`,label:new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(instant),time:instant.getTime(),order,ambiguousNumeric};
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
