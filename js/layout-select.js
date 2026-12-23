
function isClassicSheet(){return document.documentElement.classList.contains('classic-sheet')}
(()=>{
 const key='bregathyel.sheetLayout.v1', choice=document.getElementById('sheetLayout');
 function apply(){
   document.documentElement.classList.toggle('classic-sheet',choice.value==='classic');
   document.querySelectorAll('link[data-lateral-css]').forEach(el=>el.media=isClassicSheet()?'not all':'all');
 }
 try{if(localStorage.getItem(key)==='classic')choice.value='classic'}catch{}
 apply();
 document.addEventListener('DOMContentLoaded',apply);
 choice.addEventListener('change',()=>{
   apply();
   try{localStorage.setItem(key,choice.value)}catch{}
   document.getElementById('heroEquipment').innerHTML=isClassicSheet()?'':gearPanel();
   renderTab();
 });
})();
