
(()=>{
 const fan=document.getElementById('travelFan');
 const toggle=document.getElementById('travelToggle');
 const links=document.getElementById('travelLinks');
 const routes=[
   ['Organizações','organizacoes',{world:'orgs'}],
   ['Arena de Batalha','arena',{act:'arena'}],
   ['Mercado','mercado',{tab:3}],
   ['Carroça','carroca',{tab:4}],
   ['Rolar dados','dados',{id:'openDice'}],
   ['Diário e missões','diario_missoes',{act:'journal'}],
   ['Descansar','descansar',{act:'rest'}]
 ];
 routes.forEach(([label,icon,route],index)=>{
   const button=document.createElement('button');
   button.type='button';
   button.setAttribute('aria-label',label);
   if(route.id) button.id=route.id;
   else Object.assign(button.dataset,route);
   const image=new Image();
   image.alt='';
   image.draggable=false;
   image.src='assets/images/menu_'+icon+'.png';
   button.append(image);
   const angle=index*Math.PI/(2*(routes.length-1));
   button.style.setProperty('--fx',Math.sin(angle).toFixed(5));
   button.style.setProperty('--fy',(-Math.cos(angle)).toFixed(5));
   button.style.setProperty('--delay',index*17+'ms');
   links.append(button);
 });
 const tip31=document.createElement('span')
 tip31.className='travel-tip31'
 tip31.hidden=true
 tip31.setAttribute('aria-hidden','true')
 fan.append(tip31)
 let tipDelay31
 function clearTip31(){
  clearTimeout(tipDelay31)
  tip31.hidden=true
 }
 for(const el of [toggle,...links.children]){
  function show31(){
   clearTip31()
   tipDelay31=setTimeout(()=>{
    if(el!==toggle&&links.inert)return
    const rect=el.getBoundingClientRect()
    if(!rect.width)return
    tip31.textContent=el.getAttribute('aria-label')
    tip31.hidden=false
    const w=tip31.offsetWidth,h=tip31.offsetHeight
    let x=rect.right+6,y=rect.top+(rect.height-h)/2
    if(x+w>innerWidth-6){
     x=Math.max(6,Math.min(rect.left+(rect.width-w)/2,innerWidth-w-6))
     y=rect.top-h-7
    }
    tip31.style.left=x+'px'
    tip31.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px'
   },245)
  }
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show31()})
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show31()})
  for(const ev of ['pointerleave','pointerdown','blur'])el.addEventListener(ev,clearTip31)
 }
 window.addEventListener('resize',clearTip31)
 window.addEventListener('blur',clearTip31)
 function setOpen(open){
   clearTip31()
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',open?'Fechar atalhos':'Abrir atalhos');
   links.inert=!open;
 }
 toggle.onclick=()=>setOpen(links.inert);
 links.addEventListener('click',e=>{
   const selected=e.target.closest('button');
   if(!selected)return;
   toggle.focus({preventScroll:true});
   setOpen(false);
 },true);
 document.addEventListener('pointerdown',e=>{if(!fan.contains(e.target))setOpen(false)},true);
 document.addEventListener('focusin',e=>{if(!fan.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!links.inert){setOpen(false);toggle.focus({preventScroll:true});}
 });
})();
