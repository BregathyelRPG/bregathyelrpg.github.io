(()=>{
 let live=null, tip=null;
 function clear(){
   tip?.remove();tip=null;live=null;
 }
 function show(icon){
   clear();hideInspect();tcgHideTip();
   live=icon;
   const node=tip=document.createElement('div');
   node.id='enhanceTip25';node.setAttribute('role','tooltip');
   const art=document.createElement('i'),head=document.createElement('strong'),body=document.createElement('span');
   art.style.backgroundImage=getComputedStyle(icon).backgroundImage;
   head.textContent=icon.dataset.buff25;body.textContent=icon.dataset.effect25.split(' · ').join('\n');
   node.append(art,head,body);
   (icon.closest('dialog[open]')||document.body).appendChild(node);
   const r=icon.getBoundingClientRect(),w=node.offsetWidth,h=node.offsetHeight;
   const left=r.right+10+w<innerWidth-6?r.right+10:r.left-w-10;
   node.style.left=Math.max(6,Math.min(innerWidth-w-6,left))+'px';
   node.style.top=Math.max(6,Math.min(innerHeight-h-6,r.top+(r.height-h)/2))+'px';
 }
 document.addEventListener('pointerover',e=>{
    const icon=e.target.closest?.('[data-buff25]');
    if(!icon||e.pointerType==='touch'||e.buttons||dragged){if(live)clear();return}
    e.stopPropagation();show(icon);
 },true);
 document.addEventListener('pointerout',e=>{if(live&&e.target===live)clear()},true);
 for(const name of ['blur','resize','scroll','pointerdown','dragstart','close','keydown'])window.addEventListener(name,()=>{if(live)clear()},true);
})();
