const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const scope={Blob,Intl};vm.createContext(scope);vm.runInContext(fs.readFileSync(path.join(__dirname,'photo-date.js'),'utf8')+';this.api=PhotoDate;',scope);const api=scope.api;
(async()=>{
for(const input of ['premier mai 1988','le 1er mai 1988.','01/05/1988','1988-05-01','Premier mai mille neuf cent quatre-vingt-huit','1 mai dix-neuf cent quatre-vingt-huit'])assert.equal(api.parse(input).iso,'1988-05-01',input);
assert.equal(api.parse('vingt et un août deux mille un').iso,'2001-08-21');assert.equal(api.parse('31 décembre 1999').iso,'1999-12-31');assert.equal(api.parse('29/02/2000').iso,'2000-02-29');assert.equal(api.parse(''),null);
for(const input of ['31 avril 1988','29/02/1900','29/02/1987','1 mai 88','mai 1988','1988','13/13/1988','1 mai 1988 demain','1 mai <script>'])assert.throws(()=>api.parse(input),undefined,input);
const mayFirst=['1 May 1988','May 1st, 1988','May first nineteen eighty-eight','the first of May nineteen hundred and eighty eight','1Mai1988','1May1988','1 05 1988','1.05.1988','1988/05/01','19880501','le dimanche premier mai 1988','Sunday, May 1, 1988'];
for(const input of mayFirst)assert.equal(api.parse(input).iso,'1988-05-01',input);
for(const [input,iso] of [['May twenty-first two thousand and one','2001-05-21'],['21st August twenty twenty-four','2024-08-21'],['January first nineteen oh eight','1908-01-01'],['29 Feb. 2000','2000-02-29'],['12/31/1988','1988-12-31'],['1/13/1988','1988-01-13'],['13/05/1988','1988-05-13'],['05/01/1988','1988-01-05'],['1988 May 1','1988-05-01']])assert.equal(api.parse(input).iso,iso,input);
for(const input of ['April 31st, 1988','29 February 1900','May first 88','May 1988','1 May June 1988','May first nineteen','1 May 1988 tomorrow','02/30/1988'])assert.throws(()=>api.parse(input),undefined,input);
assert.equal(api.parse('05/01/1988').ambiguousNumeric,true);assert.equal(api.parse('01/05/1988').order,'day-first');assert.equal(api.parse('12/31/1988').order,'month-first');
for(const [input,iso] of [['sept mai 1988','1988-05-07'],['sept septembre 1988','1988-09-07'],['sept sept. 1988','1988-09-07']])assert.equal(api.parse(input).iso,iso,input);
const frenchMonths=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],englishMonths=['January','February','March','April','May','June','July','August','September','October','November','December'];
for(let i=0;i<12;i++)for(const input of ['7 '+frenchMonths[i]+' 1988','seven '+englishMonths[i]+' nineteen eighty-eight',englishMonths[i]+' 7th, 1988'])assert.equal(api.parse(input).iso,'1988-'+String(i+1).padStart(2,'0')+'-07',input);
const date=api.parse('premier mai 1988');assert.equal(date.exif,'1988:05:01 12:00:00');assert.equal(date.label,'1 mai 1988');
const JPEG='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDHooor6s+WP//Z',PNG='iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAIAAADkharWAAAAF0lEQVR4nGPUqNjHQApgIkn1qIYRpAEAPp8BdgSA+70AAAAASUVORK5CYII=';
for(const [type,base,extension] of [['image/jpeg',JPEG,'jpg'],['image/png',PNG,'png']]){
 const raw=Buffer.from(base,'base64'),original=new Blob([raw],{type});assert.equal(await api.embed(original,null),original);
 const dated=await api.embed(original,date),bytes=Buffer.from(await dated.arrayBuffer());assert.equal(dated.type,type);assert(bytes.includes(Buffer.from('1988:05:01 12:00:00\0')));assert(bytes.length>raw.length);
 if(extension==='jpg')assert(bytes.includes(Buffer.from('Exif\0\0')));else assert(bytes.includes(Buffer.from('eXIf')));
 if(process.argv[2]){fs.mkdirSync(process.argv[2],{recursive:true});fs.writeFileSync(path.join(process.argv[2],'before.'+extension),raw);fs.writeFileSync(path.join(process.argv[2],'dated.'+extension),bytes)}
}
assert.equal(api.crc32(Uint8Array.from(Buffer.from('123456789'))),0xcbf43926);
await assert.rejects(()=>api.embed(new Blob(['bad'],{type:'image/jpeg'}),date));await assert.rejects(()=>api.embed(new Blob(['bad'],{type:'image/png'}),date));
console.log('PASS: French and English dictated and typed dates, numeric formats and explicit ambiguity, complete spoken years, leap years, invalid dates, JPEG/PNG metadata and untouched blank-date exports');
})();
