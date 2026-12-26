
'use strict';
// v1.1.11 — Mochila interativa, sacos utilizáveis e entregas únicas.
const CARAVAN_TIERS = Object.freeze([
    {level:1,name:'Simples',capacity:9,image:'assets/images/v110_carroca_nivel_1.webp'},
    {level:2,name:'Média',capacity:18,image:'assets/images/v110_carroca_nivel_2.webp'},
    {level:3,name:'Grande',capacity:27,image:'assets/images/v110_carroca_nivel_3.webp'}
]);
let caravanPage=0, caravanSlide='', caravanDragging=null, caravanSuppressClickUntil=0, caravanPointer=null;
const caravanDialog=document.createElement('dialog');
caravanDialog.id='caravanDialog';caravanDialog.setAttribute('aria-label','Carroça e baús');document.body.append(caravanDialog);
function caravanInit(){
    if(!state.caravan||typeof state.caravan!=='object')state.caravan={level:1,slots:[],integrity:100};
    const w=state.caravan;
    w.level=[1,2,3].includes(Number(w.level))?Number(w.level):1;
    if(!Array.isArray(w.slots))w.slots=[];
    if(w.slots.length>27)w.slots=w.slots.slice(0,27);
    while(w.slots.length<27)w.slots.push(null);
    w.integrity=Number.isFinite(Number(w.integrity))?Math.max(0,Math.min(100,Math.trunc(Number(w.integrity)))):100;
    return w;
}
function caravanTier(){return CARAVAN_TIERS[caravanInit().level-1];}
function caravanUsed(){return caravanInit().slots.slice(0,caravanTier().capacity).filter(Boolean).length;}
// Danos bloqueiam os últimos espaços, inclusive itens já guardados; nenhum tesouro desaparece.
// Faixas provisórias: íntegra 75-100, desgastada 50-74, danificada 25-49,
// crítica 1-24, quebrada 0. Reparar recupera espaços automaticamente.
function caravanIntegrityFactor(value=caravanInit().integrity){
    return value===0?0:value<25?.25:value<50?.50:value<75?.75:1;
}
function caravanCondition(value=caravanInit().integrity){
    return value===0?'Quebrada':value<25?'Crítica':value<50?'Danificada':value<75?'Desgastada':'Íntegra';
}
function caravanOperationalLimit(){return Math.floor(caravanTier().capacity*caravanIntegrityFactor());}
function caravanSlotBlocked(i){return !Number.isInteger(i)||i<0||i>=caravanOperationalLimit();}
function caravanFreeAllowance(){return caravanUsableEmptySlots().length;}
function caravanUsableEmptySlots(){
    const w=caravanInit(),slots=[];
    for(let i=0;i<caravanOperationalLimit();i++)if(!w.slots[i])slots.push(i);
    return slots;
}
function caravanCanDepositAt(i){return caravanUsableEmptySlots().includes(i);}

function caravanPageSize(){return window.innerWidth<=730?5:9;}
function caravanFreeSlot(){return caravanUsableEmptySlots()[0]??-1;}
// O mestre decide individualmente quando entregar/excluir baús da fila.
// Nem reparos, nem movimentações de itens transferem recompensas automaticamente.
function caravanDeliveredUniqueKeys(){
    const keys=new Set(state.legendaryTreasuresDelivered||[]);
    for(const o of state.realm?.orgs||[])for(const lot of o.warehouse39?.slots||[])if(lot?.item.legendaryKey)keys.add(lot.item.legendaryKey);
    for(const slot of caravanInit().slots){
        if(slot?.kind==='chest')for(const drop of slot.chest?.contents||[])if(drop.item?.legendaryKey)keys.add(drop.item.legendaryKey);
        if(slot?.kind==='item'&&slot.item?.legendaryKey)keys.add(slot.item.legendaryKey);
    }
    for(const p of state.characters||[])for(const list of [p.bagSlots||[],p.equipmentSlots||[],p.preparedWeapons||[]])
        for(const item of list)if(item?.legendaryKey)keys.add(item.legendaryKey);
    return keys;
}
const caravanChestDelivering=new Set();
async function caravanDeliverChest(chest,fromPending=false){
    if(!chest?.id||caravanChestDelivering.has(chest.id))return false;
    const source=fromPending?chestPendingList():chestList();
    if(!source.some(x=>x.id===chest.id)){
        toast('Este baú já foi transferido ou não está mais cadastrado.');return false;
    }
    const direct=!travelAllowed(4);
    if(direct&&!state.characters.length){const el=$('chestEditorMsg');if(el)el.textContent='Crie um personagem antes de abrir o baú.';else toast('Crie um personagem antes de abrir o baú.');return false;}
    if(direct&&(!await openSiteDialog({title:'Abrir sem carroça?',message:'O baú sairá da biblioteca. Ao encerrar o saque, o que sobrar será perdido.',confirm:true})))return false;
    if(direct&&(!(fromPending?chestPendingList():chestList()).some(x=>x.id===chest.id)||caravanChestDelivering.has(chest.id)))return false;
    const slot=direct?-1:caravanFreeSlot();
    if(!direct&&slot<0){toast('Sem espaço operacional na carroça. Repare ou libere uma vaga antes de entregar este baú.');return false;}
    const uniqueKeys=(chest.contents||[]).map(d=>d.item?.legendaryKey).filter(Boolean);
    const already=caravanDeliveredUniqueKeys();
    if(uniqueKeys.some(key=>already.has(key))){toast('Esta lendária única já foi entregue na campanha. Não é possível duplicá-la.');return false;}
    const w=caravanInit(),oldPending=state.pendingCaravanChests,oldLibrary=chestList(),oldDelivered=state.legendaryTreasuresDelivered;
    const oldFound=state.legendaryTreasuresFound;
    caravanChestDelivering.add(chest.id);
    // A mesma unidade física deixa a biblioteca/fila antes de entrar na carroça.
    const beforeRoad=state.roadChests;
    const delivered=perishStampChest24(cloneItem(chest));
    if(direct)state.roadChests=[...(beforeRoad||[]),delivered];
    else w.slots[slot]={kind:'chest',chest:delivered};
    if(fromPending)state.pendingCaravanChests=chestPendingList().filter(x=>x.id!==chest.id);
    else state.contentLibraries.chests=oldLibrary.filter(x=>x.id!==chest.id);
    state.legendaryTreasuresDelivered=[...new Set([...(oldDelivered||[]),...uniqueKeys])];
    chestRememberLegendaries([chest]);
    try{
        await Store.flush();
        if(!fromPending&&typeof chestDialog!=='undefined'&&chestDialog.open)chestDialog.close();
        if(tab===4)renderTab();
        if(!fromPending&&typeof libDraw==='function'&&typeof libDialog!=='undefined'&&libDialog.open)libDraw();
        if(direct)roadResume();else toast('Baú transferido à carroça.');return true;
    }catch(err){
        if(direct)state.roadChests=beforeRoad;else w.slots[slot]=null;state.pendingCaravanChests=oldPending;
        state.contentLibraries.chests=oldLibrary;
        state.legendaryTreasuresDelivered=oldDelivered;state.legendaryTreasuresFound=oldFound;
        toast('Não foi possível salvar a entrega.');return false;
    }finally{caravanChestDelivering.delete(chest.id);}
}
// O mestre pode entregar diretamente um saco cadastrado, sem obrigá-lo a
// incluir o saco em um baú. Cada entrega ocupa um espaço e preserva o modelo.
async function caravanDeliverSack(sack){
 if(!travelAllowed(4)){const el=$('sackPreviewMsg');if(el)el.textContent='A carroça está bloqueada.';return false;}
 if(!sack||!['Pequeno','Médio','Grande'].includes(sack.size)||!validMoney(sack.coins)||
    chestCoinValue(sack.coins)>CHEST_SACK_MAX_GOLD[sack.size]*10000){
   toast('Saco de moedas inválido. Confira o cadastro antes de entregar.');return false;
 }
 const slot=caravanFreeSlot();
 if(slot<0){toast('Sem espaço operacional na carroça. Repare ou libere uma vaga antes de entregar este saco.');return false;}
 const w=caravanInit(),item=chestSackEquipment(sack);
 // Cria uma unidade física na carroça, mas mantém o modelo de moedas cadastrado.
 w.slots[slot]={kind:'item',item};
 try{await Store.flush();if(tab===4)renderTab();toast('Saco de moedas entregue à carroça.');return true;}
 catch(err){w.slots[slot]=null;toast('Não foi possível salvar a entrega do saco de moedas.');return false;}
}
function caravanTopNav(){
    const w=caravanInit();
    return `<span class="market-tab-divider" aria-hidden="true"></span><span class="cv-top-title">Carroça:</span>`+
        CARAVAN_TIERS.map(t=>`<button type="button" class="market-top-control ${w.level===t.level?'active':''}" data-caravan-level="${t.level}" aria-pressed="${w.level===t.level}" title="${t.name} · ${t.capacity} espaços">${t.name}</button>`).join('')+
        `<span class="market-tab-divider" aria-hidden="true"></span><button type="button" class="market-top-control cv-integrity-control" data-caravan-integrity title="${caravanCondition()} · ${caravanOperationalLimit()} espaços operacionais; ajustar integridade">Integridade <span class="cv-integrity-meter"><i style="width:${w.integrity}%"></i></span><b>${w.integrity}/100</b><small>${caravanCondition()}</small></button>`;
}
function caravanItemArt(e){return e?.kind==='chest'?chestArt(e.chest):itemArt(e?.item);}
function caravanItemName(e){return e?.kind==='chest'?e.chest?.name||'Baú':itemName813(e?.item)||'Item';}
function caravanTile(entry,slot){
    const n=entry?caravanItemName(entry):'Espaço livre',rarity=entry?(entry.kind==='chest'?entry.chest?.rarity:entry.item?.rarity):'Comum',color=RAR_COLORS[RARITIES.indexOf(rarity)]||RAR_COLORS[0];
    const art=entry?caravanItemArt(entry):'';
    const blocked=caravanSlotBlocked(slot);
    return `<button type="button" class="cv-item-slot slot ${entry?'occupied':''} ${blocked?'cv-slot-blocked':''}" data-caravan-slot="${slot}" draggable="false" style="--rar:${color}" title="${blocked?'Espaço bloqueado — repare a carroça para acessar o item':esc(n)}" aria-label="${blocked?'Espaço bloqueado pela integridade':esc(n)}" ${blocked?'disabled':''}>${entry?(art?`<img class="item-art" src="${esc(art)}" alt="" draggable="false">`:'<span>✦</span>')+(entry.kind==='chest'?'':stackable(entry.item)&&entry.item.quantity>1?`<span class="item-qty">${entry.item.quantity}</span>`:'')+(blocked?'<svg class="cv-locked-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>':''):blocked?'<svg class="cv-locked-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>':'<span class="cv-empty-mark">+</span>'}</button>`;
}
function caravanPanel(){
    const w=caravanInit(),t=caravanTier(),p=c(),b=bag(p),cap=Rules.capacity(p),size=caravanPageSize(),pages=Math.ceil(t.capacity/size);
    caravanPage=clamp(caravanPage,0,pages-1);
    const start=caravanPage*size, slots=Array.from({length:Math.min(size,t.capacity-start)},(_,j)=>caravanTile(w.slots[start+j],start+j)).join('');
    const pending=(state.pendingCaravanChests||[]).length;
    const anim=caravanSlide;caravanSlide='';
    return `<div class="market-layout cv-layout">
       <section class="cv-player-panel cv-bag-dropzone" data-cv-zone="bag"><div class="cv-col-heading"><h2 class="bag-heading">Mochila <small>${bagCount(p)} / ${cap}</small></h2><small>${esc(p.name||'Personagem')}</small></div>
          <div class="bag cv-player-bag">${b.map((x,i)=>`<button type="button" class="slot bag-slot ${i>=cap?'locked':''} ${x?'occupied':''}" data-caravan-bag="${i}" data-bag="${i}" draggable="false" ${x&&i<cap?`style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)]||RAR_COLORS[0]}" data-tip="${esc(itemName813(x)+' · '+itemDetails(x))}" title="${esc(itemName813(x))}"`:`${i>=cap?'disabled':''} title="${i>=cap?'Bloqueado':'Espaço livre'}"`} aria-label="${x?esc(itemName813(x)):'Espaço livre'}">${x?imageMarkup(x).replace(/<img\b/g,'<img draggable="false"')+(stackable(x)&&x.quantity>1?`<span class="item-qty">${x.quantity}</span>`:''):i>=cap?'<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>':''}</button>`).join('')}</div>
       </section>
       <section class="cv-wagon-panel"><div class="cv-col-heading"><h2 class="bag-heading">Carroça ${esc(t.name)} <small title="Ocupados / espaços operacionais; itens já guardados são preservados">${caravanUsed()} / ${caravanOperationalLimit()}</small></h2>${pending?`<small class="cv-pending">${pending} baú(s) aguardando decisão do mestre</small>`:''}</div>
          <div class="cv-stage cv-stage-dropzone" data-cv-zone="wagon" aria-label="Carroça ${esc(t.name)}">
             <img class="cv-scene-art" src="${t.image}" alt="Cenário da carroça ${esc(t.name)}" draggable="false">
             <div class="cv-scene-storage"><button type="button" class="cv-page-arrow" data-caravan-page="prev" ${caravanPage===0?'disabled':''} aria-label="Itens anteriores">‹</button>
                <div class="cv-strip ${anim==='next'?'cv-slide-next':anim==='prev'?'cv-slide-prev':''}">${slots}</div>
                <button type="button" class="cv-page-arrow" data-caravan-page="next" ${caravanPage===pages-1?'disabled':''} aria-label="Mais itens">›</button></div>
          </div>
       </section>
    </div>`;
}
function caravanRefresh(){perishSweep24();if(tab===4)renderTab();persist();}
function caravanDialogOpen(html){if(caravanDialog.open)caravanDialog.close();caravanDialog.innerHTML=html+'<div class="cv-dialog-actions"><button type="button" data-cv-close>Fechar</button></div>';caravanDialog.showModal();}
function caravanChangeLevel(level){
    const w=caravanInit(),tier=CARAVAN_TIERS.find(t=>t.level===level);
    if(!tier||w.level===level)return;
    if(w.slots.some((entry,i)=>i>=tier.capacity&&!!entry)){toast('Retire os itens excedentes antes de diminuir o nível da carroça.');return;}
    w.level=level;caravanPage=0;caravanRefresh();
}
function caravanOpenIntegrity(){
    const w=caravanInit();
    caravanDialogOpen(`<h2>Integridade da carroça</h2><div class="cv-health-track"><span style="width:${w.integrity}%"></span></div><p class="cv-health-value">${w.integrity}/100 · ${caravanCondition()}</p><p class="cv-integrity-summary" id="cvIntegritySummary">${caravanOperationalLimit()} de ${caravanTier().capacity} espaços operacionais · ${caravanFreeAllowance()} livres</p><label class="cv-health-label">Integridade atual <input id="cvHealthValue" type="number" min="0" max="100" step="1" value="${w.integrity}"></label><p class="cv-integrity-help">Os itens nos espaços bloqueados ficam disponíveis após o reparo.</p><div class="cv-dialog-actions"><button type="button" data-cv-health-adjust="-10">−10</button><button type="button" data-cv-health-adjust="10">+10</button><button type="button" data-cv-health-save>Aplicar</button></div>`);
}
function caravanCommitIntegrity(){const input=caravanDialog.querySelector('#cvHealthValue'),n=Number(input?.value);if(!Number.isInteger(n)||n<0||n>100){toast('Informe um valor de 0 a 100.');return;}caravanInit().integrity=n;caravanDialog.close();caravanRefresh();}
function caravanStoreItemAt(item,slot){
    const w=caravanInit(),cap=caravanTier().capacity;
    if(!Number.isInteger(slot)||slot<0||slot>=cap||caravanSlotBlocked(slot))return false;
    perishStamp24(item);
    const dest=w.slots[slot];
    if(dest){if(dest.kind!=='item'||!canMerge(dest.item,item))return false;const sum=dest.item.quantity+item.quantity;if(!Number.isSafeInteger(sum)||sum>1000000)return false;dest.item.quantity=sum;return true;}
    if(!caravanCanDepositAt(slot))return false;
    w.slots[slot]={kind:'item',item:cloneItem(item)};return true;
}
// Mover um item para dentro de um baú é uma transferência, nunca uma cópia.
// A capacidade limita as posições ocupadas (uma pilha de itens ocupa um espaço).
function caravanPutItemInChest(source,chestSlot){
    const w=caravanInit(),destination=w.slots[chestSlot];
    if(caravanSlotBlocked(chestSlot)||destination?.kind!=='chest'){
        toast('O baú está indisponível. Repare a carroça se o espaço estiver bloqueado.');return false;
    }
    const chest=destination.chest;
    if(chestSecurityNeedsAttention(chest)){toast('Abra ou destranque este baú antes de guardar itens.');return false;}
    if(!chest||!Array.isArray(chest.contents)){toast('Conteúdo do baú inválido.');return false;}
    const capacity=Number(chest.capacity);
    if(!Number.isInteger(capacity)||capacity<1||capacity>30){toast('A capacidade deste baú é inválida.');return false;}
    if(chest.contents.length>=capacity){toast('Este baú está cheio. Retire algum item antes de guardar outro.');return false;}
    let item=null;
    if(source.kind==='bag'){
        const p=c();
        if(!Number.isInteger(source.index)||source.index<0||source.index>=Rules.capacity(p))return false;
        item=bag(p)[source.index];
        if(!item)return false;
        // Remova o item da origem somente depois de validar o destino.
        chest.contents.push({id:itemId(),type:'item',item:cloneItem(item)});
        bag(p)[source.index]=null;
    }else if(source.kind==='wagon'){
        if(!Number.isInteger(source.index)||source.index===chestSlot||caravanSlotBlocked(source.index))return false;
        const original=w.slots[source.index];
        if(original?.kind!=='item'||!original.item)return false; // Sem baús dentro de baús.
        item=original.item;
        chest.contents.push({id:itemId(),type:'item',item:cloneItem(item)});
        w.slots[source.index]=null;
    }else return false;
    caravanRefresh();toast('Item guardado no baú.');return true;
}
function caravanMoveBagToWagon(i,target){
    const p=c(),x=bag(p)[i];if(!x||i>=Rules.capacity(p))return false;
    const begin=caravanPage*caravanPageSize(),end=Math.min(begin+caravanPageSize(),caravanTier().capacity);
    let autoSlot=-1;
    if(target===undefined){for(let j=begin;j<end;j++)if(caravanCanDepositAt(j)){autoSlot=j;break;}if(autoSlot<0)autoSlot=caravanFreeSlot();}
    const slot=target===undefined?autoSlot:target;
    if(slot<0||!caravanStoreItemAt(x,slot)){toast('Sem espaço disponível. Se a carroça estiver danificada, repare para liberar vagas.');return false;}
    bag(p)[i]=null;caravanRefresh();return true;
}
function caravanMoveWagonToBag(i,target){
    const w=caravanInit(),entry=w.slots[i];if(caravanSlotBlocked(i)||!entry||entry.kind!=='item')return false;
    const p=c(),x=cloneItem(entry.item);
    const b=bag(p),cap=Rules.capacity(p);
    if(target!==undefined){
        if(target<0||target>=cap){toast('Espaço bloqueado na mochila.');return false;}
        const dest=b[target];
        if(dest){if(!canMerge(dest,x)){toast('Escolha um espaço livre na mochila.');return false;}const sum=dest.quantity+x.quantity;if(!Number.isSafeInteger(sum))return false;dest.quantity=sum;}
        else b[target]=x;
    }else if(!bagPlace(p,x)){toast('A mochila está cheia.');return false;}
    w.slots[i]=null;caravanRefresh();return true;
}
function caravanMoveWithinWagon(from,to){
    const w=caravanInit();if(from===to||from<0||to<0||to>=caravanTier().capacity||!w.slots[from])return false;
    if(caravanSlotBlocked(from)||caravanSlotBlocked(to)||w.slots[to]||!caravanCanDepositAt(to)){toast('Espaço indisponível; repare a carroça para liberar vagas.');return false;}
    w.slots[to]=w.slots[from];w.slots[from]=null;caravanRefresh();return true;
}
function caravanSlotMenu(i){
    if(caravanSlotBlocked(i)){toast('Espaço bloqueado. Repare a carroça para acessar o conteúdo.');return;}
    const entry=caravanInit().slots[i];if(!entry)return;
    if(entry.kind==='chest'){
        if(chestSecurityNeedsAttention(entry.chest)){chestSecurityOpenDialog(i);return;}
        const chest=entry.chest,drops=Array.isArray(chest.contents)?chest.contents:[];
        const count=drops.length,cap=Math.max(count,Math.max(1,Number(chest.capacity)||1));
        // Os espaços livres continuam visíveis. Esvaziar nunca restaura itens do modelo.
        const content=`<div class="cv-chest-contents">${Array.from({length:cap},(_,k)=>{
            const drop=drops[k];
            return drop?`<div class="cv-chest-drop ${chestDropUnique(drop)?'cv-unique-drop':''}"><img src="${esc(chestDropArt(drop))}" alt=""><div><strong>${esc(chestDropName(drop))}</strong><small>${esc(drop.type==='sack'?'Saco de moedas':drop.item?.rarity||'Item')} · espaço ${k+1}/${cap}</small></div><button type="button" data-cv-take-drop="${i}" data-cv-drop-index="${k}" title="Retirar este item para a mochila">Retirar</button></div>`:
                `<div class="cv-chest-drop cv-chest-empty"><span aria-hidden="true">＋</span><small>Espaço ${k+1} livre</small></div>`;
        }).join('')}</div>`;
        // O mestre ainda pode acionar uma armadilha manual mesmo depois de abrir.
        const sec=chestSecurityConfig(chest),st=chestSecurityStatus(chest);
        const trigger=sec.trap&&sec.trapTrigger==='manual'&&!st.triggered&&!st.disarmed
          ?`<label class="cv-security-actor">Personagem exposto à armadilha<select id="cvChestActor">${(state.characters||[]).map(p=>`<option value="${esc(p.marketId)}">${esc(p.name||'Personagem')}</option>`).join('')}</select></label><div class="cv-security-buttons"><button type="button" data-cv-security-action="trap" data-cv-security-slot="${i}">⚠️ Acionar armadilha (mestre)</button></div>`:'';
        caravanDialogOpen(`<h2>${esc(chest.name)}</h2><div class="cv-dialog-item"><img src="${esc(chestArt(chest))}" alt=""><div><strong>${esc(chest.rarity)} · ${cap} espaços</strong><small>${count}/${cap} ocupado(s) — arraste itens da mochila ou da carroça sobre este baú para guardar.</small></div></div>${trigger}${content}<div class="cv-dialog-actions"><button type="button" class="cv-delete-chest" data-cv-delete-chest="${i}">Excluir baú</button></div>`);
        return;
    }
    const x=entry.item;
    if(x?.treasureSack){sackStorageOpen('wagon',i);return;}
    caravanDialogOpen(`<h2>${esc(itemName813(x))}</h2><div class="cv-dialog-item">${imageMarkup(x)}<div><strong>${esc(x.category)} · ${esc(x.rarity)}</strong><small>${inscription813(itemDetails(x),x.forgeSpell?.name)}</small></div></div>`);
}
async function caravanDeleteChest(i){
    if(caravanSlotBlocked(i))return;
    const w=caravanInit(),entry=w.slots[i];if(entry?.kind!=='chest')return;
    const total=entry.chest?.contents?.length||0;
    const confirmed=await openSiteDialog({title:'Excluir este baú?',message:`O baú “${entry.chest?.name||'Baú'}” e ${total} item(ns) guardado(s) serão excluídos definitivamente. Esta ação não poderá ser desfeita.`,confirm:true,danger:true});
    if(confirmed!==true||w.slots[i]!==entry)return;
    w.slots[i]=null;
    try{await Store.flush();caravanDialog.close();caravanRefresh();toast('Baú e conteúdo excluídos.');}
    catch(err){w.slots[i]=entry;toast('Não foi possível salvar a exclusão do baú.');}
}
function caravanTakeChestDrop(i,k){
    if(caravanSlotBlocked(i))return;
    const entry=caravanInit().slots[i];if(entry?.kind!=='chest'||!Array.isArray(entry.chest.contents))return;
    if(chestSecurityNeedsAttention(entry.chest)){toast('Baú trancado ou ainda não aberto.');return;}
    const drop=entry.chest.contents[k];if(!drop)return;
    const item=drop.type==='sack'?chestSackEquipment(drop):drop.type==='item'?cloneItem(drop.item):null;
    if(!item){toast('Recompensa inválida.');return;}
    if(!bagPlace(c(),item)){toast('Não há espaço na mochila para este tesouro.');return;}
    entry.chest.contents.splice(k,1);
    caravanDialog.close();caravanRefresh();caravanSlotMenu(i);
}
function caravanChangePage(delta){
    const max=Math.ceil(caravanTier().capacity/caravanPageSize())-1;
    const next=clamp(caravanPage+delta,0,max);if(next===caravanPage)return;
    caravanPage=next;caravanSlide=delta>0?'next':'prev';renderTab();
}
function caravanHandleDrop(source,dest){
    if(!source||!dest)return false;
    if(dest.kind==='wagon'&&Number.isInteger(dest.index)&&caravanInit().slots[dest.index]?.kind==='chest')
        return caravanPutItemInChest(source,dest.index);
    if(source.kind==='bag'&&dest.kind==='wagon')return caravanMoveBagToWagon(source.index,dest.index);
    if(source.kind==='wagon'&&dest.kind==='bag')return caravanMoveWagonToBag(source.index,dest.index);
    if(source.kind==='wagon'&&dest.kind==='wagon'&&dest.index!==undefined)return caravanMoveWithinWagon(source.index,dest.index);
    return false;
}
function caravanSource(el){
    const bagEl=el?.closest('[data-caravan-bag]'),wagonEl=el?.closest('[data-caravan-slot]');
    if(bagEl){const i=Number(bagEl.dataset.caravanBag);return bag(c())[i]?{kind:'bag',index:i}:null;}
    if(wagonEl){const i=Number(wagonEl.dataset.caravanSlot);return !caravanSlotBlocked(i)&&caravanInit().slots[i]?{kind:'wagon',index:i}:null;}
    return null;
}
function caravanDestination(el){
    const bagEl=el?.closest('[data-caravan-bag]'),wagonEl=el?.closest('[data-caravan-slot]');
    if(bagEl)return{kind:'bag',index:Number(bagEl.dataset.caravanBag)};
    if(wagonEl)return{kind:'wagon',index:Number(wagonEl.dataset.caravanSlot)};
    if(el?.closest('[data-cv-zone="wagon"]'))return{kind:'wagon'};
    if(el?.closest('[data-cv-zone="bag"]'))return{kind:'bag'};
    return null;
}
function caravanClearDrag(){
    document.querySelectorAll('.cv-drop-hover,.cv-dragging').forEach(x=>x.classList.remove('cv-drop-hover','cv-dragging'));
    caravanDragging=null;
    if(caravanPointer?.ghost)caravanPointer.ghost.remove();
    if(caravanPointer?.el&&caravanPointer.pointerId!==undefined){
        try{if(caravanPointer.el.hasPointerCapture(caravanPointer.pointerId))caravanPointer.el.releasePointerCapture(caravanPointer.pointerId);}catch(_){}
    }
    caravanPointer=null;
}
document.addEventListener('dragstart',e=>{
    if(tab===4&&e.target.closest('#content')){e.preventDefault();return;}
    if(tab!==4||!e.target.closest('#content'))return;
    const source=caravanSource(e.target);if(!source){e.preventDefault();return;}
    if(source.kind==='wagon'&&caravanInit().slots[source.index]?.kind==='chest'){
        // Baús permanecem na carroça; os itens são retirados individualmente.
        e.preventDefault();return;
    }
    caravanDragging=source;e.target.classList.add('cv-dragging');
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','bregathyel-carroca');
});
document.addEventListener('dragover',e=>{
    if(tab!==4||!caravanDragging)return;
    const d=caravanDestination(e.target);if(!d)return;
    e.preventDefault();e.dataTransfer.dropEffect='move';
    document.querySelectorAll('.cv-drop-hover').forEach(x=>x.classList.remove('cv-drop-hover'));
    e.target.closest('[data-caravan-slot],[data-caravan-bag],[data-cv-zone]')?.classList.add('cv-drop-hover');
});
document.addEventListener('drop',e=>{
    if(tab!==4||!caravanDragging)return;
    const d=caravanDestination(e.target);if(!d)return;
    e.preventDefault();const s=caravanDragging;caravanSuppressClickUntil=Date.now()+300;
    caravanClearDrag();caravanHandleDrop(s,d);
});
document.addEventListener('dragend',()=>{if(caravanDragging)caravanSuppressClickUntil=Date.now()+250;caravanClearDrag();});
// Toque e arraste em telas sensíveis ao toque: evita exigir um botão de depósito/saque.
document.addEventListener('pointerdown',e=>{
    if(tab!==4||e.button!==0||caravanDialog.open||!e.target.closest('#content'))return;
    const el=e.target.closest('[data-caravan-slot],[data-caravan-bag]'),src=caravanSource(el);
    if(!el||!src||(src.kind==='wagon'&&caravanInit().slots[src.index]?.kind==='chest'))return;
    caravanPointer={src,startX:e.clientX,startY:e.clientY,moved:false,el,ghost:null,pointerId:e.pointerId};
    try{el.setPointerCapture(e.pointerId);}catch(_){}
},{passive:true});
document.addEventListener('pointermove',e=>{
    const d=caravanPointer;if(!d)return;
    if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<10)return;
    if(!d.moved){
        d.moved=true;const ghost=d.el.cloneNode(true);
        ghost.removeAttribute('data-caravan-slot');ghost.removeAttribute('data-caravan-bag');
        ghost.className+=' cv-drag-ghost';ghost.removeAttribute('style');document.body.appendChild(ghost);d.ghost=ghost;
        d.el.classList.add('cv-dragging');
    }
    if(e.cancelable)e.preventDefault();
    d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
    document.querySelectorAll('.cv-drop-hover').forEach(x=>x.classList.remove('cv-drop-hover'));
    const at=document.elementFromPoint(e.clientX,e.clientY);
    at?.closest('[data-caravan-slot],[data-caravan-bag],[data-cv-zone]')?.classList.add('cv-drop-hover');
},{passive:false});
document.addEventListener('pointerup',e=>{
    const d=caravanPointer;if(!d||d.pointerId!==e.pointerId)return;
    if(d.moved){const at=document.elementFromPoint(e.clientX,e.clientY),target=caravanDestination(at);caravanSuppressClickUntil=Date.now()+350;const source=d.src;caravanClearDrag();caravanHandleDrop(source,target);}else caravanClearDrag();
});
document.addEventListener('pointercancel',()=>caravanClearDrag());
document.addEventListener('click',e=>{
    if(tab===4&&Date.now()<caravanSuppressClickUntil&&e.target.closest('#content [data-caravan-bag],#content [data-caravan-slot]')){
        e.preventDefault();e.stopImmediatePropagation();
    }
},true);
document.addEventListener('click',e=>{
    const level=e.target.closest('[data-caravan-level]');if(level&&tab===4){caravanChangeLevel(Number(level.dataset.caravanLevel));return;}
    if(tab===4&&e.target.closest('[data-caravan-integrity]')){caravanOpenIntegrity();return;}
    const b=e.target.closest('[data-caravan-bag],[data-caravan-slot],[data-caravan-page]');
    if(b&&tab===4&&b.closest('#content')){
        if(Date.now()<caravanSuppressClickUntil)return;
        if(b.hasAttribute('data-caravan-page')){caravanChangePage(b.dataset.caravanPage==='next'?1:-1);return;}
        if(b.hasAttribute('data-caravan-slot'))caravanSlotMenu(Number(b.dataset.caravanSlot));
        // Os botões da mochila têm data-bag e usam o mesmo menu da Mochila/Mercado.
        return;
    }
    if(!caravanDialog.open)return;
    const btn=e.target.closest('[data-cv-close],[data-cv-take-drop],[data-cv-delete-chest],[data-cv-health-adjust],[data-cv-health-save],[data-cv-security-action]');
    if(!btn||!caravanDialog.contains(btn))return;
    if(btn.hasAttribute('data-cv-close')){caravanDialog.close();return;}
    if(btn.hasAttribute('data-cv-security-action')){void chestSecurityAction(Number(btn.dataset.cvSecuritySlot),btn.dataset.cvSecurityAction);return;}
    if(btn.hasAttribute('data-cv-delete-chest')){void caravanDeleteChest(Number(btn.dataset.cvDeleteChest));return;}
    if(btn.hasAttribute('data-cv-take-drop')){caravanTakeChestDrop(Number(btn.dataset.cvTakeDrop),Number(btn.dataset.cvDropIndex));return;}
    if(btn.hasAttribute('data-cv-health-adjust')){const el=caravanDialog.querySelector('#cvHealthValue');el.value=clamp(Number(el.value)+Number(btn.dataset.cvHealthAdjust),0,100);caravanHealthPreview();return;}
    if(btn.hasAttribute('data-cv-health-save'))caravanCommitIntegrity();
});

// Prévia do efeito dos danos sem gravar mudanças na campanha antes de Aplicar.
function caravanHealthPreview(){
    const f=caravanDialog.querySelector('#cvHealthValue');if(!f)return;
    const v=clamp(Math.trunc(Number(f.value)||0),0,100),tier=caravanTier();
    const limit=Math.floor(tier.capacity*caravanIntegrityFactor(v)),free=Math.max(0,limit-caravanUsed());
    const status=caravanDialog.querySelector('#cvIntegritySummary');
    if(status)status.textContent=`${limit} de ${tier.capacity} espaços operacionais · ${free} livres`;
    const label=caravanDialog.querySelector('.cv-health-value');if(label)label.textContent=`${v}/100 · ${caravanCondition(v)}`;
    const bar=caravanDialog.querySelector('.cv-health-track span');if(bar)bar.style.width=v+'%';
}
caravanDialog.addEventListener('input',e=>{if(e.target.id==='cvHealthValue')caravanHealthPreview();});

