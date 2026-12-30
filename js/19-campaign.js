

'use strict';
// v1.1.14 — Cada campanha tem seu nome e uma linha de progresso independente.
// Bibliotecas do mestre são mantidas; recompensas físicas, aventureiros e registros
// das lendárias únicas não migram para uma nova campanha.
$('campaignLabel').onclick=()=>{
    const d=restDialogMake('campaignTitleEdit');
    d.innerHTML=`<form><h2>Nome da campanha</h2><label><input name="campaignTitle" aria-label="Nome da campanha" required maxlength="120" value="${esc(state.campaignName||'')}" placeholder="Nome da aventura"></label><small role="alert"></small><div class="journal-actions"><button type="button">Cancelar</button><button type="submit">Salvar</button></div></form>`;
    const f=d.querySelector('form');
    f.querySelector('[type=button]').onclick=()=>d.close();
    d.oncancel=e=>{if(f.inert)e.preventDefault()};
    f.onsubmit=async e=>{
       e.preventDefault();if(f.inert)return;f.inert=true;
       try{await campaignRename(f.elements.campaignTitle.value);d.close();}
       catch(err){f.querySelector('small').textContent=err.message;}
       finally{f.inert=false;}
    };
    d.showModal();f.elements.campaignTitle.select();
};
function campaignName(){
 const raw=String(state.campaignName||'').trim();
 return raw||'Campanha sem nome';
}
function campaignCleanName(raw){
 const s=String(raw||'').trim();
 if(!s||s.length>120||/[<>]/.test(s))throw Error('Digite um nome válido para a campanha (até 120 caracteres).');
 return s;
}
function campaignBackupFilename(name=campaignName()){
 let safe=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,65);
 if(!safe)safe='Campanha';
 return `Bregathyel_${safe}_${new Date().toISOString().slice(0,10)}.json`;
}
async function campaignRename(raw){
 const name=campaignCleanName(raw),before=state.campaignName;
 state.campaignName=name;
 try{await Store.flush();}catch(err){state.campaignName=before;throw Error('Não foi possível salvar o nome da campanha.');}
 showCampaignLabel();
 return name;
}
function campaignNewState(newName,previous=state){
 const libraries=cloneItem(previous.contentLibraries||{});
 // Baús cadastrados são moldes reutilizáveis; conteúdos que foram sorteados
 // ou preparados para a aventura anterior nunca atravessam a nova campanha.
 if(Array.isArray(libraries.chests)){
   libraries.chests=libraries.chests.map(chest=>({
       ...chest,contents:[],securityStatus:{unlocked:false,disarmed:false,triggered:false,opened:false}
   }));
 }
 // Comerciantes e regiões continuam cadastrados, mas não carregam armas únicas
 // adquiridas na aventura anterior para o estoque da próxima.
 const oldMarket=previous.market||{};
 const npcs=Array.isArray(oldMarket.npcs)?cloneItem(oldMarket.npcs):[];
 for(const n of npcs){
   delete n.week25;
   if(Array.isArray(n.stock))n.stock=n.stock.map(x=>x&&isHiddenLegendaryTreasure(x)?null:x);
 }
 const m={...oldMarket,npcs,regions:cloneItem(oldMarket.regions||['Padrão']),
    listings:[],history:[],incidents:[]};
 return {
   campaignName:campaignCleanName(newName),dark:previous.dark!==false,volume:previous.volume??70,
   characters:[],active:0,arena:null,combatActive:false,
   bestiary:cloneItem(previous.bestiary||[]),contentLibraries:libraries,
   librarySeparationV0942:true,market:m,journal:{notes:[],quests:[],npcs:[]},
   caravan:{level:1,slots:[],integrity:100},pendingCaravanChests:[],
   travelAccess:{market:false,wagon:false},roadChests:[],
   legendaryTreasuresFound:[],legendaryTreasuresDelivered:[]
 };
}
// A primeira campanha não tem progresso para arquivar. O personagem Aelarion
// gerado como demonstração inicial não é uma aventura criada pelo mestre.
// Bibliotecas cadastradas são mantidas sem alteração (exceto baús preenchidos).
function campaignStarterCharacter(p){
 if(!p||typeof p!=='object')return false;
 const base=fresh();
 const fields=['name','race','class','subclass','level','attrs','initialAttrs','hp','mp','xp','movement','coins','kills','sex','photo'];
 if(fields.some(k=>JSON.stringify(p[k])!==JSON.stringify(base[k])))return false;
 for(const k of ['killHistory','bagSlots','equipmentSlots','preparedWeapons','learnedSpells','learnedSkills']){
   if(p[k]!==undefined&&(!Array.isArray(p[k])||p[k].some(Boolean)))return false;
 }
 if((p.restState?.conditions||[]).length)return false;
 if(Object.values(p.restState?.cooldowns||{}).some(Boolean))return false;
 return true;
}
function campaignHasProgress(s=state){if(s.realm&&(s.realm.day||s.realm.events?.length||s.realm.orgs?.length||s.realm.bank?.history?.length||s.realm.bank?.pic||s.realm.bank?.cash!==100000000||s.realm.bank?.title!=='Banco Real'||s.realm.era))return true;
 if(String(s.campaignName||'').trim())return true;
 const players=Array.isArray(s.characters)?s.characters:[];
 if(players.length>1||players.length===1&&!campaignStarterCharacter(players[0]))return true;
 if(s.arena||s.combatActive)return true;
 if((s.roadChests||[]).length||(s.pendingCaravanChests||[]).length||(s.legendaryTreasuresFound||[]).length||(s.legendaryTreasuresDelivered||[]).length)return true;
 if((s.journal?.npcs||[]).length||(s.journal?.notes||[]).length||(s.journal?.quests||[]).length)return true;
 if((s.market?.listings||[]).length||(s.market?.history||[]).length||(s.market?.incidents||[]).length)return true;
 if((s.caravan?.slots||[]).some(Boolean))return true;
 if((s.contentLibraries?.chests||[]).some(ch=>Array.isArray(ch.contents)&&ch.contents.length))return true;
 // Não perder silenciosamente equipamentos de comerciantes, sobretudo únicas.
 if((s.market?.npcs||[]).some(n=>(n.stock||[]).some(Boolean)))return true;
 return false;
}
async function campaignStartNew(newName){
 if(Store.blocked)throw Error('O armazenamento atual está protegido. Exporte os dados originais antes de continuar.');
 const name=campaignCleanName(newName),before=state;
 const next=campaignNewState(name,before);
 // Não exigir backup quando não há nenhuma aventura/progresso para arquivar.
 // Campanhas existentes só são reiniciadas após exportação completa bem-sucedida.
 if(campaignHasProgress(before)&&!(await downloadJSON(backupPayload(),campaignBackupFilename())))
    throw Error('Não foi possível gerar o backup. A campanha atual foi preservada. Abra o site publicado para exportar antes de reiniciar.');
 adoptLoadedState(next);
 try{await Store.flush();}
 catch(err){adoptLoadedState(before);throw Error('Falha ao salvar a nova campanha. Os dados anteriores foram restaurados.');}
 tab=0;
 marketView='npcs';marketNpc='';marketPage=0;caravanPage=0;
 if(typeof chestReservedLegendKeys!=='undefined')chestReservedLegendKeys.clear();
 marketInit();render();
 return true;
}
function campaignNewOpen(){
 const dlg=restDialogMake('newCampaignDialog');
 const hasPrevious=campaignHasProgress();
 dlg.innerHTML=`<h2>🏰 ${hasPrevious?'Nova campanha':'Criar primeira campanha'}</h2><p>Os personagens, mochilas, carroça, recompensas, diário, progresso e histórico de lendárias únicas serão reiniciados. As 12 armas únicas voltarão ao sorteio.</p>
 <p><strong>Serão preservados:</strong> monstros, equipamentos, magias e habilidades cadastrados, regiões, comerciantes e modelos de baús e sacos. Baús personalizados continuam cadastrados, porém com seus espaços <strong>vazios</strong>, para não duplicar recompensas antigas.</p>
 <p>${hasPrevious?'Antes de reiniciar a aventura, será obrigatório baixar um <strong>backup completo da campanha atual</strong>.':'Você ainda não tem uma campanha para arquivar. Pode começar diretamente, sem precisar de backup nem de conexão com a internet.'}</p>
 <label>Nome da nova campanha<input id="newCampaignName" maxlength="120" placeholder="Ex.: A Maldição do Reino Perdido" required></label>
 <p id="newCampaignError" role="alert"></p><div class="campaign-new-actions"><button type="button" id="newCampaignCancel">Cancelar</button><button type="button" id="newCampaignConfirm">${hasPrevious?'Backup e iniciar campanha':'Criar campanha'}</button></div>`;
 const error=dlg.querySelector('#newCampaignError'),button=dlg.querySelector('#newCampaignConfirm');
 dlg.querySelector('#newCampaignCancel').onclick=()=>dlg.close();
 button.onclick=async()=>{
   if(button.disabled)return;
   let name;try{name=campaignCleanName(dlg.querySelector('#newCampaignName').value);}catch(e){error.textContent=e.message;return;}
   const existing=campaignHasProgress();
   const agreed=await openSiteDialog({title:existing?'Começar uma nova campanha?':'Criar primeira campanha?',message:existing?`Deseja guardar um backup de “${campaignName()}” e iniciar “${name}”? Personagens e progresso serão reiniciados, mas suas bibliotecas serão preservadas.`:`Criar “${name}”? O jogo ainda não possui progresso para arquivar. As bibliotecas cadastradas serão preservadas.`,confirm:true,danger:existing});
   if(agreed!==true)return;
   button.disabled=true;error.textContent='';
   try{await campaignStartNew(name);dlg.close();toast(existing?'Nova campanha criada. Guarde o backup da aventura anterior.':'Sua primeira campanha foi criada!');}
   catch(e){error.textContent=e.message||'Não foi possível iniciar a campanha.';}
   finally{button.disabled=false;}
 };
 if(!dlg.open)dlg.showModal();
}


