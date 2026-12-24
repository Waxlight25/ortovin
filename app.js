'use strict';
const $ = (s) => document.querySelector(s);
const service = {
 general:'Загальна консультація',
 aligners:'Елайнери',
 braces:'Брекети',
 kids:'Дитяча ортодонтія',
 retention:'Ретенція'
};
const KEY='ortovin-demo-v1';
const booking=$('#booking'), log=$('#demo-log'), form=$('#booking-form');
function book(direction='general'){
 form.reset();
 $('#direction').value=direction;
 $('#form-error').hidden=true;
 $('#booking-success').hidden=true;
 $('#booking-form-view').hidden=false;
 booking.setAttribute('aria-labelledby','booking-title');
 booking.showModal();
}
for(const button of document.querySelectorAll('[data-book]')) button.addEventListener('click',()=>book(button.dataset.book||'general'));
for(const button of document.querySelectorAll('[data-close]')) button.addEventListener('click',()=>button.closest('dialog').close());
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',(e)=>{if(e.target===dialog) dialog.close()});
function readLog(){
 try {const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x.filter(a=>a&&typeof a==='object'):[];} catch {return []}
}
form.addEventListener('submit',(e)=>{
 e.preventDefault();
 const fields=new FormData(form);
 const entry={id:'DEMO-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase(),direction:service[fields.get('direction')],reason:fields.get('reason'),time:fields.get('time')};
 if(!entry.direction||!entry.reason)return;
 try {localStorage.setItem(KEY,JSON.stringify([entry,...readLog()].slice(0,20)))}catch{$('#form-error').hidden=false;return}
 $('#receipt').textContent=entry.id+' · '+entry.direction+' · '+entry.reason+' · '+entry.time;
 $('#booking-form-view').hidden=true;
 $('#booking-success').hidden=false;
 booking.setAttribute('aria-labelledby','success-title');
 $('#success-title').focus();
});
function renderLog(){
 const target=$('#log-content'), entries=readLog();
 target.replaceChildren();
 if(!entries.length){target.textContent='У цьому браузері ще немає демо-заявок.';$('#clear-log').hidden=true;return}
 const list=document.createElement('ul');
 for(const item of entries){const row=document.createElement('li');row.textContent=item.id+' · '+item.direction+' · '+item.reason+' · '+item.time;list.append(row)}
 target.append(list);$('#clear-log').hidden=false;
}
function openLog(){renderLog();log.showModal()}
$('#show-demo').addEventListener('click',openLog);
if(location.hash==='#demo-log'){
 openLog();
 log.addEventListener('close',()=>{$('#show-demo').focus();try{history.replaceState(null,'',location.href.split('#')[0])}catch{}},{once:true});
}
$('#clear-log').addEventListener('click',()=>{if(!confirm("Видалити всі демо-заявки з цього браузера?"))return;try{localStorage.removeItem(KEY)}catch{}renderLog()});

// Motion is progressive: content is visible without scripts and reduced motion stays still.
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const heroArt=document.querySelector('.heroart');
const motionSwitch=document.querySelector('.motion-switch');
let pausedByUser=false;
try{pausedByUser=sessionStorage.getItem('ortovin-motion-paused')==='1';}catch{}
const runningMotion=new Set();
const canAnimate=()=>!reducedMotion.matches&&!pausedByUser;
function refreshMotionControl(){
 document.documentElement.classList.toggle('motion-paused',pausedByUser);
 if(motionSwitch){
  motionSwitch.hidden=reducedMotion.matches;
  motionSwitch.setAttribute('aria-pressed',String(pausedByUser));
  motionSwitch.title=pausedByUser?'Відновити анімацію':'Призупинити анімацію';
  motionSwitch.querySelector('span').textContent=pausedByUser?'▷':'Ⅱ';
 }
 if(!canAnimate())for(const animation of runningMotion)animation.cancel();
}
function animateOnce(element,frames,options){
 if(!canAnimate())return;
 const a=element.animate(frames,options);runningMotion.add(a);
 a.finished.then(()=>runningMotion.delete(a),()=>runningMotion.delete(a));
}
refreshMotionControl();reducedMotion.addEventListener('change',refreshMotionControl);
const serviceFromLink=new URLSearchParams(location.search).get('service');
if(serviceFromLink && Object.hasOwn(service,serviceFromLink)){
 book(serviceFromLink);
 try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
}
motionSwitch?.addEventListener('click',()=>{
 pausedByUser=!pausedByUser;
 try{sessionStorage.setItem('ortovin-motion-paused',pausedByUser?'1':'0');}catch{}
 refreshMotionControl();
});

if(heroArt && window.matchMedia('(pointer: fine)').matches){
 heroArt.addEventListener('pointermove',(e)=>{
  if(!canAnimate())return;
  const rect=heroArt.getBoundingClientRect();
  heroArt.style.setProperty('--drift-x',((e.clientX-rect.left)/rect.width-.5)*28+'px');
  heroArt.style.setProperty('--drift-y',((e.clientY-rect.top)/rect.height-.5)*22+'px');
 });
 heroArt.addEventListener('pointerleave',()=>{heroArt.style.removeProperty('--drift-x');heroArt.style.removeProperty('--drift-y');});
}
if(!reducedMotion.matches&&'IntersectionObserver' in window&&typeof Element.prototype.animate==='function'){
 const feel='cubic-bezier(.22,.75,.2,1)';
 const lift=[{opacity:.78,transform:'translateY(18px)'},{opacity:1,transform:'none'}];
 document.querySelectorAll('.leadcopy > *').forEach((el,i)=>animateOnce(el,lift,{duration:380,delay:30*i,fill:'backwards',easing:feel}));
 const observer=new IntersectionObserver((entries)=>{
  for(const entry of entries) if(entry.isIntersecting){
   animateOnce(entry.target,lift,{duration:510,delay:Number(entry.target.dataset.delay||0),fill:'backwards',easing:feel});
   observer.unobserve(entry.target);
  }
 },{threshold:.12});
 document.querySelectorAll('.section-head,.treat,.journey,.person,.information').forEach((el,i)=>{el.dataset.delay=el.matches('.treat,.person')?(i%3)*60:0;observer.observe(el)});
}

const paletteBtns=[...document.querySelectorAll('[data-color]')];
function choosePalette(name){
 if(!['lavender','plum','iris'].includes(name))return;
 document.documentElement.dataset.palette=name;
 for(const button of paletteBtns)button.setAttribute('aria-pressed',String(button.dataset.color===name));
 try{localStorage.setItem('ortovin-palette',name)}catch{}
}
try{
 const chosen=localStorage.getItem('ortovin-palette');
 if(chosen)choosePalette(chosen);
}catch{}
for(const button of paletteBtns)button.addEventListener('click',()=>choosePalette(button.dataset.color));
