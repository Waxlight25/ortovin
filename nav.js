(()=>{
const burger=document.querySelector('#burger'),menu=document.querySelector('#navigation');
function toggle(open){burger.setAttribute('aria-expanded',String(open));menu.classList.toggle('visible',open);if(open)menu.querySelector('a').focus({preventScroll:true})}
burger?.addEventListener('click',()=>toggle(burger.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(burger&&!burger.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&burger?.getAttribute('aria-expanded')==='true'){toggle(false);burger.focus()}});
document.addEventListener('focusin',e=>{if(burger&&!e.target.closest('.topbar'))toggle(false)});
const panels=[...document.querySelectorAll('.direction')],images=document.querySelectorAll('.illustrations img');
panels.forEach((item,i)=>item.addEventListener('toggle',()=>{
 if(!item.open)return;
 panels.forEach(other=>{if(other!==item)other.open=false});
 images.forEach((im,k)=>{im.classList.toggle('shown',k===i);im.setAttribute('aria-hidden',String(k!==i))});
}));
})();