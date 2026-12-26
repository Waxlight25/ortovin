if (/^380\d{9}$/.test(studio.phone)) {
 const phone=studio.phone.replace(/^(380)(\d\d)(\d{3})(\d\d)(\d\d)$/, '+$1 $2 $3 $4 $5')
 $('.numbers').replaceChildren(); $('.numbers').insertAdjacentHTML('beforeend','<a href="tel:+'+studio.phone+'">'+phone+'</a>')
}
if(studio.address){
 const link=document.createElement('a')
 link.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(studio.address)
 link.textContent=studio.address+' · Directions'
 link.target='_blank';link.rel='noopener'
 $('#contacts>div p').append(document.createElement('br'),link)
}

const filter=document.querySelectorAll('[data-filter]')
filter.forEach(b=>b.onclick=()=>{
 filter.forEach(x=>x.setAttribute('aria-pressed',x===b))
 document.querySelectorAll('#doctors a').forEach((x,i)=>x.hidden=b.dataset.filter!==''&&i!==Number(b.dataset.filter))
})
if($('#search'))$('#search').oninput=()=>{
 const query=$('#search').value.trim().toLowerCase()
 document.querySelectorAll('.group').forEach(g=>{
  g.querySelectorAll('div').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(query))
  g.hidden=!g.querySelector('div:not([hidden])')
 })
 $('#empty').hidden=!!$('.group:not([hidden])')
}
const legacy={team:'team',prices:'prices',faq:'guide',visit:'guide',aligners:'aligners',braces:'braces',kids:'kids',retention:'retention'}
const hash=location.hash.slice(1)
if($('.index')&&Object.hasOwn(legacy,hash))location.replace(legacy[hash]+'.html'+(hash==='faq'?'#faq':''))
if(hash==='booking')booking()

document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b===button))
 const braces=button.dataset.mode==='1'
 $('#modePhoto').src=braces?'../0.webp':'../tray.webp'
 $('#modePhoto').alt=braces?'A smile with braces':'Clear aligner'
 $('#modeText').textContent=braces?'Braces stay in place during meals. When brushing, give extra attention to the areas around the brackets and under the wire.':'Before lunch, take your aligners out and store them in their case. After eating, brush your teeth and put the trays back in.'
})
