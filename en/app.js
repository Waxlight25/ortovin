const $=s=>document.querySelector(s), modal=$('dialog'), money=x=>x.toLocaleString('en-GB')+' ₴'
const services=[
['Clear aligners','aligner','Transparent trays you can remove for meals and brushing.','We’ll discuss how long to wear your aligners each day and when to switch trays. Your orthodontist may suggest a digital scan to plan your treatment.',4,0],
['Braces','braces','Metal or ceramic brackets fixed to your teeth.','We’ll show you both types of brackets, explain how the wire works and demonstrate how to clean around each bracket. Together we’ll plan your follow-up visits.',2,1],
['Kids’ orthodontics','child','Tracking jaw growth and the arrival of adult teeth.','We start by showing your child around the treatment room. After the examination, we’ll explain whether monitoring is enough and when to come back.',0,2],
['Retainers','fitting','Helping teeth stay in position after treatment.','Your clinician will examine your teeth, explain fixed and removable retainers and show you how to care for them. Bring your current retainer if you have one.',6,0]]
const doctors=[['Iryna Koval','Orthodontist','Aligners and retainers','Try fitting a sample aligner on a dental model with Iryna and discuss how daily wear fits into your routine.'],['Marko Savchuk','Orthodontist','Braces and bite correction','Marko will show you the difference between metal and ceramic braces and explain what to expect at follow-up appointments.'],['Sofiia Levchuk','Children’s orthodontist','Children and teens','Sofiia gives children time to settle in. She talks with parents about emerging adult teeth and when to return for a check-up.']]
const prices=[['Orthodontic consultation',800],['Digital scan',1500],['Metal braces · one arch',16500],['Ceramic braces · one arch',22000],['Clear aligners · starter set',34000],['Follow-up visit',700],['Removable retainer · one arch',2500],['Fixed retainer · one arch',2800]]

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
 const slides=[['0','Braces',1],['aligner','Clear aligners',0],['child','Kids’ orthodontics',2]]
 slide=(slide+dir+3)%3
 const [src,t,i]=slides[slide]
 $('#slide').src='../'+src+'.webp';$('#slide').alt=t;$('#caption').dataset.service=i;$('#caption').textContent=t;document.querySelectorAll('[data-slide]').forEach((b,j)=>b.setAttribute('aria-pressed',j===slide))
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
const fmt=(d,opts)=>stamp(d).toLocaleDateString('en-GB',{...opts,timeZone:'UTC'})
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
 $('#times').innerHTML=day?slots(day).map(h=>'<button data-time="'+h+'" aria-pressed="'+(h===time)+'">'+h+'</button>').join(''):'Choose the next month.'
 $('#review').disabled=!time
}
function booking(n='',d=''){
 start=kyiv();offset=0;day=time=null
 show('Request a visit','<div class="duo"><label>Treatment<select id="direction"><option value="">General consultation</option>'+services.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label><label>Clinician<select id="doctor"></select></label></div><div class="row"><button id="prev" aria-label="Previous month">‹</button><b id="month"></b><button id="next" aria-label="Next month">›</button></div><div class="days">Mo Tu We Th Fr Sa Su</div><div id="dates"></div><p>Preferred time in Kyiv</p><div id="times"></div><p>These are studio hours. Our team will confirm availability.</p><button class="pill" id="review">Review request</button>')
 $('.days').innerHTML=$('.days').textContent.split(' ').map(x=>'<span>'+x+'</span>').join('')
 const sel=$('#direction')
 sel.value=n
 sel.onchange=()=>{$('#doctor').innerHTML='<option value="">Any clinician</option>'+doctors.map(([s],i)=>sel.value===''||services[sel.value][5]===i?'<option value="'+i+'">'+s+'</option>':'').join('')}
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
 let msg='Hello! I’d like to request a consultation at Orvia.\nTreatment — '+$('#direction').selectedOptions[0].text+'.\nClinician — '+$('#doctor').selectedOptions[0].text+'.\nPreferred date — '+fmt(day,{day:'numeric',month:'long',year:'numeric'})+' at '+time+' Kyiv time. Could you confirm availability?'
 let state=[$('#direction').value,$('#doctor').value,offset,day,time]
 show('Your request','<textarea readonly rows="7"></textarea><p>Your message hasn’t been sent yet. '+(studio.whatsapp?'Open WhatsApp and send the message to reception.':'Choose the reception contact in WhatsApp or copy the message.')+'</p><div class="actions"><a target="_blank" rel="noopener" class="pill" href="https://wa.me/'+studio.whatsapp+'?text='+encodeURIComponent(msg)+'">WhatsApp</a><button class="outline" id="copy">Copy text</button><button id="edit">Edit</button></div>')
 $('textarea').value=msg
 $('#edit').onclick=()=>{booking(state[0],state[1]);[offset,day,time]=state.slice(2);calendar()}
 $('#copy').onclick=async()=>{let b=$('#copy');try{await navigator.clipboard.writeText(msg);b.textContent='Copied'}catch{$('textarea').select();b.textContent=document.execCommand('copy')?'Copied':'Press Ctrl+C'}}
 }
})

