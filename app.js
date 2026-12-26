const $=s=>document.querySelector(s), modal=$('dialog'), money=x=>x.toLocaleString('uk-UA')+' ₴'
const services=[
['Елайнери','aligner','Прозорі капи, які можна зняти для їжі та чищення зубів.','Обговоримо, як часто потрібно змінювати капи та скільки часу носити їх щодня. Для планування лікар може запропонувати цифровий скан зубів.',4,0],
['Брекети','braces','Металеві або керамічні системи з фіксацією на зубах.','Покажемо обидва види замків, пояснимо, як працює дуга і як очищати ділянки навколо брекетів. Частоту контрольних візитів узгодимо індивідуально.',2,1],
['Дитяча ортодонтія','child','Спостереження за розвитком щелеп і зміною зубів.','Першу зустріч починаємо зі знайомства з кабінетом. Після огляду пояснимо батькам, чи достатньо спостереження та коли запланувати наступний візит.',0,2],
['Ретенція','fitting','Підтримка положення зубів після лікування.','Лікар огляне зуби, обговорить знімну капу або фіксований ретейнер, пояснить правила догляду. Якщо вже носите капу, принесіть її на огляд.',6,0]]
const doctors=[['Ірина Коваль','Ортодонтка','Елайнери та ретенція','На консультації з Іриною ви зможете приміряти демонстраційну капу на моделі та обговорити режим носіння.'],['Марко Савчук','Ортодонт','Брекети та корекція прикусу','Марко покаже різницю між металевими й керамічними системами та пояснить, як проходитимуть контрольні візити.'],['Софія Левчук','Дитяча ортодонтка','Діти та підлітки','Софія дає дитині час освоїтися в кабінеті. Разом із батьками обговорює зміну зубів і графік спостережень.']]
const prices=[['Консультація ортодонта',800],['Цифрове сканування',1500],['Металеві брекети · 1 щелепа',16500],['Керамічні брекети · 1 щелепа',22000],['Елайнери · початковий комплект',34000],['Контрольний огляд',700],['Ретенційна капа · 1 щелепа',2500],['Фіксований ретейнер · 1 щелепа',2800]]

function menu(open=false,sub=false){
 $('#menu').classList.toggle('open',open);$('#drop').hidden=!sub
 $('#list').setAttribute('aria-expanded',sub);$('#burger').setAttribute('aria-expanded',open);$('#burger').textContent=open?'×':'☰'
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu()})
function show(title,html){
 $('article').innerHTML='<h2 id="title">'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
let slide=0
function move(dir){
 const slides=[['0','Брекети',1],['aligner','Елайнери',0],['child','Дитяча ортодонтія',2]]
 slide=(slide+dir+3)%3
 const [src,t,i]=slides[slide]
 $('#slide').src=src+'.webp';$('#slide').alt=t;$('#caption').dataset.service=i;$('#caption').textContent=t;document.querySelectorAll('[data-slide]').forEach((b,j)=>b.setAttribute('aria-pressed',j===slide))
}
document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>move(Number(b.dataset.slide)-slide))
const kyiv=()=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,Number(x.value)]))
let start,offset,day,time
const stamp=d=>new Date(Date.UTC(start.year,start.month-1+offset,d))
function slots(d){
 const today=kyiv(),date=stamp(d)
 if(!date.getUTCDay()||date.getUTCDay()===6)return []
 const diff=date-Date.UTC(today.year,today.month-1,today.day)
 return [9,10,11,12,14,15,16,17].filter(h=>diff>0||diff===0&&h>today.hour).map(h=>String(h).padStart(2,'0')+':00')
}
const fmt=(d,opts)=>stamp(d).toLocaleDateString('uk-UA',{...opts,timeZone:'UTC'})
function calendar(){
 $('#month').textContent=fmt(1,{month:'long',year:'numeric'})
 $('#prev').disabled=!offset;$('#next').disabled=offset>=5
 let html='<span></span>'.repeat((stamp(1).getUTCDay()+6)%7)
 for(let d=1;d<=31;d++){
 if(stamp(d).getUTCMonth()!==stamp(1).getUTCMonth())break
 const enabled=slots(d).length
 if(!day&&enabled)day=d
 html+='<button data-day="'+d+'" aria-pressed="'+(d===day)+'" '+(enabled?'':'disabled')+'>'+d+'</button>'
 }
 $('#dates').innerHTML=html
 $('#times').innerHTML=day?slots(day).map(h=>'<button data-time="'+h+'" aria-pressed="'+(h===time)+'">'+h+'</button>').join(''):'Перейдіть до наступного місяця.'
 $('#review').disabled=!time
}
function booking(n='',d=''){
 start=kyiv();offset=0;day=time=null
 show('Запис на консультацію','<div class="duo"><label>Напрям<select id="direction"><option value="">Консультація</option>'+services.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label><label>Лікар<select id="doctor"></select></label></div><div class="row"><button id="prev" aria-label="Попередній місяць">‹</button><b id="month"></b><button id="next" aria-label="Наступний місяць">›</button></div><div class="days">Пн Вт Ср Чт Пт Сб Нд</div><div id="dates"></div><p>Бажаний час за Києвом</p><div id="times"></div><p>Години роботи студії. Час підтвердить адміністратор.</p><button class="pill" id="review">Переглянути запит</button>')
 $('.days').innerHTML=$('.days').textContent.split(' ').map(x=>'<span>'+x+'</span>').join('')
 const sel=$('#direction')
 sel.value=n
 sel.onchange=()=>{$('#doctor').innerHTML='<option value="">Будь-хто з команди</option>'+doctors.map(([s],i)=>sel.value===''||services[sel.value][5]===i?'<option value="'+i+'">'+s+'</option>':'').join('')}
 sel.onchange();$('#doctor').value=d
 calendar()
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a')
 if(el?.id==='burger')return menu(!$('#menu').classList.contains('open'))
 if(el?.id==='list')return menu(true,$('#drop').hidden)
 menu()
 if(!el)return
 let a=el.dataset
 if('service'in a)location.href=['aligners','braces','kids','retention'][a.service]+'.html'
 if('book'in a)booking(a.book,a.doctor)
 if(['prev','next'].includes(el.id)){offset+=el.id==='next'?1:-1;day=time=null;calendar()}
 if('day'in a){day=+a.day;time=null;calendar()}
 if('time'in a){time=a.time;calendar()}
 if(el.id==='review'){
 if(!slots(day).includes(time)){time=day=null;calendar();return}
 let msg='Добрий день! Хочу записатися на консультацію в Orvia.\nНапрям — '+$('#direction').selectedOptions[0].text+'.\nЛікар — '+$('#doctor').selectedOptions[0].text+'.\nЗручно '+fmt(day,{day:'numeric',month:'long',year:'numeric'})+' о '+time+' за Києвом. Підтвердьте, будь ласка, чи є вільний час.'
 let state=[$('#direction').value,$('#doctor').value,offset,day,time]
 show('Ваш запит','<textarea readonly rows="7"></textarea><p>Запит ще не надіслано. '+(studio.whatsapp?'Відкрийте WhatsApp і надішліть повідомлення адміністратору.':'Виберіть контакт адміністратора у WhatsApp або скопіюйте текст.')+'</p><div class="actions"><a target="_blank" rel="noopener" class="pill" href="https://wa.me/'+studio.whatsapp+'?text='+encodeURIComponent(msg)+'">WhatsApp</a><button class="outline" id="copy">Скопіювати</button><button id="edit">Змінити</button></div>')
 $('textarea').value=msg
 $('#edit').onclick=()=>{booking(state[0],state[1]);[offset,day,time]=state.slice(2);calendar()}
 $('#copy').onclick=async()=>{let b=$('#copy');try{await navigator.clipboard.writeText(msg);b.textContent='Скопійовано'}catch{$('textarea').select();b.textContent=document.execCommand('copy')?'Скопійовано':'Натисніть Ctrl+C'}}
 }
})

