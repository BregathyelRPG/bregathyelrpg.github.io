
(()=>{
 const fan=document.getElementById('travelFan');
 const toggle=document.getElementById('travelToggle');
 const links=document.getElementById('travelLinks');
 const routes=[
   ['Rolar dados','dados',{id:'openDice'}],
   ['Arena de Batalha','arena',{act:'arena'}],
   ['Mercado','mercado',{tab:3}],
   ['Carroça','carroca',{tab:4}],
   ['Organizações','organizacoes',{world:'orgs'}],
   ['Diário e missões','diario_missoes',{act:'journal'}],
   ['Descansar','descansar',{act:'rest'}]
 ];
 routes.forEach(([label,icon,route],index)=>{
   const button=document.createElement('button');
   button.type='button';
   button.dataset.shortcutIndex=String(index);
   button.setAttribute('aria-label',label);
   if(route.id) button.id=route.id;
   else Object.assign(button.dataset,route);
   const image=new Image();
   image.alt='';
   image.draggable=false;
   image.src='assets/images/menu_'+icon+'.png';
   button.append(image);
   const angle=(0+index*15)*Math.PI/180;
   const radialCenter=1.02;
   button.style.setProperty('--fx',(Math.sin(angle)*radialCenter).toFixed(5));
   button.style.setProperty('--fy',(-Math.cos(angle)*radialCenter).toFixed(5));
   button.style.setProperty('--delay',((44+index*41)/2)+'ms');
   button.style.setProperty('--exit-delay',((44+(routes.length-1-index)*41)/2)+'ms');
   links.append(button);
 });

 const storageKey='bregathyel.shortcuts.v1';
 const defaults=()=>routes.map((_,i)=>({code:'Digit'+(i+1),alt:true,ctrl:false,shift:false,meta:false}));
 let prefs={enabled:true,keys:defaults()};
 try {const p=JSON.parse(localStorage.getItem(storageKey));if(p&&Array.isArray(p.keys)&&p.keys.length===routes.length&&p.keys.every(k=>k&&typeof k.code==='string'))prefs={enabled:p.enabled!==false,keys:p.keys};}catch(_){}
 function store(){try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch(_){} }
 function format(k){return [k.ctrl?'Ctrl':'',k.alt?'Alt':'',k.shift?'Shift':'',k.meta?'Meta':'',k.code.replace(/^Digit/,'').replace(/^Key/,'').replace(/^Numpad/,'Num ')].filter(Boolean).join(' + ')}
 function chord(e){return {code:e.code,alt:e.altKey,ctrl:e.ctrlKey,shift:e.shiftKey,meta:e.metaKey}}
 function same(a,b){return a.code===b.code&&!!a.alt===!!b.alt&&!!a.ctrl===!!b.ctrl&&!!a.shift===!!b.shift&&!!a.meta===!!b.meta}
 const settings=document.getElementById('settingsDrop');
 const entry=document.createElement('button');entry.type='button';entry.textContent='Atalhos de teclado';settings.insertBefore(entry,settings.querySelector('[data-act="tutorial"]'));
 const dialog=document.createElement('dialog');dialog.id='shortcutSettings';dialog.className='site-dialog';dialog.setAttribute('aria-label','Atalhos de teclado');document.body.append(dialog);
 const style=document.createElement('style');style.textContent=`#shortcutSettings{width:min(420px,calc(100vw - 32px));box-sizing:border-box}#shortcutSettings .sc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:7px 0}#shortcutSettings .sc-key{width:142px;max-width:48%;text-align:center}#shortcutSettings .sc-actions{display:flex;gap:8px;justify-content:space-between;margin-top:16px}#shortcutSettings .sc-enabled{display:flex;align-items:center;gap:8px;margin:12px 0}#shortcutSettings .sc-key:focus{outline:2px solid #c5a367}`;document.head.append(style);
 function drawSettings(){dialog.replaceChildren();const h=document.createElement('h2');h.textContent='Atalhos de teclado';dialog.append(h);const label=document.createElement('label');label.className='sc-enabled';const check=document.createElement('input');check.type='checkbox';check.checked=prefs.enabled;label.append(check,'Ativar atalhos');dialog.append(label);check.onchange=()=>{prefs.enabled=check.checked;store();drawSettings()};
 routes.forEach(([name],i)=>{const row=document.createElement('div');row.className='sc-row';const text=document.createElement('span');text.textContent=name;const key=document.createElement('button');key.type='button';key.className='sc-key';key.textContent=format(prefs.keys[i]);key.setAttribute('aria-label','Alterar atalho: '+name);key.onclick=()=>{key.textContent='Pressione as teclas';key.focus()};key.onblur=()=>key.textContent=format(prefs.keys[i]);key.onkeydown=e=>{if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(!e.code||/^(Alt|Control|Shift|Meta)(Left|Right)$/.test(e.code))return;const next=chord(e);const other=prefs.keys.findIndex((k,j)=>j!==i&&same(k,next));if(other>=0)prefs.keys[other]=prefs.keys[i];prefs.keys[i]=next;store();drawSettings()};row.append(text,key);dialog.append(row)});
 const actions=document.createElement('div');actions.className='sc-actions';const reset=document.createElement('button');reset.type='button';reset.textContent='Restaurar padrão';reset.onclick=()=>{prefs={enabled:true,keys:defaults()};store();drawSettings()};const close=document.createElement('button');close.type='button';close.textContent='Fechar';close.onclick=()=>dialog.close();actions.append(reset,close);dialog.append(actions)}
 entry.onclick=()=>{drawSettings();if(!dialog.open)dialog.showModal()};
 const dialogIds=['diceDialog','arenaDialog',null,null,'realm','journalDialog','restDialog'];
 document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.isComposing||!prefs.enabled||dialog.open||document.body.dataset.appLoading==='true')return;
 if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
 const i=prefs.keys.findIndex(k=>same(k,chord(e)));if(i<0)return;
 const button=links.querySelectorAll('button')[i];if(!button)return;
 const opened=[...document.querySelectorAll('dialog[open]')];const own=dialogIds[i]&&document.getElementById(dialogIds[i]);
 if(opened.length){if(opened.length===1&&own?.open){e.preventDefault();e.stopImmediatePropagation();const cancel=new Event('cancel',{cancelable:true});if(own.dispatchEvent(cancel))own.close()}return;}
 if(button.disabled)return;
 e.preventDefault();e.stopImmediatePropagation();
 const travel=document.getElementById('travelLayer');if(!travel.hidden){const current=document.getElementById('travelTitle').textContent;document.getElementById('travelClose').click();if(!travel.hidden||current===routes[i][0])return;}
 button.click();
 },true);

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
 for(const el of [toggle,...links.querySelectorAll('button')]){
  function show31(){
   clearTip31()
   tipDelay31=setTimeout(()=>{
    if(el!==toggle&&links.inert)return
    const rect=el.getBoundingClientRect()
    if(!rect.width)return
    tip31.textContent=el.getAttribute('aria-label')+(el!==toggle&&prefs.enabled?' · '+format(prefs.keys[Number(el.dataset.shortcutIndex)]):'')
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
 const shade=document.createElement('div');
 shade.id='fanShade';shade.setAttribute('aria-hidden','true');document.body.append(shade);
 let lowerTimer;
 function lowerFan(){
   clearTimeout(lowerTimer);
   if(fan.hasAttribute('popover')){
     if(fan.matches(':popover-open'))fan.hidePopover();
     fan.removeAttribute('popover');
   }
   fan.classList.remove('lifted');
 }
 function spotlight(open){
   clearTimeout(lowerTimer);
   if(open&&!fan.classList.contains('lifted')){
     const rect=fan.getBoundingClientRect();
     fan.style.setProperty('--home-x',rect.left+'px');
     fan.style.setProperty('--home-y',rect.top+'px');
     fan.style.setProperty('--home-size',rect.width+'px');
     fan.classList.add('lifted');
     if(fan.showPopover){
       fan.setAttribute('popover','manual');
       fan.showPopover();
     }
   }
   shade.classList.toggle('shown',open);
   if(!open)lowerTimer=setTimeout(lowerFan,205);
 }
 const fanHeader=document.getElementById('mainHeader');
 function alignFan(){
   const h=fanHeader.getBoundingClientRect().height;
   if(h)fan.style.setProperty('--compass-header-height',h+'px');
 }
 alignFan();
 new ResizeObserver(alignFan).observe(fanHeader);
 const fanHome=fan.parentNode;
 const wideFan=matchMedia('(min-width:1100px)');
 function placeFan(){
   const corner=wideFan.matches&&!document.documentElement.classList.contains('classic-sheet');
   if(corner===fan.classList.contains('corner-fan'))return;
   if(!links.inert)setOpen(false);
   lowerFan();
   fan.classList.toggle('corner-fan',corner);
   (corner?document.body:fanHome).append(fan);
 }
 placeFan();
 wideFan.addEventListener('change',placeFan);
 new MutationObserver(placeFan).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',()=>{if(!links.inert)setOpen(false);lowerFan()});
 window.addEventListener('scroll',()=>{if(!links.inert)setOpen(false);lowerFan()},{passive:true});
 const travelFanSounds={open:new Audio('assets/audio/abrir_leque.mp3'),close:new Audio('assets/audio/fechar_leque.mp3')};
 for(const a of Object.values(travelFanSounds))a.preload='auto';
 function playTravelFan(open){
   const volume=Math.max(0,Math.min(1,Number(state.volume??70)/100));
   try{
     for(const a of Object.values(travelFanSounds)){a.pause();a.currentTime=0;}
     if(!volume)return;
     const a=travelFanSounds[open?'open':'close'];
     a.volume=volume;
     a.play().catch(()=>{});
   }catch{}
 }
 function setOpen(open){
   clearTip31()
   if(toggle.getAttribute('aria-expanded')===String(open))return;
   spotlight(open);
   playTravelFan(open);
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
