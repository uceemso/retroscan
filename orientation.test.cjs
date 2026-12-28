const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const scope={atob,setTimeout,Uint8Array,Int8Array,Float32Array,DataView,ArrayBuffer};vm.createContext(scope);vm.runInContext(fs.readFileSync(path.join(__dirname,'face-detector.js'),'utf8')+'\nthis.detector=RetroFace;',scope);const api=scope.detector;
const face=score=>[70,70,60,score];
assert.equal(api.chooseOrientation([[],[],[],[face(30)]]).turns,3);
assert.equal(api.chooseOrientation([[face(30)],[],[],[]]).turns,0);
assert.equal(api.chooseOrientation([[face(30)],[],[face(28)],[]]).certain,false);
assert.equal(api.chooseOrientation([[],[],[],[]]).certain,false);
assert.equal(api.chooseOrientation([[],[face(19)],[],[]]).certain,false);
let p=Uint8Array.from([1,2,3,4,5,6]),w=3,h=2;for(let i=0;i<4;i++){p=api.rotateGray(p,w,h);[w,h]=[h,w];if(!i)assert.deepEqual([...p],[4,1,5,2,6,3])}assert.deepEqual([...p],[1,2,3,4,5,6]);
const blank=new Uint8Array(280*420).fill(128);assert.equal(api.detectGray(blank,280,420).length,0);
if(process.argv[2]){let pixels=new Uint8Array(fs.readFileSync(process.argv[2]));w=280;h=420;const results=[];for(let i=0;i<4;i++){results.push(api.detectGray(pixels,w,h));pixels=api.rotateGray(pixels,w,h);[w,h]=[h,w]}const result=api.chooseOrientation(results);assert.equal(result.certain,true);assert.equal(result.turns,3);console.log('PASS: local private sample detected clockwise 270°, no sample embedded in repository')}
console.log('PASS: confident, ambiguous, low-score and no-face choices; all four rotations; real model on blank input');

assert.equal(api.confirmOrientations([{certain:true,turns:3},{certain:true,turns:3}]).turns,3);assert.equal(api.confirmOrientations([{certain:true,turns:3},{certain:false,turns:0}]).certain,false);assert.equal(api.confirmOrientations([{certain:true,turns:3},{certain:true,turns:1}]).certain,false);console.log('PASS: two-size confirmation, single-size rejection, conflicting-size rejection');
