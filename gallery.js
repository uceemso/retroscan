/* Session-only gallery. Original files and processed images never leave this device. */
const RetroGallery=(()=>{
'use strict';
function selection(items){return items.filter(item=>item.state==='ready'&&item.selected)}
function mount({process,onEnter=()=>{}}){
  const $=id=>document.getElementById(id),items=[];let serial=0,running=false,sharing=false;
  const api={active:false,hasItems:()=>items.length>0,add,save,refreshAction};
  function tell(text,error=false){$('galleryMessage').textContent=text;$('galleryMessage').classList.toggle('error',error)}
  function refreshAction(){
    const chosen=selection(items),ready=items.filter(i=>i.state==='ready'),pending=items.filter(i=>i.state==='queued'||i.state==='processing');
    $('galleryCount').textContent=ready.length+' prête'+(ready.length>1?'s':'')+' · '+chosen.length+' sélectionnée'+(chosen.length>1?'s':'');
    $('galleryProgress').textContent=pending.length?'Traitement automatique : '+ready.length+' prête'+(ready.length>1?'s':'')+' · '+pending.length+' restante'+(pending.length>1?'s':''):'Traitement terminé'+(items.some(i=>i.state==='error')?' · Certaines images n’ont pas pu être traitées.':'.');
    $('selectGallery').disabled=ready.length===0||sharing;
    $('selectGallery').textContent=ready.length&&ready.length===chosen.length?'Tout désélectionner':'Tout sélectionner';
    if(!api.active)return;
    $('nextStep').hidden=false;$('continueBtn').dataset.step='gallery';
    $('continueBtn').disabled=running||sharing||chosen.length===0;
    $('continueBtn').textContent=sharing?'Feuille de partage ouverte…':running?'Traitement des photos…':chosen.length?'Enregistrer '+chosen.length+' photo'+(chosen.length>1?'s':'')+' dans Photos…':'Sélectionne des photos';
    $('nextHint').textContent=running?'Les photos apparaissent au fur et à mesure':'Sur iPhone : choisis « Enregistrer les images »';
  }
  function render(item){
    const card=item.card;card.classList.toggle('is-selected',item.selected);
    item.check.disabled=item.state!=='ready'||sharing;item.check.checked=item.selected;
    item.remove.disabled=running||sharing;item.rotate.disabled=item.state!=='ready'||running||sharing;
    if(item.state==='ready'){
      if(item.image.src!==item.thumbURL)item.image.src=item.thumbURL;
      item.image.hidden=false;item.placeholder.hidden=true;
      item.info.textContent=`${item.width} × ${item.height} · ${(item.width*item.height/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})} Mpx`;
      item.note.textContent=(item.cropped?'Recadrée':'Cadre complet conservé')+' · '+(item.oriented?'Sens automatique':item.manual?'Sens ajusté':'Sens à vérifier');
      item.note.classList.toggle('error',!item.cropped||(!item.oriented&&!item.manual));
    }else{
      item.placeholder.textContent=item.state==='processing'?'Recadrage et orientation…':item.state==='error'?'Traitement impossible':'En attente…';
      item.note.textContent=item.error||'';item.note.classList.toggle('error',item.state==='error');
    }
  }
  function cardFor(item){
    const card=document.createElement('article');card.className='gallery-card';card.dataset.id=item.id;item.card=card;
    const thumb=document.createElement('div');thumb.className='gallery-thumb';const image=document.createElement('img');image.alt='Photo traitée : '+item.original.name;image.hidden=true;image.loading='lazy';const placeholder=document.createElement('span');thumb.append(image,placeholder);item.image=image;item.placeholder=placeholder;
    const caption=document.createElement('div');caption.className='gallery-caption';const label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span');check.type='checkbox';check.setAttribute('aria-label','Sélectionner '+item.original.name);check.onchange=()=>{item.selected=check.checked;render(item);refreshAction()};name.textContent=item.original.name;label.append(check,name);item.check=check;
    const info=document.createElement('small'),note=document.createElement('small');item.info=info;item.note=note;
    const buttons=document.createElement('div');buttons.className='buttons';const rotate=document.createElement('button'),remove=document.createElement('button');rotate.type=remove.type='button';rotate.textContent='Tourner ↻';rotate.setAttribute('aria-label','Tourner '+item.original.name);remove.textContent='Retirer';remove.setAttribute('aria-label','Retirer '+item.original.name);item.rotate=rotate;item.remove=remove;
    rotate.onclick=()=>rotateItem(item);remove.onclick=()=>{if(running||sharing)return;const index=items.indexOf(item);if(index<0)return;items.splice(index,1);URL.revokeObjectURL(item.thumbURL);item.original=null;item.file=null;card.remove();refreshAction()};
    buttons.append(rotate,remove);caption.append(label,info,note,buttons);card.append(thumb,caption);$('galleryGrid').append(card);render(item);
  }
  function filename(item){return 'retroscan-'+String(item.id).padStart(3,'0')+'-'+item.original.name.replace(/\.[^.]*$/,'').replace(/[^\p{L}\p{N}_-]/gu,'-')+'.jpg'}
  async function pump(){
    if(running)return;running=true;refreshAction();
    try{
      let item;while((item=items.find(i=>i.state==='queued'))){
        item.state='processing';render(item);refreshAction();await new Promise(r=>setTimeout(r,25));
        try{const result=await process(item.original);if(!result?.blob?.size)throw Error('Aucun fichier produit.');Object.assign(item,result);item.file=new File([result.blob],filename(item),{type:'image/jpeg'});delete item.blob;item.thumbURL=URL.createObjectURL(result.thumbnail);delete item.thumbnail;item.state='ready';item.selected=true}
        catch(error){item.state='error';item.error=error.message||'Cette image n’a pas pu être ouverte.'}
        render(item);refreshAction();item.resolve(item);
      }
    }finally{running=false;for(const item of items)render(item);refreshAction()}
  }
  function add(files){
    if(!files?.length)return Promise.resolve([]);onEnter();api.active=true;$('gallery').hidden=false;tell('');
    const promises=Array.from(files,file=>new Promise(resolve=>{const item={id:++serial,original:file,state:'queued',selected:false,resolve};items.push(item);cardFor(item)}));
    refreshAction();$('gallery').scrollIntoView({behavior:'smooth',block:'start'});pump();return Promise.all(promises);
  }
  async function rotateItem(item){
    if(running||sharing||item.state!=='ready')return;running=true;refreshAction();for(const i of items)render(i);
    const url=URL.createObjectURL(item.file);let canvas,thumb;
    try{
      const image=new Image();image.src=url;await image.decode();canvas=document.createElement('canvas');canvas.width=image.naturalHeight;canvas.height=image.naturalWidth;
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('Mémoire insuffisante.');ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(Math.PI/2);ctx.drawImage(image,-image.naturalWidth/2,-image.naturalHeight/2);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?.size?resolve(b):reject(Error('Rotation impossible à cette résolution.')),'image/jpeg',.98));
      const scale=Math.min(1,420/Math.max(canvas.width,canvas.height));thumb=document.createElement('canvas');thumb.width=Math.max(1,Math.round(canvas.width*scale));thumb.height=Math.max(1,Math.round(canvas.height*scale));thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
      const thumbnail=await new Promise((resolve,reject)=>thumb.toBlob(b=>b?.size?resolve(b):reject(Error('Aperçu indisponible.')),'image/jpeg',.9));
      const newURL=URL.createObjectURL(thumbnail);URL.revokeObjectURL(item.thumbURL);item.thumbURL=newURL;item.file=new File([blob],item.file.name,{type:'image/jpeg'});item.width=canvas.width;item.height=canvas.height;item.oriented=false;item.manual=true;tell('Orientation ajustée.');
    }catch(error){tell(error.message,true)}
    finally{URL.revokeObjectURL(url);if(canvas)canvas.width=canvas.height=1;if(thumb)thumb.width=thumb.height=1;running=false;for(const i of items)render(i);refreshAction();pump()}
  }
  async function save(){
    const chosen=selection(items);if(running||sharing||!chosen.length)return;
    const files=chosen.map(i=>i.file);
    try{
      if(!navigator.share||(navigator.canShare&&!navigator.canShare({files}))){
        if(files.length===1){const url=URL.createObjectURL(files[0]),link=document.createElement('a');link.href=url;link.download=files[0].name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);tell('Téléchargement demandé. Aucune confirmation d’enregistrement dans Photos n’est disponible.');return}
        tell('Ce navigateur refuse le partage de ce lot. Sélectionne moins de photos, ou une seule pour la télécharger.',true);return;
      }
      // Call share synchronously within this click, before awaiting anything.
      sharing=true;const shared=navigator.share({files});refreshAction();for(const item of items)render(item);await shared;
      tell('Feuille iOS refermée. Vérifie dans Photos que les images ont été enregistrées.');
    }catch(error){tell(error.name==='AbortError'?'Partage annulé. La sélection est conservée.':'Le partage a échoué. Essaie un lot plus petit.',error.name!=='AbortError')}
    finally{sharing=false;for(const item of items)render(item);refreshAction()}
  }
  $('selectGallery').onclick=()=>{const ready=items.filter(i=>i.state==='ready'),all=ready.length&&ready.every(i=>i.selected);for(const item of ready){item.selected=!all;render(item)}refreshAction()};
  $('addGallery').onclick=()=>$('import').click();
  return api;
}
return {mount,selection};
})();
