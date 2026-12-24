'use strict';
const $ = (s) => document.querySelector(s);
const service = {
 general:'Загальна консультація',
 aligners:'Елайнери',
 braces:'Брекети',
 kids:'Дитяча ортодонтія',
 retention:'Ретенція'
};
const booking=$('#booking'),dayms=86400000,cal=$('#dates'),times=$('#times');
const formatter=(opt)=>new Intl.DateTimeFormat('uk-UA',{timeZone:'UTC',...opt});
const longDate=formatter({weekday:'long',day:'numeric',month:'long',year:'numeric'});
const monthName=formatter({month:'long',year:'numeric'});
const kyiv=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',day:'numeric',month:'numeric',year:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'});
function now(){
 const p=Object.fromEntries(kyiv.formatToParts(new Date()).map(v=>[v.type,Number(v.value)]));
 return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)
}
const dateshift=(d,n)=>new Date(d).setUTCMonth(new Date(d).getUTCMonth()+n,1);
const startMonth=d=>dateshift(d,0);
const workday=d=>![0,6].includes(new Date(d).getUTCDay());
let day,month,minute,first,last;
function slots(d){
 const current=now();
 return Array.from({length:18},(_,i)=>540+i*30).filter(m=>workday(d)&&d+m*60000>current)
}
function clock(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+(m%60?'30':'00')}
function book(direction='general'){
 $('#direction').value=direction;
 first=Math.floor(now()/dayms)*dayms;
 last=first+90*dayms;while(!workday(last))last-=dayms;
 while(!slots(first).length)first+=dayms;
 day=first;month=startMonth(day);minute=null;
 draw();booking.showModal();booking.scrollTop=0
}
function tile(label,key,value,selected,disabled,aria){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset[key]=value;b.disabled=disabled;
 b.setAttribute('aria-label',aria);b.setAttribute('aria-pressed',String(selected));return b
}
function draw(){
 $('#month').textContent=monthName.format(month).replace(' р.','');
 $('#prev').disabled=month<=startMonth(first);$('#next').disabled=month>=startMonth(last);
 cal.replaceChildren();
 for(let d=month;d<dateshift(month,1);d+=dayms){
  const b=tile(new Date(d).getUTCDate(),'day',d,d===day,d<first||d>last||!slots(d).length,longDate.format(d));
  if(d===month)b.style.gridColumnStart=(new Date(d).getUTCDay()+6)%7+1;
  cal.append(b)
 }
 $('#when').textContent=formatter({weekday:'long',day:'numeric',month:'long'}).format(day);
 times.replaceChildren(...slots(day).map(m=>tile(clock(m),'time',m,m===minute,false,clock(m))));
 update()
}
function update(){
 const ready=minute!==null;
 $('#draft').textContent=ready?'Добрий день! Хочу записатися на консультацію в ORTOVIN. Напрям — '+service[$('#direction').value]+'. Чи можна прийти '+formatter({day:'numeric',month:'long',year:'numeric'}).format(day)+' о '+clock(minute)+'?':'Оберіть бажаний час прийому.';
 $('#send').disabled=$('#copy').disabled=!ready;$('#copy').textContent='Скопіювати текст';
}
function changeMonth(n){
 month=dateshift(month,n);day=Math.max(first,month);
 while(!slots(day).length)day+=dayms;
 minute=null;draw()
}
$('#prev').onclick=()=>changeMonth(-1);$('#next').onclick=()=>changeMonth(1);
cal.onclick=e=>{if(!e.target.dataset.day)return;day=+e.target.dataset.day;minute=null;draw();cal.querySelector('[aria-pressed=true]').focus({preventScroll:true});if(innerWidth<=680)$('#when').scrollIntoView({block:'start'})};
times.onclick=e=>{if(!e.target.dataset.time)return;minute=+e.target.dataset.time;for(const b of times.children)b.setAttribute('aria-pressed',String(b===e.target));update();if(innerWidth<=680)$('#send').scrollIntoView({block:'nearest'})};
$('#direction').onchange=update;
function valid(){
 if(!slots(day).includes(minute)){minute=null;draw();$('#draft').textContent='Цей час уже минув. Оберіть інший час або дату.';return false}return true
}
$('#send').onclick=()=>{if(valid())window.open('https://wa.me/380674311295?text='+encodeURIComponent($('#draft').textContent),'_blank','noopener,noreferrer')};
$('#copy').onclick=async()=>{if(!valid())return;try{await navigator.clipboard.writeText($('#draft').textContent);$('#copy').textContent='Скопійовано'}catch{getSelection().selectAllChildren($('#draft'));$('#copy').textContent='Скопіюйте виділений текст'}};
for(const b of document.querySelectorAll('[data-book]'))b.onclick=()=>book(b.dataset.book||'general');
$('[data-close]').onclick=()=>booking.close();
booking.onclick=e=>{if(e.target===booking)booking.close()};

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
