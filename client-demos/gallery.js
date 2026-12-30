'use strict';
const $=id=>document.getElementById(id),enc=new TextEncoder();
let key,items,version=0;
async function read(name){
 const res=await fetch(name+'.bin');
 if(!res.ok)throw Error('Unavailable');
 const bytes=new Uint8Array(await res.arrayBuffer());
 if(name==='library'){
 const raw=await crypto.subtle.importKey('raw',enc.encode($('password').value),'PBKDF2',false,['deriveKey']);
 key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes.slice(0,16),iterations:600000},raw,{name:'AES-GCM',length:256},false,['decrypt']);
 }
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28),additionalData:enc.encode(name)},key,bytes.subarray(28));
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
$('gate').onsubmit=async e=>{
 e.preventDefault();
 const btn=e.target.querySelector('button');
 btn.disabled=true;$('error').textContent='Unlocking…';
 try{
 items=await read('library');
 
 for(const group of [...new Set(items.map(x=>x.group))].sort())$('subject').add(new Option(group,group));
 $('gate').hidden=true;$('library').hidden=$('lock').hidden=false;
 render();$('query').focus();
 }catch(err){key=null;$('error').textContent=err.name==='OperationError'?'Incorrect password. Please try again.':'Could not load the gallery. Try refreshing in a current browser.'}
 finally{$('password').value='';btn.disabled=false}
};
function render(){
 const q=$('query').value.trim().toLowerCase(),g=$('subject').value;
 const matches=items.filter(x=>(!g||g===x.group)&&(x.title+' '+x.group).toLowerCase().includes(q));
 $('count').textContent=matches.length+' of '+items.length+' demos'+(matches.length?' · Use sample information. Progress resets when you close a demo.':' · Try another search or subject.');
 $('grid').replaceChildren();
 for(const x of matches){
 const b=document.createElement('button');
 for(const [tag,value] of [['small',x.group],['strong',x.title],['span',x.studio?'Open studio →':'Play game →']]){
 const el=document.createElement(tag);el.textContent=value;b.append(el);
 }
 b.onclick=()=>launch(x);$('grid').append(b);
 }
}
function prepare({html,media}){
 html=html.replace(/__(ACS|PL|BLUEBERRY|STALK|FSI)_ASSET_(BASE|RAW)__\/([\w.-]+)/g,(m,id,kind,f)=>media[f]?(kind==='RAW'?media[f].split(',')[1]:media[f]):m);
 const prefix='<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src data: blob:; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; style-src \'unsafe-inline\' data:; connect-src data: blob:; form-action \'none\'; base-uri \'none\'">';
 const assets=html.includes('window.demoAssets')?'<script>window.demoAssets='+JSON.stringify(media)+'</script>':'';
 return '<!doctype html>'+prefix+assets+html.replace(/<!doctype html>/i,'');
}
async function launch(x){
 closeDemo();const current=version;
 $('player').hidden=false;$('library').hidden=true;$('caption').textContent='Loading '+x.title+'…';
 try{
 const data=await read(x.file);
 if(current!==version)return;
 const frame=document.createElement('iframe');
 frame.sandbox='allow-scripts allow-downloads allow-modals';frame.title=x.title;
 frame.srcdoc=prepare(data);
 $('caption').textContent=x.title+(x.studio?' · Select Play preview to start':'');
 $('player').append(frame);
 }catch(e){if(current===version)$('caption').textContent='Could not load this demo. Return to the gallery and try again.'}
}
function closeDemo(){
 version++;$('player').querySelector('iframe')?.remove();$('player').hidden=true;$('library').hidden=false;
}
$('subject').onchange=$('query').oninput=render;
$('back').onclick=closeDemo;
$('exit').onclick=$('lock').onclick=()=>location.reload();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
