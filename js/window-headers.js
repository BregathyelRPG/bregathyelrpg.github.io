(()=>{
const art={
 crown:['guild27_hall1',35,'#541a1c'],
 sky:['guild27_hall2',23,'#152c50'],
 magic:['guild27_hall7',40,'#41205b'],
 night:['arena_scene_forest_moon',28,'#102b47'],
 fire:['arena_scene_lava_forge',39,'#631f0d'],
 brass:['guild27_hall9',43,'#583313'],
 grove:['arena_scene_ruins_day',41,'#143932'],
 road:['arena_scene_desert_sunset',42,'#672913'],
 fort:['guild27_hall6',32,'#192c47'],
 inn:['guild27_hall4',46,'#512510'],
 market:['guild27_hall3',52,'#12403f'],
 vault:['guild27_hall5',55,'#321c46'],
 camp:['guild27_hall8',40,'#641c14'],
 sun:['guild27_hall0',32,'#573314'],
 swamp:['arena_scene_swamp_moon',41,'#163636']
};
const groups={
 sun:'pointsWindow modal',sky:'journalDialog journalEditDialog backupDialog',magic:'spellDialog arenaPowerDialog existingArtDialog',night:'restDialog restSummary',fire:'killDialog arenaAttackDialog arenaDialog',brass:'coinDialog coinSackEditorDialog chestEditorDialog catalog25 tradePriceDialog',grove:'skillDialog tutorialDialog',road:'caravanDialog',fort:'picker32 shortcutSettings',inn:'itemDialog libraryGiveDialog',market:'marketDialog libMarketRegionDialog',vault:'contentLibraryDialog diceDialog',camp:'battleSummaryDialog arenaAutoDialog',swamp:'beastDialog arenaConditionDialog'
};
const routes=Object.fromEntries(Object.entries(groups).flatMap(([k,v])=>v.split(' ').map(id=>[id,k])));
function theme(d,t){
 if(d.id==='realm')return ['grove','brass','crown','camp','fort'][d.dataset.view]||'fort';
 if(d.id==='travelBar')return /carro/i.test(t)?'road':'market';
 if(/magia|encantamento/i.test(t))return 'magic';
 if(/baú|tesouro|moedas/i.test(t))return 'brass';
 if(/batalhão|guerra/i.test(t))return 'camp';
 return routes[d.id]||'crown';
}
const skip='#forgeDialog,#arenaIntro,#arenaOutcome,#restScene,#historyScene,#arenaPortraitPreview';
const tracked=new Map();
function decorate(d){
 const travel=d.id==='travelBar';
 if(!travel&&(!d.open||d.matches(skip)))return;
 const h=travel?d.querySelector('h2'):d.querySelector(':scope > .bar,:scope > .skill-form-heading:has(h2),:scope > .item-heading,.gallery-heading,.growth-head,.head25,.arena-head,.journal-heading,.lib-page-head,.chest-editor-head,.top32,.w37head,h1,h2,h3');
 const old=tracked.get(d);
 if(old!==h){
  if(old){ro.unobserve(old);old.removeAttribute('data-legend')}
  tracked.delete(d);
  if(h){tracked.set(d,h);ro.observe(h);h.setAttribute('data-legend','')}
 }
 if(!h||!h.getClientRects().length){d.removeAttribute('data-mural');return}
 const b=d.getBoundingClientRect(),r=h.getBoundingClientRect(),y=r.top-b.top+d.scrollTop-d.clientTop;
 if(!travel&&(y>85||r.height>160||y< -3)){d.removeAttribute('data-mural');return}
 if(h.matches(".item-heading"))h.style.setProperty("--quality-ink",h.querySelector("h2")?.style.color||"#ffe7b6");
 const key=theme(d,h.textContent.slice(0,100));
 if(d.dataset.mural!==key){
  const [file,pos,tint]=art[key];
  d.style.setProperty('--panorama','url("'+new URL(localArt('assets/images/'+file+'.webp'),document.baseURI).href+'")');
  d.style.setProperty('--horizon',pos+'%');d.style.setProperty('--enamel',tint);
  d.dataset.mural=key;
 }
 const height=travel?'100%':Math.ceil(y+r.height+Math.min(10,Math.max(0,parseFloat(getComputedStyle(h).marginBottom)||0)*.67))+'px';
 if(d.style.getPropertyValue('--frieze')!==height)d.style.setProperty('--frieze',height);
}
const ro=new ResizeObserver(entries=>{for(const e of entries){const d=e.target.closest('dialog,#travelBar');if(d)queueHeader(d)}});
const update=d=>{
 if(!d.isConnected||d.tagName==='DIALOG'&&!d.open){
  const h=tracked.get(d);if(h)ro.unobserve(h);tracked.delete(d);return
 }
 decorate(d);
};
const pendingHeaders=new Set();
let headerFrame=0;
function queueHeader(d){
 pendingHeaders.add(d);
 if(!headerFrame)headerFrame=requestAnimationFrame(()=>{
  headerFrame=0;const work=[...pendingHeaders];pendingHeaders.clear();work.forEach(update);
 });
}
const obs=new MutationObserver(records=>{
 for(const m of records){
  const d=m.target.closest?.('dialog,#travelBar');
  if(d&&(d.id==='travelBar'||d.open||tracked.has(d))){
   const h=tracked.get(d);
   if(m.type==='attributes'||d===m.target||!h?.isConnected||h.contains(m.target))queueHeader(d);
  }
  if(m.target===document.body)for(const n of [...m.addedNodes,...m.removedNodes])if(n.tagName==='DIALOG'&&(n.open||tracked.has(n)))queueHeader(n);
 }
});
obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-view']});
document.querySelectorAll('dialog[open],#travelBar').forEach(update);
window.addEventListener('resize',()=>tracked.forEach((_,d)=>update(d)));
})();
