const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const scope={Blob,Intl};vm.createContext(scope);vm.runInContext(fs.readFileSync(path.join(__dirname,'photo-date.js'),'utf8')+';this.api=PhotoDate;',scope);const api=scope.api;
(async()=>{
for(const input of ['premier mai 1988','le 1er mai 1988.','01/05/1988','1988-05-01','Premier mai mille neuf cent quatre-vingt-huit','1 mai dix-neuf cent quatre-vingt-huit'])assert.equal(api.parse(input).iso,'1988-05-01',input);
assert.equal(api.parse('vingt et un août deux mille un').iso,'2001-08-21');assert.equal(api.parse('31 décembre 1999').iso,'1999-12-31');assert.equal(api.parse('29/02/2000').iso,'2000-02-29');assert.equal(api.parse(''),null);
for(const input of ['31 avril 1988','29/02/1900','29/02/1987','1 mai 88','mai 1988','1988','1/13/1988','1 mai 1988 demain','1 mai <script>'])assert.throws(()=>api.parse(input),undefined,input);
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
console.log('PASS: French dictated and typed dates, complete spoken years, leap years, invalid dates, JPEG/PNG metadata and untouched blank-date exports');
})();
