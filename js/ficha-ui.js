
(()=>{const header=document.querySelector('body>header'), sheet=document.getElementById('characterSheet');
if(!header||!sheet)return;
const measure=()=>{const height=header.getBoundingClientRect().height;if(height>0)sheet.style.setProperty('--sheet-header-height',height+'px')};
measure();new ResizeObserver(measure).observe(header);window.addEventListener('resize',measure,{passive:true});
})();

;

(()=>{
 const wide=matchMedia('(min-width:1100px)');
 const sync=()=>document.querySelectorAll('#bars .resource-track').forEach(el=>el.setAttribute('aria-orientation',wide.matches&&!isClassicSheet()?'vertical':'horizontal'));
 new MutationObserver(sync).observe(document.getElementById('bars'),{childList:true});
 wide.addEventListener('change',sync);document.getElementById('sheetLayout').addEventListener('change',sync);sync();
})();

;

(()=>{
 const bar=document.querySelector('body>header'), pin=document.getElementById('headerPin'),edge=document.getElementById('headerEdge');
 const key='bregathyel.headerPinned', wide=matchMedia('(min-width:1100px)');
 let pinned=true, timer;
 try{pinned=localStorage.getItem(key)!=='no'}catch{}
 function mode(){
  document.body.classList.toggle('autoHead',!pinned&&wide.matches);
  pin.setAttribute('aria-pressed',String(pinned));
  pin.title=pinned?'Recolher automaticamente':'Fixar cabeçalho';
  pin.setAttribute('aria-label',pin.title);
  if(pinned||!wide.matches)close();
 }
 function close(){clearTimeout(timer);bar.classList.remove('revealed');edge.setAttribute('aria-expanded','false')}
 function show(){
  if(!document.body.classList.contains('autoHead'))return;
  clearTimeout(timer);bar.classList.add('revealed');edge.setAttribute('aria-expanded','true')
 }
 function leave(){
  clearTimeout(timer);timer=setTimeout(()=>{
   if(bar.matches(':hover')||bar.querySelector(':focus-visible'))return;
   if(bar.contains(document.activeElement))document.activeElement.blur();
   close();
  },300)
 }
 mode();wide.addEventListener('change',mode);
 pin.addEventListener('click',()=>{
  pinned=!pinned;try{localStorage.setItem(key,pinned?'yes':'no')}catch{}
  mode();if(!pinned){pin.blur();close()}
 });
 edge.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')show()});
 edge.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leave()});
 edge.addEventListener('click',()=>{show();if(!edge.matches(':focus-visible'))return;bar.querySelector('#campaignLabel').focus({preventScroll:true})});
 bar.addEventListener('pointerenter',show);
 bar.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leave()});
 bar.addEventListener('focusin',show);
 bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget))leave()});
 document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target)&&!edge.contains(e.target))close()},true);
 bar.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pinned&&wide.matches){close();edge.focus({preventScroll:true})}});
})();

;

(()=>{
 const portrait=document.getElementById('portrait'),dlg=document.getElementById('pointsWindow');
 function openPoints(){if(!dlg.open)dlg.showModal()}
 portrait.addEventListener('click',openPoints);
 portrait.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPoints()}});
 document.getElementById('closePoints').onclick=()=>dlg.close();
})();

;(()=>{
 const name=document.getElementById('name');
 const wide=matchMedia('(min-width:1100px)');
 function fitName(){
   name.style.removeProperty('--fit-name');
   name.removeAttribute('data-wrap-name');
   if(!wide.matches || document.documentElement.classList.contains('classic-sheet') || !name.clientWidth)return;
   const fits=()=>name.scrollWidth<=name.clientWidth;
   if(fits())return;
   const size=n=>name.style.setProperty('--fit-name',n+'px');
   let high=Math.floor(parseFloat(getComputedStyle(name).fontSize));
   let low=Math.min(18,high);
   size(low);
   if(!fits()){
     name.setAttribute('data-wrap-name','');
     for(;low>13;low--){
       size(low);
       const range=document.createRange();
       range.selectNodeContents(name);
       if(range.getBoundingClientRect().height<=2.25*low)return;
     }
   }else{
     while(low<high){
       const mid=Math.ceil((low+high)/2);
       size(mid);
       if(fits())low=mid;
       else high=mid-1;
     }
   }
   size(low);
 }
 let lastWidth=-1;
 new ResizeObserver(([entry])=>{
   const width=entry.contentRect.width;
   if(width!==lastWidth){lastWidth=width;fitName()}
 }).observe(name);
 new MutationObserver(fitName).observe(name,{childList:true,characterData:true,subtree:true});
 wide.addEventListener('change',fitName);
 document.getElementById('sheetLayout').addEventListener('change',fitName);
 document.fonts.ready.then(fitName);
})();
