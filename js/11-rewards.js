

// ==============================================================================
// RESUMO DE BATALHA E RECOMPENSAS
// ==============================================================================
const battleSummaryDialog = restDialogMake('battleSummaryDialog');
battleSummaryDialog.setAttribute('aria-label', 'Resumo da batalha');
function battleSummaryPlayers(a) {
    const seen = new Set();
    return [...a.participants,...(a.fledPlayers||[])].filter(x => {
        if (x.kind !== 'player' || seen.has(x.playerId) || !arenaPlayer(x))
            return false;
        seen.add(x.playerId);
        return true;
    });
}

// Modelos padrão e do mestre, sem exigir a cópia dos modelos para a biblioteca.
function battleRewardCatalog(){
 return [
   ...BAG_BASIC_MODELS.filter(x=>!isHiddenLegendaryTreasure(x)).map(x=>({key:'basic:'+x.id,template:x,origin:'Padrão'})),
   ...libList('equipment').filter(x=>!isHiddenLegendaryTreasure(x)).map(x=>({key:'custom:'+x.id,template:x,origin:'Criado'})),
   ...chestSackList().map(x=>({key:'sack:'+x.id,template:chestSackEquipment(x),origin:'Saco de moedas'}))
 ].sort((a,b)=>a.template.name.localeCompare(b.template.name,'pt-BR'));
}
function battleChestCatalog(){
 return [...CHEST_PRESETS.map(x=>({key:'basic:'+x.id,model:x,origin:'Padrão'})),...chestList().map(x=>({key:'custom:'+x.id,model:x,origin:'Criado'}))];
}
// A carroça recebe baús quando houver espaço; excedentes permanecem aguardando na campanha.
function battlePreparedChests(chosen){
 const results=[],seenCustom=new Set();
 // Armas únicas já presentes em recompensas pendentes, na carroça ou nas fichas.
 const existingUnique=new Set([
   ...caravanDeliveredUniqueKeys(),
   ...chestPendingList().flatMap(c=>(c.contents||[]).map(d=>d.item?.legendaryKey).filter(Boolean))
 ]);
 try{
   for(const {model,quantity} of chosen){
     if(!model||!Number.isInteger(quantity)||quantity<1||quantity>20)throw Error('Baú ou quantidade inválidos.');
     for(let i=0;i<quantity;i++){
       const isPreset=String(model.id||'').startsWith('chest-default-');
       if(!isPreset){
         if(quantity!==1||seenCustom.has(model.id))throw Error('Cada baú personalizado é único e só pode ser entregue uma vez.');
         seenCustom.add(model.id);
       }
       const box=isPreset?chestDefaultCopy(model):cloneItem(model);
       // Cópias de modelos padrão são salvas com um novo id. O sorteio deve
       // reconhecer suas regras originais, não só o prefixo de seu id.
       // Baús personalizados não têm seus conteúdos alterados na entrega.
       const standard=chestPresetRules(box);
       if(standard && !box.prepared25 && !(box.contents?.length))chestRandomize(box);
       if(isPreset)box.id=itemId();
       else if(!box.prepared25)box.battleSourceChestId=model.id;
       else delete box.battleSourceChestId;
       delete box.prepared25;delete box.original25; // Consumir a instância cadastrada no Bestiário.
       box.receivedAt=new Date().toISOString();box.receivedFrom='Vitória na arena';
       results.push(box);
       for(const drop of box.contents||[]){
         const key=drop.item?.legendaryKey;
         if(!key)continue;
         if(existingUnique.has(key))throw Error('A arma lendária única deste baú já existe em outra recompensa da campanha.');
         existingUnique.add(key);chestReservedLegendKeys.add(key);
       }
     }
   }
   return results;
 }finally{chestReservedLegendKeys.clear();}
}
// Preparar a recompensa sem alterar a ficha original, usando as regras existentes.
function battleRewardPlan(p, xp, coins, items) {
    const old = Number(p.xp);
    if (!Number.isSafeInteger(xp) || xp < 0 || !Number.isSafeInteger(old) || old < 0 || !Number.isSafeInteger(old + xp))
        throw Error('XP inválido para ' + p.name + '.');
    if (!validMoney(coins))
        throw Error('Moedas inválidas para ' + p.name + '.');
    let wallet;
    try {
        wallet = coinSplit(coinTotal(coinsOf(p)) + coinTotal(coins));
    }
    catch {
        throw Error('Limite de moedas excedido para ' + p.name + '.');
    }
    const plan = { p, xp: old + xp, coins: wallet };
    if (items.length) {
        const trial = cloneItem(p);
        const grouped = new Map();
        for (const { template, quantity } of items) {
            if (!template || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000)
                throw Error('Item ou quantidade inválida para ' + p.name + '.');
            const g = grouped.get(template.id);
            if (g) {
                g.quantity += quantity;
                if (g.quantity > 1000000)
                    throw Error('Quantidade máxima excedida para ' + p.name + '.');
            }
            else
                grouped.set(template.id, { template, quantity });
        }
        for (const { template, quantity } of grouped.values()) {
            const q = libTemplate('equipment', template);
            q.id = itemId();
            q.quantity = quantity;
            if (!marketRoom(trial, q))
                throw Error('Mochila de ' + p.name + ' sem espaço para ' + q.name + '. Remova ou ajuste a recompensa antes de confirmar.');
        }
        plan.bagSlots = trial.bagSlots;
    }
    return plan;
}

function deliverChests47(foundChests,w,oldRoad,oldDelivered){
 let sent=0,waiting=0;
        if(foundChests.length){
            const sourceIds=foundChests.map(ch=>ch.battleSourceChestId).filter(Boolean);
            const registered=chestList();
            if(sourceIds.some(id=>!registered.some(c=>c.id===id)))
                throw Error('Um baú personalizado não está mais disponível no Bestiário.');
            if(sourceIds.length){
                state.contentLibraries.chests=registered.filter(c=>!sourceIds.includes(c.id));
                for(const chest of foundChests)delete chest.battleSourceChestId;
            }
            // Somente a entrega do resumo verifica vagas automaticamente.
            // A fila pré-existente não é movimentada sem a decisão do mestre.
            const delivered25=foundChests.flatMap(ch=>(ch.contents||[]).map(d=>d.item?.legendaryKey).filter(Boolean));
            if(delivered25.length)state.legendaryTreasuresDelivered=[...new Set([...(oldDelivered||[]),...delivered25])];
            if(!travelAllowed(4)){
                if(!state.characters.length)throw Error('Crie um personagem para receber os tesouros.');
                state.roadChests=[...(oldRoad||[]),...foundChests.map(ch=>perishStampChest24(ch))];
                const keys=foundChests.flatMap(ch=>ch.contents.map(d=>d.item?.legendaryKey).filter(Boolean));
                state.legendaryTreasuresDelivered=[...new Set([...(oldDelivered||[]),...keys])];
            }else{
            const free=caravanUsableEmptySlots();
            const pending=[];
            for(const chest of foundChests){
                const slot=free.shift();
                if(slot===undefined){pending.push(chest);waiting++;}
                else{w.slots[slot]={kind:'chest',chest:perishStampChest24(chest)};sent++;}
            }
            if(pending.length)state.pendingCaravanChests=[...chestPendingList(),...pending];
            }
            chestRememberLegendaries(foundChests);
        }
return {sent,waiting};
}
async function battleRewardCommit(a, plans, foundChests = [], deaths44 = [], wagon25=null) {
    const realmBefore44=deaths44.length?structuredClone(state.realm):null;
    if (arenaState() !== a)
        throw Error('A batalha não está mais disponível.');
    const keys = ['xp', 'coins', 'bagSlots', 'restState', 'hp', 'mp'];
    const previous = battleSummaryPlayers(a).map(x => {
        const p = arenaPlayer(x);
        return { p, props: keys.map(k => ({ k, value: p[k], had: Object.prototype.hasOwnProperty.call(p, k) })) };
    });
    const oldPending=state.pendingCaravanChests,oldRoad=state.roadChests;
    const oldLegendFound=state.legendaryTreasuresFound;
    const oldDelivered=state.legendaryTreasuresDelivered;
    const oldLibrary=chestList().slice();
    const w=foundChests.length||wagon25?caravanInit():null;
    const oldSlots=w?w.slots.slice():null;
    let sent=0,waiting=0;
    const incident = a.guardIncident ? market().incidents.find(i => i.id === a.guardIncident) : null, oldStatus = incident?.status;
    try {
        for (const q of plans) {
            q.p.xp = q.xp;
            q.p.coins = q.coins;
            if (q.bagSlots)
                q.p.bagSlots = q.bagSlots;
        }
        if(wagon25)w.slots=wagon25;
        if(foundChests.length)({sent,waiting}=deliverChests47(foundChests,w,oldRoad,oldDelivered));
        if(deaths44.length)window.succession44.commit(a,deaths44);
        restSaveEncounter(a);
        for (const { p } of previous) {
            p.hp = clamp(p.hp, 0, Rules.maxHP(p));
            p.mp = clamp(p.mp, 0, Rules.maxMP(p));
        }
        if (incident)
            incident.status = a.outcomeShown || 'encerrado';
        delete state.arena;
        await Store.flush();
        return {sent,waiting};
    }
    catch (err) {
        if(realmBefore44)state.realm=realmBefore44;
        if(w&&oldSlots)w.slots=oldSlots;
        state.roadChests=oldRoad;
        state.legendaryTreasuresDelivered=oldDelivered;
        state.contentLibraries.chests=oldLibrary;
        state.arena = a;
        if(oldPending===undefined)delete state.pendingCaravanChests;else state.pendingCaravanChests=oldPending;
        if(oldLegendFound===undefined)delete state.legendaryTreasuresFound;else state.legendaryTreasuresFound=oldLegendFound;
        for (const { p, props } of previous)
            for (const { k, value, had } of props) {
                if (had)
                    p[k] = value;
                else
                    delete p[k];
            }
        if (incident)
            incident.status = oldStatus;
        throw Error('Não foi possível salvar. Nenhuma recompensa foi concedida e a batalha permanece aberta.');
    }
}

function battleSummaryOpen(a) {
    if (!a || arenaState() !== a || battleSummaryDialog.open)
        return;
    if (fxBusy(a) || arenaAttackPending || powerRun || conditionRoll || pendingArenaRoll || conditionPending(a) || autoPending(a)) {
        toast('Resolva as ações, condições e reações pendentes antes de encerrar.');
        return;
    }
    const players = battleSummaryPlayers(a), outcome = a.outcomeShown, allies = a.participants.filter(x => team33(x) === 'ally'), enemies = a.participants.filter(x => team33(x) === 'enemy'), down = a.participants.filter(x => !arenaAlive(x)).length;
    let catalog = battleRewardCatalog(), chestCatalog=battleChestCatalog();
    const side = (list, label) => `<section class="bs-side"><h3>${label}</h3>${list.map(x => {
        const d = arenaData(x);
        return `<div class="bs-combatant"><span>${esc(d.name)}</span><small class="${d.hp > 0 ? 'bs-live' : 'bs-down'}">${d.hp > 0 ? 'Sobrevivente' : 'Derrotado'} · ${d.hp}/${d.maxHP} PV</small></div>`;
    }).join('') || '<small>Nenhum participante.</small>'}</section>`;
    rewards25(a,players,side(allies,'Aliados')+side(enemies,'Inimigos'));
}
const table25=[
'0:50 1:30','Carne:80 0:60 1:35','Moedas:70 Adaga:15 Poção:10','2:80 Espada:15','Moedas:80 Arma:20 Armadura:10','Podre:80','Moedas:80 Espada:25 Escudo:20 Armadura:15','7:70 8:60','Moedas:75 Machado:25 Armadura:15','7:70 6:50','9:85','4:80 3:40','0:60 10:40','2:60 Maça:25 Pequeno:30','5:70 Machado:25 Médio:20','4:80 3:60','12:70','0:70 1:50 3:40','Mineral:80 15:35','13:80','Cajado:25 Poção:40 Pergaminho:30','11:70 Médio:40 Baú:15','14:80 5:50 Baú:25','16:100 17:60 Grande:80 Baú:50'];
const kinds25=Object.fromEntries([...materials25.map((v,i)=>[i,v]),...['Moedas','Carne','Podre','Adaga','Espada','Maça','Machado','Cajado','Arma','Armadura','Escudo','Poção','Mineral','Pergaminho','Pequeno','Médio','Grande','Baú'].map(k=>[k,k==='Podre'?'Carne podre':['Pequeno','Médio','Grande'].includes(k)?'Saco · '+k:k==='Moedas'?'Moedas (prata)':k])]);
function rule25(k,p,l){
 const m=materials25[k]!=null;
 return {k,p:+p,min:k==='16'?2:k==='Moedas'?l:1,max:k==='Moedas'?l*5:k==='16'?5:+k<7?3:+k<12?2:1,r:m?alTier[k]:k==='Baú'?(l>=20?4:l>=17?3:2):0,on:true}
}
function rules25(b){
 if(Array.isArray(b.loot25))return b.loot25.filter(r=>r&&Object.hasOwn(kinds25,r.k)&&[r.min,r.max,r.p,r.r].every(Number.isSafeInteger)&&r.min>=1&&r.max>=r.min&&r.max<=(r.k==='Baú'?20:9999)&&r.p>=0&&r.p<=100&&r.r>=0&&r.r<5);
 const i=BEAST_PRESET_DATA.findIndex(t=>t[0]===b.name);
 return table25[i]?.split(' ').map(s=>rule25(...s.split(':'),b.level||1))||[];
}
function lootEditor25(b){
 const box=document.createElement('details');box.className='drop25';$('beastError').before(box);
 const rows=b.loot25=rules25(b);
 function draw(){
 box.innerHTML='<summary>Espólios · '+rows.length+'</summary>'+rows.map((r,i)=>`<div><input type="checkbox" aria-label="Ativo" ${r.on?'checked':''}><select aria-label="Espólio">${Object.entries(kinds25).map(([k,v])=>`<option value="${k}" ${k===r.k?'selected':''}>${v}</option>`).join('')}</select>${[['p','Chance %'],['min','Mín.'],['max','Máx.']].map(([f,v])=>`<label>${v}<input type="number" min="${f==='p'?0:1}" max="${f==='p'?100:r.k==='Baú'?20:9999}" value="${r[f]}" required></label>`).join('')}${materials25[r.k]||r.k==='Baú'?`<select aria-label="Raridade">${RARITIES.map((v,j)=>`<option ${j===r.r?'selected':''}>${v}</option>`).join('')}</select>`:'<span></span>'}<button type="button" aria-label="Remover">×</button></div>`).join('')+'<button type="button">+ Espólio</button>';
 box.querySelectorAll(':scope>div').forEach((d,i)=>{
 const r=rows[i], [on,key,p,min,max,rar]=d.querySelectorAll('input,select');
 key.onchange=()=>{rows[i]=rule25(key.value,r.p,b.level||1);draw()};
 d.oninput=()=>{r.on=on.checked;r.p=+p.value;r.min=+min.value;r.max=+max.value;max.min=r.min;if(rar)r.r=rar.selectedIndex};
 d.querySelector('button').onclick=()=>{rows.splice(i,1);draw()};
 });box.lastChild.onclick=()=>{rows.push(rule25('0',100,1));draw()}
 }draw()
}
function generate25(dead){
 let silver=0;const items=[];
 for(const x of dead)for(const {on,k,min,max,p,r} of rules25(x.beast)){
 if(!on||Math.random()*100>=p)continue;
 const q=min+Math.floor(Math.random()*(max-min+1));
 if(k==='Moedas'){silver+=q;continue}
 if(k==='Baú'){items.push({model:CHEST_PRESETS.filter(t=>t.rarity===RARITIES[r]).at(-1),q});continue}
 let t;
 if(materials25[k])t={...BAG_BASIC_MODELS.find(z=>z.id==='mat25-'+k),rarity:RARITIES[r],id:'mat25-'+k+'-'+r};
 else if(SACK_PRESETS25.some(p=>p.size===k)){items.push({sackSize:k,template:chestSackModel25(SACK_PRESETS25.find(p=>p.size===k)),q});continue}
 else if(['Mineral','Pergaminho'].includes(k))t=chestPick(forgeStandard86().filter(z=>z.forgeRule.service===(k==='Mineral'?'jewel':'magic')&&z.rarity==='Raro'));
 else if(['Arma','Armadura','Escudo'].includes(k))t=chestPick(BAG_BASIC_MODELS.filter(z=>z.category===k+'s'&&z.rarity==='Comum'));
 else t=beastPresetEquipment(k==='Poção'?'Poção vermelha':kinds25[k]);
 if(!t?.id)throw Error('Modelo indisponível · '+kinds25[k]);
 items.push({template:t,q})
 }
 return {items,silver}
}
function wagonPlan25(items){
 if(!items.length)return null;
 if(!travelAllowed(4))throw Error('Carroça bloqueada.');
 const slots=cloneItem(caravanInit().slots),limit=caravanOperationalLimit();
 for(const {template,quantity} of items){
 const t=perishStamp24(libTemplate('equipment',template));
 const count=stackable(t)?1:quantity;
 for(let i=0;i<count;i++){
 const item={...t,id:itemId(),quantity:count===1?quantity:1};
 const merge=slots.slice(0,limit).find(s=>s?.kind==='item'&&canMerge(s.item,item));
 if(merge&&merge.item.quantity+item.quantity<=1000000)merge.item.quantity+=item.quantity;
 else {const j=slots.slice(0,limit).findIndex(s=>!s);if(j<0)throw Error('Carroça sem espaço.');slots[j]={kind:'item',item}}
 }
 }return slots
}
function rewards25(a,players,sides){
 const dlg=battleSummaryDialog,ps=players.map(arenaPlayer),wagon=travelAllowed(4),N=ps.length;
 const dead=a.participants.filter(x=>team33(x)==='enemy'&&x.kind==='beast'&&!x.npcId&&!x.summoned&&!x.fled&&!arenaAlive(x));
 const d=a.pool25??={tot:[0,0,0,0],items:[],shares:{},rolled:false,auto:true};
 const ids=players.map(x=>x.playerId);
 for(const key of Object.keys(d.shares))if(!ids.includes(key))delete d.shares[key];
 const rows=ids.map((id,i)=>d.shares[id]??={use:team33(players[i])==='ally',v:[0,0,0,0]});
 const dest=[...ids,...(wagon?['wagon']:[])];
 const boxDest=wagon?'wagon':'road';
 function append25(entries){
 const pending=[];
 try{
 for(const x of d.items)for(const drop of x.model?.contents||[])if(drop.item?.legendaryKey)chestReservedLegendKeys.add(drop.item.legendaryKey);
 for(const t of entries){
 if(t.model||t.template?.treasureSack){
 const preset=t.model&&String(t.model.id).startsWith('chest-default-');
 if(t.model&&!preset&&d.items.some(x=>x.model?.original25===t.model.id))throw Error('Este baú já está nos espólios.');
 for(let i=0;i<t.q;i++){
 if(t.model){
 const box=preset?chestDefaultCopy(t.model):cloneItem(t.model);
 if(!preset)box.original25=t.model.id;
 box.id=itemId();box.prepared25=true;
 if(preset)box.lootCategory25=t.lootCategory25||'mixed';
 if(preset&&!box.contents?.length&&chestPresetRules(box))chestRandomize(box);
 for(const drop of box.contents||[])if(drop.item?.legendaryKey)chestReservedLegendKeys.add(drop.item.legendaryKey);
 pending.push({model:box,q:1,to:{}})
 }else{
 const x=t.sackSize?chestSackEquipment(chestSack(t.sackSize)):t.origin==='Criado'||t.origin==='Saco de moedas'||i===0?cloneItem(t.template):chestSackEquipment(chestSack(t.template.treasureSack.size));
 x.id=itemId();pending.push({template:x,q:1,to:{}})
 }
 }
 }else pending.push({...t,to:{}})
 }
 d.items.push(...pending)
 }finally{chestReservedLegendKeys.clear()}
 }
 const legacy=d.items.filter(t=>t.model&&!t.model.prepared25);
 if(legacy.length){d.items=d.items.filter(t=>!legacy.includes(t));append25(legacy)}

 for(const t of d.items)for(const id of Object.keys(t.to))if(t.model?id!==boxDest:!dest.includes(id))delete t.to[id];
 const labels=['XP','Ouro','Prata','Bronze'], icons=['','beaceba8a79b8bd64ebc71c3','5a5405fd7fd92c6bf69f9c36','988dba89541f904a9c08271c'];
 const btn=(id,t,cls='')=>`<button type="button" class="${cls}" data-act="${id}">${t}</button>`;
 const num=(v,attr='')=>`<input type="number" min="0" step="1" max="9007199254740991" value="${v}" ${attr}>`;
 const fields=(v,i)=>`<div class="amount25">${v.map((n,j)=>`<label title="${labels[j]}">${j?`<img src="assets/images/${icons[j]}.webp" alt="${labels[j]}">`:'<b>XP</b>'}${num(n,`data-row="${i}" data-col="${j}" aria-label="${labels[j]}"`)}</label>`).join('')}</div>`;
 const title=({victory:'Vitória',defeat:'Derrota',escape:'Fuga'})[a.outcomeShown]||'Fim do combate';
 dlg.innerHTML=`<form class="loot25"><div class="head25"><div><small>${title} · Rodada ${a.round||0}</small><h2>Espólios de batalha</h2></div>${btn('close','×','x25')}</div>
 <details><summary>Resumo da batalha · ${dead.length} criatura(s) derrotada(s)</summary><div class="bs-sides">${sides}</div></details>${window.succession44.panel(a)}
 <div class="columns25"><section><div class="bar25"><h3>Tesouro encontrado</h3>${btn('roll','Gerar espólios','red25')}</div>
 ${fields(d.tot,-1)}<div class="bar25"><h3>Itens <small id="left25"></small></h3>${btn('add','+ Adicionar')}</div>
 <div id="pool25" class="tiles25"></div><h3>Baús</h3><div id="boxes25"></div>
 <div id="choice25"></div></section>
 <section><div class="bar25"><h3>Partilha</h3>${btn('auto','')}</div><div id="teams25"></div></section></div>
 <div class="foot25"><div><strong id="balance25"></strong><div id="error25" role="alert"></div></div>${btn('finish','Confirmar entrega','red25')}</div></form>`;
 const form=dlg.firstElementChild,el=s=>form.querySelector(s),action=k=>el('[data-act="'+k+'"]');
 const pool=el('#pool25'),choice=el('#choice25'),err=el('#error25');
 let selected=null,busy=false,discard=false;
 const remaining=t=>t.q-(t.to.road||0)-dest.reduce((n,id)=>n+(t.to[id]||0),0);
 const assigned=id=>d.items.filter(t=>t.template&&t.to[id]).map(t=>({template:t.template,quantity:t.to[id]}));
 const trial=i=>battleRewardPlan(ps[i],rows[i].v[0],rows[i].v.slice(1),assigned(ids[i]));
 for(const [i,id] of dest.entries()){
  try{if(i===N)wagonPlan25(assigned(id));else battleRewardPlan(ps[i],0,[0,0,0],assigned(id))}
  catch{for(const t of d.items)delete t.to[id]}
 }
 const boxCount=()=>d.items.filter(t=>t.model&&t.to.wagon).length;
 const cargo=()=>{
 const plan=wagonPlan25(assigned('wagon'));
 if(boxCount()>(plan||caravanInit().slots).slice(0,caravanOperationalLimit()).filter(s=>!s).length)throw Error('Carroça sem espaço para os baús.');
 return plan
 };
 function change(){discard=false;action('finish').textContent='Confirmar entrega';err.textContent='';}
 function split(){
 const active=rows.filter(r=>r.use),n=active.length;
 if(d.auto){
 const money=coinTotal(d.tot.slice(1));
 rows.forEach(r=>{const j=active.indexOf(r);r.v=j<0?[0,0,0,0]:[Math.floor(d.tot[0]/n)+Number(j<d.tot[0]%n),...coinSplit(money/BigInt(n)+BigInt(j<Number(money%BigInt(n))))]})
 }
 const xp=BigInt(d.tot[0])-rows.reduce((s,r)=>s+BigInt(r.v[0]),0n),cash=coinTotal(d.tot.slice(1))-rows.reduce((s,r)=>s+coinTotal(r.v.slice(1)),0n);
 el('#balance25').textContent=xp<0||cash<0?'Partilha acima do total':xp||cash?'Restam '+xp+' XP · '+moneyText(coinSplit(cash)):'XP e moedas distribuídos';
 return !xp&&!cash
 }
 function tile(t,i,person){
 const o=t.template||t.model,n=person===undefined?remaining(t):t.to[dest[person]],name=o.name;
 return `<button type="button" data-tile="${i}" ${person===undefined?'draggable="true"' :'data-back="'+person+'"'} style="--rim:${RAR_COLORS[RARITIES.indexOf(o.rarity)]||'#bf9358'}" title="${esc(name+' · '+o.rarity+(person===undefined?'':' · Devolver'))}"><img draggable="false" alt="" src="${esc(t.model?chestArt(o):itemArt(o))}"><b>×${n}</b><span>${esc(name)}</span></button>`
 }
 function draw(){
 change();split();
 action('auto').textContent=d.auto?'Divisão igual ✓':'Divisão manual';
 action('roll').disabled=d.rolled||!dead.length;
 if(d.rolled)action('roll').textContent='Sorteio concluído';
 form.querySelectorAll('[data-row="-1"]').forEach((f,i)=>f.value=d.tot[i]);
 const tiles=d.items.map((t,i)=>t.template&&remaining(t)?tile(t,i):'').join('');
 pool.innerHTML=tiles||'<small>'+(d.items.length?'Nenhum item pendente':'Adicione itens ou gere os espólios.')+'</small>';
 el('#left25').textContent=d.items.reduce((s,t)=>s+(remaining(t)),0);
 const boxes=Object.entries(CHEST_GROUPS25).map(([key,name])=>'<section class="chest-group25"><div class="bar25"><h4>'+name+'</h4>'+btn('chest-'+key,'+ Baú')+'</div><div class="tiles25">'+d.items.map((t,i)=>t.model&&remaining(t)&&(t.model.lootCategory25||'mixed')===key?tile(t,i):'').join('')+'</div></section>').join('');
 const road=d.items.map((t,i)=>t.to.road?btn('undo'+i,esc(t.model.name)+' · Devolver'):'').join('');
 el('#boxes25').innerHTML='<div class="chest-groups25">'+boxes+'</div>'+(road?'<h3>Abrir após a batalha</h3>'+road:'');
 for(const key of Object.keys(CHEST_GROUPS25))action('chest-'+key).onclick=()=>catalog25(t=>{append25([{...t,lootCategory25:key}]);draw()},{chests:key});
 d.items.forEach((t,i)=>{if(t.to.road)action('undo'+i).onclick=()=>{delete t.to.road;draw()}});
 el('#teams25').innerHTML=dest.map((id,i)=>{
 const p=ps[i],r=rows[i],slots=p?null:(cargo()||caravanInit().slots);
 const cap=p?Rules.capacity(p):caravanOperationalLimit(),used=p?bagCount({...p,bagSlots:battleRewardPlan(p,0,[0,0,0],assigned(ids[i])).bagSlots||p.bagSlots}):slots.slice(0,cap).filter(Boolean).length+boxCount();
 return `<article data-target="${i}"><div class="bar25">${p?`<img class="face25" alt="" src="${esc(arenaData(players[i]).image||racePortrait(p.race,p.sex))}"><strong>${esc(p.name)}</strong>`:'<strong>Carroça</strong>'}<small>${used} / ${cap}</small>${p&&d.auto?`<input type="checkbox" aria-label="Incluir na divisão" data-use="${i}" ${r.use?'checked':''}>`:''}</div>${p?fields(r.v,i):''}<div class="tiles25 mini25">${d.items.map((t,j)=>t.to[id]?tile(t,j,i):'').join('')}</div></article>`
 }).join('')||'<small>Sem destinatários.</small>';
 form.querySelectorAll('article [data-row]').forEach(f=>f.readOnly=d.auto);
 choice.innerHTML='';selected=null;
 }
 function safe(fn){try{fn()}catch(e){err.textContent=e.message}}
 function give(t,id,q){
 if(t?.model&&id!==boxDest)throw Error('O baú precisa de uma carroça.');
 if(!t||!Number.isInteger(q)||q<1||q>remaining(t))throw Error('Quantidade indisponível.');
 const old=t.to[id]||0;t.to[id]=old+q;
 try{if(id==='wagon')cargo();else if(id!=='road')trial(ids.indexOf(id))}catch(e){t.to[id]=old;throw e}
 draw()
 }
 function pick(t,edit=true){
 if(t.model||t.template?.treasureSack){
 const box=!!t.model,o=t.model||t.template,targets=box?[boxDest]:dest;
 choice.innerHTML='<h3>'+esc(o.name)+'</h3><div class="bar25">'+btn('inspect','Editar')+targets.map((id,i)=>btn('send'+i,esc(id==='road'?'Abrir após a batalha':id==='wagon'?'Carroça':ps[ids.indexOf(id)].name))).join('')+btn('leave','Abandonar')+'</div>';
 action('leave').onclick=()=>{d.items.splice(d.items.indexOf(t),1);draw()};
 targets.forEach((id,i)=>action('send'+i).onclick=()=>safe(()=>give(t,id,1)));
 action('inspect').onclick=()=>{
 const done=value=>{if(box)t.model=value;else t.template=chestSackEquipment(value);draw();pick(t,false)};
 if(box){chestDialog.take25=done;chestOpenEditor(o)}
 else{ sackDialog.take25=done;sackEditorOpen({...o.treasureSack,name:o.name}) }
 };
 choice.scrollIntoView({block:'nearest'});if(edit)action('inspect').click();return
 }

 selected=t;const left=remaining(t);
 choice.innerHTML=`<h3>${esc((t.template||t.model).name)}</h3><div class="bar25">Quantidade ${num(left,'id="qty25"')}${btn('edit','Atualizar')}${btn('remove','Remover')}</div>`+(t.model?'':'<h3>Entregar a</h3>'+dest.map((id,i)=>btn('give'+i,esc(ps[i]?.name||'Carroça'))).join(''));
 const qty=()=>Number(el('#qty25').value);
 action('edit').onclick=()=>safe(()=>{if(!Number.isInteger(qty())||qty()<1||qty()>(t.model?20:1000000))throw Error('Quantidade inválida.');if(t.model&&!String(t.model.id).startsWith('chest-default-')&&qty()>1)throw Error('Baú personalizado único.');t.q+=qty()-left;draw()});
 action('remove').onclick=()=>{t.q-=left;d.items=d.items.filter(o=>o.q);draw()};
 if(!t.model)dest.forEach((id,i)=>action('give'+i).onclick=()=>safe(()=>give(t,id,qty())))
 }
 form.onclick=e=>{
 const b=e.target.closest('[data-tile]');if(b){
 const t=d.items[b.dataset.tile];if(b.hasAttribute('data-back')){delete t.to[dest[b.dataset.back]];draw()}else pick(t)
 }};
 form.ondragstart=e=>{const b=e.target.closest('[draggable=true]');if(b){e.dataTransfer.setData('text/plain',b.dataset.tile);form.classList.add('moving25')}};
 form.ondragend=()=>form.classList.remove('moving25');
 form.ondragover=e=>{if(e.target.closest('article'))e.preventDefault()};
 form.ondrop=e=>{e.preventDefault();form.classList.remove('moving25');const b=e.target.closest('article');if(b)safe(()=>{const t=d.items[e.dataTransfer.getData('text/plain')];if(t)give(t,dest[b.dataset.target],remaining(t))})};
 form.oninput=e=>safe(()=>{
 change();const f=e.target;
 if(f.dataset.use!==undefined){rows[f.dataset.use].use=f.checked;draw();return}
 if(!f.hasAttribute('data-row'))return;
 if(!f.validity.valid||!Number.isSafeInteger(+f.value)){err.textContent='Valor inválido.';return}
 const i=+f.dataset.row;(i<0?d.tot:rows[i].v)[f.dataset.col]=+f.value;
 split();if(d.auto)form.querySelectorAll('article [data-row]').forEach(z=>z.value=rows[z.dataset.row].v[z.dataset.col])
 });
 action('auto').onclick=()=>{d.auto=!d.auto;draw()};
 action('close').onclick=()=>dlg.close();
 action('roll').onclick=()=>safe(()=>{
 if(d.rolled)return;
 const {items,silver}=generate25(dead);const coins=coinSplit(coinTotal(d.tot.slice(1))+BigInt(silver)*100n);
 append25(items);d.tot.splice(1,3,...coins);d.rolled=true;draw();Store.save();
 if(!items.length&&!silver)err.textContent='Nenhum espólio encontrado.'
 });
 action('add').onclick=()=>catalog25(t=>{append25([t]);draw()});
 form.onsubmit=e=>e.preventDefault();
 dlg.oncancel=e=>{if(busy)e.preventDefault()};
 action('finish').onclick=async()=>{
 if(busy)return;
 try{
 if(!form.reportValidity())return;
 if(!split())throw Error('Ajuste a partilha de XP e moedas.');
 if(!discard&&d.items.some(t=>remaining(t))){discard=true;action('finish').textContent='Deixar sobras e encerrar';throw Error('Itens sem destino serão perdidos.')}
 const plans=ps.map((p,i)=>trial(i)),slots=cargo();
 busy=true;form.inert=true;
 const decisions=await window.succession44.approve(a,form);if(!decisions)return;
 const chests=battlePreparedChests(d.items.filter(t=>t.model&&t.to[boxDest]).map(t=>({model:t.model,quantity:t.q})));
 const result=await battleRewardCommit(a,plans,chests,decisions,slots);
 dlg.close();arenaDialog.close();
 if(!travelAllowed(4)&&roadChest())roadResume();else toast(result.waiting?result.waiting+' baú(s) aguardando na fila da carroça.':'Batalha encerrada.');
 }catch(e){err.textContent=e.message}finally{busy=false;form.inert=false}
 };
 draw();dlg.showModal()
}

function catalog25(add,opts={}){
 const dlg=restDialogMake('catalog25');dlg.className='loot25';
 const inBag=!!opts.bag,onlyChests=!!opts.chests;
 const heading=inBag?'Adicionar à mochila':onlyChests?'Baús · '+CHEST_GROUPS25[opts.chests]:'Adicionar recompensa';
 dlg.innerHTML='<div class="head25"><h2>'+heading+'</h2><button class="x25" aria-label="Fechar">×</button></div><div class="bar25"><button id="back25" hidden>‹ Categorias</button><input type="search" placeholder="Pesquisar em todas as categorias" aria-label="Pesquisar"></div><div id="groups25"></div><div class="tiles25"></div><div class="bar25" id="buy25" hidden><strong>Selecione um item</strong><select aria-label="Raridade" hidden>'+RARITIES.map(k=>'<option>'+k+'</option>').join('')+'</select><label>Qtd. <input type="number" min="1" value="1" required aria-label="Quantidade"></label><button class="red25" disabled>Adicionar</button></div>';
 const [close,back,ok]=dlg.querySelectorAll('button'),[search,q]=dlg.querySelectorAll('input'),rar=dlg.querySelector('select'),grid=dlg.querySelector('.tiles25'),label=dlg.querySelector('strong'),groups=dlg.querySelector('#groups25'),footer=dlg.querySelector('#buy25');
 const names=['Armas','Armaduras','Acessórios','Consumíveis','Materiais','Itens de forja','Utilidades',inBag?'Sacos de moedas':'Tesouros','Criados'];
 const list=[...SACK_PRESETS25.map(preset=>({key:preset.id,sackSize:preset.size,template:chestSackModel25(preset),origin:'Padrão'})),...battleChestCatalog(),...battleRewardCatalog(),...forgeStandard86().map(template=>({template})),...forgeModels().map(template=>({template,origin:'Criado'}))];
 if(onlyChests){for(let i=list.length-1;i>=0;i--)if(!list[i].model||(opts.chests!=='mixed'&&list[i].origin==='Criado'))list.splice(i,1)}
 if(inBag){for(let i=list.length-1;i>=0;i--)if(list[i].model||isRetiredArmorModelV0931(list[i].template)||isRetiredShieldV0932(list[i].template)||isDecorativeQuiverV0935(list[i].template))list.splice(i,1)}
 // The custom list stays separate even when its name matches a default.
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 for(const e of list){
 const o=e.template||e.model;
 e.group=['Criado','Saco de moedas'].includes(e.origin)?8:e.model||o.treasureSack?7:o.forgeRule?5:o.category==='Escudos'?1:names.indexOf(o.category);
 if(onlyChests)e.group=7;
 if(e.group<0)e.group=6;
 e.query=norm(o.name+' '+o.category+' '+names[e.group]);
 }
 let chosen,group=onlyChests?7:-1,filterTimer=0;
 const controls=document.createElement('div');controls.className='bar25 filters25';controls.hidden=true;
 controls.innerHTML='<select aria-label="Tipo"><option value="">Todos os tipos</option></select><select aria-label="Ordenar"><option value="default">Padrão</option><option value="name">Nome A–Z</option><option value="rarity">Raridade ↑</option><option value="rarity-desc">Raridade ↓</option></select>';
 grid.before(controls);
 const [sub,sort]=controls.querySelectorAll('select');
 function subtype(e){const x=e.template||e.model;return e.model?'Baús':x.treasureSack?'Sacos de moedas':x.forgeRule?forgeTypes84[x.forgeRule.service]||'Forja':x.category==='Armas'?(WEAPON_TYPE_LABELS[weaponTypeOf(x)]||weaponTypeOf(x)):x.category==='Utilidades'||x.category==='Materiais'?x.category:bagLibItemType(x)}
 function resetTypes(){const types=[...new Set(list.filter(e=>group===-1||group===e.group).map(subtype))].sort((a,b)=>a.localeCompare(b,'pt-BR'));sub.replaceChildren(new Option('Todos os tipos',''),...types.map(t=>new Option(t,t)))}
 sub.onchange=sort.onchange=()=>draw();
 resetTypes();
 if(inBag){
 const newBtn=document.createElement('button');newBtn.type='button';newBtn.textContent='+ Novo';dlg.querySelector('.bar25').append(newBtn);
 newBtn.onclick=()=>{dlg.close();bagLibSlot=opts.slot;selectedSlot=opts.slot;bagLibFormMode='model';bagLibWeaponType='';itemDialog.innerHTML='<h2>Novo modelo</h2><div class="category-picker">'+CATEGORIES.map(k=>'<button type="button" data-category="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div><button type="button" data-item-close>Cancelar</button>';if(!itemDialog.open)itemDialog.showModal()};
 const edit=document.createElement('button');edit.type='button';edit.textContent='Editar cópia';edit.disabled=true;edit.id='bagCopy25';footer.insertBefore(edit,ok);
 edit.onclick=()=>{if(!chosen||chosen.template.treasureSack||forgeRule(chosen.template))return;dlg.close();bagLibSlot=opts.slot;bagLibCategory=chosen.template.category;bagLibChosen=cloneItem(chosen.template);bagLibStartForm('copy')};
 }

 function pic(e){return e.model?chestArt(e.model):itemArt(e.template)}
 function draw(){
 const query=norm(search.value.trim()),home=group===-1&&!query;
 clearTimeout(filterTimer);groups.hidden=!home||onlyChests;grid.hidden=footer.hidden=controls.hidden=home;back.hidden=home||onlyChests;
 search.placeholder=group<0?'Pesquisar em todas as categorias':'Pesquisar em '+names[group];
 const title=onlyChests?heading:names[group]||heading,h=dlg.querySelector('h2');if(h.textContent!==title)h.textContent=title;
 grid.replaceChildren();if(inBag)dlg.querySelector('#bagCopy25').disabled=true;ok.disabled=rar.hidden=true;label.textContent='Selecione um item';chosen=null;q.value=1;
 if(home)return;
 const frag=document.createDocumentFragment();
 const filtered=list.filter(e=>(group===-1||group===e.group)&&e.query.includes(query)&&(!sub.value||subtype(e)===sub.value));
 if(sort.value==='name')filtered.sort((a,b)=>(a.template||a.model).name.localeCompare((b.template||b.model).name,'pt-BR'));
 else if(sort.value!=='default')filtered.sort((a,b)=>(RARITIES.indexOf((a.template||a.model).rarity)-RARITIES.indexOf((b.template||b.model).rarity))*(sort.value==='rarity'?1:-1));
 for(const e of filtered){
 const o=e.model||e.template,b=document.createElement('button');
 b.style.setProperty('--rim',RAR_COLORS[RARITIES.indexOf(o.rarity)]||'#c19764');
 b.innerHTML='<img loading="lazy" decoding="async" alt="" src="'+esc(pic(e))+'"><span>'+esc(o.name)+'</span>';
 b.title=(o.rarity||'')+' · '+names[e.group];
 b.onclick=()=>{chosen=e;ok.disabled=false;if(inBag)dlg.querySelector('#bagCopy25').disabled=!!o.treasureSack||!!forgeRule(o);rar.hidden=e.group!==4;rar.value=o.rarity;q.max=e.model?(e.origin==='Criado'?1:20):o.treasureSack?100:1000000;q.value=1;label.textContent=o.name+(e.sackSize?' · moedas aleatórias (até '+CHEST_SACK_MAX_GOLD[e.sackSize]+' ouros)':'');grid.querySelector('.chosen25')?.classList.remove('chosen25');b.classList.add('chosen25')};
 frag.append(b)
 }
 grid.append(frag);if(!grid.childElementCount)grid.innerHTML='<small>'+(group===8&&!query?'Nenhuma recompensa cadastrada.':'Nenhum resultado.')+'</small>';
 }
 if(!onlyChests)names.forEach((name,i)=>{
 const e=list.find(x=>x.group===i&&(![0,1,2,3].includes(i)||/^(Espada|Armadura|Anel|Poção)/.test(x.template.name)));
 const src=i===8?itemArt(BAG_BASIC_MODELS.find(o=>/pergaminho/i.test(o.name))||BAG_BASIC_MODELS[0]):i===7?(inBag?CHEST_SIZE_ART.Médio:chestArt(CHEST_PRESETS[5])):pic(e||list.find(x=>x.group===i)||list[0]);
 const b=document.createElement('button');
 b.innerHTML='<img alt="" src="'+esc(src)+'"><span>'+name+'</span>';if(i===1)b.title='Armaduras e escudos';
 b.onclick=()=>{group=i;search.value='';resetTypes();draw()};groups.append(b)
 });
 close.onclick=()=>dlg.close();back.onclick=()=>{group=-1;search.value='';resetTypes();draw()};
 search.oninput=()=>{clearTimeout(filterTimer);filterTimer=setTimeout(()=>{if(dlg.open)draw()},100)};ok.onclick=()=>{
 if(!chosen||!q.reportValidity())return;
 const t=cloneItem(chosen);
 if(!rar.hidden){t.template.rarity=rar.value;t.template.id+='-'+rar.selectedIndex}
 try{add({...t,q:+q.value});dlg.close()}catch(e){label.textContent=e.message}
};draw();dlg.showModal()
}

