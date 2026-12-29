/* Local still-photo capture. A video frame is never substituted for a photo. */
const RetroCamera=(()=>{
'use strict';
function sizeLabel(width,height){return width>0&&height>0?`${(width*height/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})} Mpx · ${width} × ${height}`:'Non communiqué'}
function resolutionOptions(caps){
  const w=caps?.imageWidth,h=caps?.imageHeight;
  if(!w?.max||!h?.max)return [{value:'auto',label:'Maximum par défaut du navigateur'}];
  const sizes=[{value:'max',width:w.max,height:h.max,label:'Maximum annoncé'},
    ...[[48,8064,6048],[24,5712,4284],[12,4032,3024]].map(([mp,width,height])=>({value:String(mp),width,height,label:mp+' Mpx'}))];
  return sizes.map(s=>({...s,disabled:s.width<w.min||s.width>w.max||s.height<h.min||s.height>h.max,
    label:s.label+' · '+s.width+' × '+s.height}));
}
function mount({load}){
  const $=id=>document.getElementById(id);
  let stream=null,capture=null,options=[],generation=0,busy=false;
  const message=(text,error=false)=>{$('cameraStatus').textContent=text;$('cameraStatus').classList.toggle('error',error)};
  function controls(){const live=!!capture;$('openCamera').disabled=busy||!!stream;$('closeCamera').hidden=!busy&&!stream;$('takeCameraPhoto').disabled=busy||!live;$('cameraResolution').disabled=busy||!live}
  function stop(){generation++;if(stream)stream.getTracks().forEach(t=>t.stop());stream=capture=null;busy=false;$('cameraVideo').srcObject=null;$('cameraVideo').hidden=true;$('cameraStream').textContent='Caméra fermée';controls()}
  async function open(){
    stop();const job=generation;busy=true;controls();message('Autorise la caméra pour vérifier les résolutions disponibles.');
    $('cameraMaximum').textContent='Vérification…';$('cameraRequested').textContent='Pas encore demandée';$('cameraActual').textContent='Pas encore prise';
    try{
      if(!navigator.mediaDevices?.getUserMedia||typeof ImageCapture==='undefined')throw Error('Cette API photo n’est pas disponible dans ce navigateur. Utilise « Prendre une photo » ou « Importer ».');
      const acquired=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:4032},height:{ideal:3024}}});
      if(job!==generation){acquired.getTracks().forEach(t=>t.stop());return}
      stream=acquired;const track=stream.getVideoTracks()[0];capture=new ImageCapture(track);
      if(typeof capture.takePhoto!=='function')throw Error('La prise de photo avec cette API est indisponible. Le bouton classique reste disponible.');
      track.addEventListener('ended',()=>{if(job===generation){stop();message('La caméra a été interrompue. Tu peux la rouvrir.')}});
      $('cameraVideo').srcObject=stream;$('cameraVideo').hidden=false;await $('cameraVideo').play();
      if(job!==generation)return;
      let caps=null;try{caps=await capture.getPhotoCapabilities()}catch(e){/* Some implementations expose capture without capability ranges. */}
      if(job!==generation)return;
      options=resolutionOptions(caps);$('cameraResolution').replaceChildren();
      for(const size of options){const option=document.createElement('option');option.value=size.value;option.textContent=size.label+(size.disabled?' · non accessible':'');option.disabled=!!size.disabled;$('cameraResolution').append(option)}
      $('cameraResolution').value=options[0].value;
      $('cameraMaximum').textContent=sizeLabel(caps?.imageWidth?.max,caps?.imageHeight?.max);
      const actual=track.getSettings();$('cameraStream').textContent=sizeLabel(actual.width,actual.height);
      message('Prêt. L’aperçu vidéo et la photo peuvent avoir des résolutions différentes. Le fichier reçu sera vérifié après la prise de vue.');
    }catch(error){if(job!==generation)return;stop();$('cameraMaximum').textContent='Non disponible';message(error.name==='NotAllowedError'?'Accès caméra refusé. Autorise-le dans Safari ou utilise le bouton classique.':error.message,true)}
    finally{if(job===generation){busy=false;controls()}}
  }
  async function take(){
    if(busy||!capture)return;
    const job=generation,selected=options.find(o=>o.value===$('cameraResolution').value);
    if(!selected||selected.disabled)return;
    busy=true;controls();const photo=capture;
    const settings=selected.width?{imageWidth:selected.width,imageHeight:selected.height}:undefined;
    $('cameraRequested').textContent=settings?sizeLabel(settings.imageWidth,settings.imageHeight):'Maximum par défaut';$('cameraActual').textContent='Prise en cours…';message('Prise de la photo à la résolution demandée…');
    try{
      const blob=await photo.takePhoto(settings);
      if(job!==generation)return;
      if(!blob?.size)throw Error('Le navigateur n’a retourné aucune photo.');
      // Keep native photo pixels; load() decodes the Blob without resizing it.
      const received=await load(new File([blob],'retroscan-camera.jpg',{type:blob.type||'image/jpeg'}));
      if(job!==generation)return;
      if(!received)throw Error('Impossible d’ouvrir la photo reçue. Essaie une autre résolution ou le bouton classique.');
      $('cameraActual').textContent=sizeLabel(received.width,received.height);
      const a=[received.width,received.height].sort((a,b)=>a-b),b=settings?[settings.imageWidth,settings.imageHeight].sort((a,b)=>a-b):a;
      const matched=a[0]===b[0]&&a[1]===b[1];
      stop();message(matched?'Photo reçue à la résolution demandée. Tu peux maintenant ajuster le cadre.':'Le navigateur a fourni une résolution différente de celle demandée. La photo reçue est conservée à sa résolution réelle.');
    }catch(error){if(job!==generation)return;$('cameraActual').textContent='Échec de la prise';message('Prise de vue impossible : '+error.message+' Essaie une autre résolution ou le bouton classique.',true)}
    finally{if(job===generation){busy=false;controls()}}
  }
  $('openCamera').onclick=open;$('closeCamera').onclick=()=>{stop();message('Caméra fermée. Tu peux la rouvrir pour une autre photo.')};$('takeCameraPhoto').onclick=take;
  $('cameraTest').addEventListener('toggle',()=>{if(!$('cameraTest').open)stop()});
  for(const id of ['cameraBtn','importBtn'])$(id).addEventListener('click',stop);
  window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {stop};
}
return {mount,resolutionOptions,sizeLabel};
})();
