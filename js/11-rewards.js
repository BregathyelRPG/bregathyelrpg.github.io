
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
       if(standard && !(box.contents?.length))chestRandomize(box);
       if(isPreset)box.id=itemId();
       else box.battleSourceChestId=model.id; // Consumir a instância cadastrada no Bestiário.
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
async function battleRewardCommit(a, plans, foundChests = [], deaths44 = []) {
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
    const w=foundChests.length?caravanInit():null;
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
    const fieldHTML = (name, attr, max, j = -1) => `<label class="bs-count-card"><span class="bs-count-title">${j < 0 ? '<span class="bs-xp-icon">XP</span>' : `<img src="${['assets/images/beaceba8a79b8bd64ebc71c3.webp','assets/images/5a5405fd7fd92c6bf69f9c36.webp','assets/images/988dba89541f904a9c08271c.webp'][j]}" alt="">`}${name}</span><span class="bs-stepper"><button type="button" data-bs-step="-1" aria-label="Diminuir ${name}">−</button><input type="number" inputmode="numeric" min="0" max="${max}" step="1" value="0" required ${attr}><button type="button" data-bs-step="1" aria-label="Aumentar ${name}">+</button></span></label>`;
    battleSummaryDialog.innerHTML = `<form><h2>⚔ Resumo da batalha</h2><p style="text-align:center">${outcome === 'victory' ? 'Vitória dos aliados' : outcome === 'defeat' ? 'Derrota dos aliados' : outcome==='escape'?'Encerramento por fuga':'Encerramento manual'}</p><div class="bs-stat"><div><b>${a.initiativePhase && !a.current ? 0 : a.round}</b><small>Rodadas</small></div><div><b>${enemies.filter(x => !arenaAlive(x)).length}</b><small>Inimigos derrotados</small></div><div><b>${a.participants.length - down}</b><small>Sobreviventes</small></div></div><div class="bs-sides">${side(allies, 'Aliados')}${side(enemies, 'Inimigos')}</div>${window.succession44.panel(a)}<h3>Distribuição de recompensas</h3>${players.map((x, i) => {
        const p = arenaPlayer(x);
        return `<section class="bs-reward" data-reward-index="${i}"><h4>${esc(p.name)}</h4><small>${team33(x) === 'ally' ? 'Aliado' : 'Inimigo'} · XP atual: ${esc(p.xp)} · ${x.fled ? 'Fugiu' : arenaAlive(x) ? 'Sobrevivente' : 'Derrotado'}</small><small>Saldo atual: ${esc(moneyText(coinsOf(p)))}</small><div class="bs-reward-grid">${fieldHTML('XP', 'data-reward-xp', Number.MAX_SAFE_INTEGER - Math.max(0, Number(p.xp) || 0))}${moneyNames.map((n, j) => fieldHTML(n, `data-reward-coin="${j}"`, Number.MAX_SAFE_INTEGER, j)).join('')}</div><div class="bs-reward-items"><small>Equipamentos padrão, criados e sacos personalizados</small><div data-item-rows></div><button type="button" class="bs-add-item" data-bs-add>+ Adicionar item</button></div></section>`;
    }).join('') || '<p>Nenhum personagem de jogador participou.</p>'}<section class="bs-reward bs-caravan-rewards"><h4>📦 Baús de batalha</h4><small>${travelAllowed(4)?'Baús recebidos vão diretamente para espaços livres e operacionais da carroça. Somente os excedentes ficam em “Para a carroça”, onde o mestre decide entregar ou excluir.':'Sem carroça, escolha o que levar nas mochilas. O restante será perdido.'}</small><div data-chest-rows></div><button type="button" class="bs-add-item" data-bs-add-chest>+ Adicionar baú</button></section><div class="bs-total">XP total a conceder: <b id="bsTotal">0</b><span>Moedas: <b id="bsMoneyTotal">0 ouro · 0 prata · 0 bronze</b></span><span>Itens/sacos: <b id="bsItemTotal">0</b></span><span>Baús: <b id="bsChestTotal">0</b></span></div><p>XP e moedas vão para as fichas, equipamentos e sacos para as mochilas. Os baús vão para a carroça ou aguardam espaço. Baús personalizados entregues saem do Bestiário. A confirmação encerra o registro do encontro.</p><p class="bs-error" role="alert"></p><div class="bs-actions"><button type="button" data-bs-back>Voltar à batalha</button><button type="submit" class="bs-confirm-green">✓ Confirmar e encerrar</button></div></form>`;
    const form = battleSummaryDialog.querySelector('form'), cards = [...form.querySelectorAll('[data-reward-index]')], error = form.querySelector('.bs-error'), submit = form.querySelector('[type=submit]');
    const format = n => n.toLocaleString('pt-BR'), amount = f => f && f.validity.valid && f.value !== '' && Number.isSafeInteger(Number(f.value)) ? BigInt(Number(f.value)) : 0n;
    const update = () => {
        let xp = 0n, coins = [0n, 0n, 0n], items = 0n, chests = 0n;
        for (const card of cards) {
            xp += amount(card.querySelector('[data-reward-xp]'));
            card.querySelectorAll('[data-reward-coin]').forEach((f, i) => coins[i] += amount(f));
            for (const r of card.querySelectorAll('.bs-item-row'))
                if (r.querySelector('select').value !== '')
                    items += amount(r.querySelector('input'));
        }
        for(const r of form.querySelectorAll('.bs-chest-row'))if(r.querySelector('select').value)chests+=amount(r.querySelector('input'));
        form.querySelector('#bsChestTotal').textContent=format(chests);
        form.querySelector('#bsTotal').textContent = format(xp);
        form.querySelector('#bsMoneyTotal').textContent = coins.map((v, i) => format(v) + ' ' + moneyNames[i].toLowerCase()).join(' · ');
        form.querySelector('#bsItemTotal').textContent = format(items);
    };
    form.addEventListener('input', () => {
        error.textContent = '';
        update();
    });
    form.addEventListener('change', update);
    function refreshRewardLibrary(createdIds = [], targetRow = null) {
        catalog = battleRewardCatalog();
        for (const row of form.querySelectorAll('.bs-item-row')) {
            const select = row.querySelector('select');
            const selected = select.value;
            select.innerHTML = `<option value="">Selecione…</option>${catalog.map(x=>`<option value="${esc(x.key)}">${esc(x.template.name)} · ${esc(x.origin)} · ${esc(x.template.category)}</option>`).join('')}`;
            const created = row === targetRow && createdIds[0] ? 'custom:'+createdIds[0] : null;
            if(catalog.some(x=>x.key===(created||selected)))select.value=created||selected;
        }
        update();
    }
    let rewardLibraryBefore = null, rewardLibraryRow = null;
    libDialog.addEventListener('close', () => {
        if (!rewardLibraryBefore || !battleSummaryDialog.open) return;
        const created = libList('equipment').filter(x => !rewardLibraryBefore.has(x.id)).map(x=>x.id);
        rewardLibraryBefore = null;
        refreshRewardLibrary(created, rewardLibraryRow);
        rewardLibraryRow = null;
    }, { signal: (() => {const controller = new AbortController(); battleSummaryDialog.addEventListener('close',()=>controller.abort(),{once:true}); return controller.signal;})() });
    form.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b)
            return;
        if (b.hasAttribute('data-bs-step')) {
            const input = b.closest('.bs-stepper').querySelector('input');
            const value = Number(input.value) || 0, delta = Number(b.dataset.bsStep);
            input.value = String(Math.max(0,Math.min(Number(input.max),value + delta)));
            input.dispatchEvent(new Event('input',{bubbles:true}));
        }
        else if (b.hasAttribute('data-bs-new')) {
            rewardLibraryBefore = new Set(libList('equipment').map(x=>x.id));
            rewardLibraryRow = b.closest('.bs-item-row');
            libraryOpen('equipment');
            // A biblioteca permite criar um modelo e retornar à recompensa.
        }
        else if (b.hasAttribute('data-bs-add')) {
            const host = b.closest('.bs-reward').querySelector('[data-item-rows]'), row = document.createElement('div');
            row.className = 'bs-item-row';
            row.innerHTML = `<label>Equipamento ou saco<select required><option value="">Selecione…</option>${catalog.map(x => `<option value="${esc(x.key)}">${esc(x.template.name)} · ${esc(x.origin)}</option>`).join('')}</select></label><label>Qtd.<input type="number" inputmode="numeric" min="1" max="1000000" step="1" value="1" required></label><button type="button" data-bs-remove aria-label="Remover item">✕</button><button type="button" data-bs-new>+ Criar item na biblioteca</button>`;
            host.append(row);
            row.querySelector('select').focus();
            update();
        }
        else if (b.hasAttribute('data-bs-add-chest')) {
            const host=form.querySelector('[data-chest-rows]'),row=document.createElement('div');
            row.className='bs-item-row bs-chest-row';
            row.innerHTML=`<label>Baú<select required><option value="">Selecione…</option>${chestCatalog.map(x=>`<option value="${esc(x.key)}">${esc(x.model.name)} · ${esc(x.origin)} · ${x.model.capacity} espaço(s)</option>`).join('')}</select></label><label>Qtd.<input type="number" min="1" max="20" step="1" value="1" required></label><button type="button" data-bs-remove aria-label="Remover baú">✕</button>`;
            host.append(row);row.querySelector('select').focus();update();
        }
        else if (b.hasAttribute('data-bs-remove')) {
            b.closest('.bs-item-row').remove();
            error.textContent = '';
            update();
        }
    });
    form.querySelector('[data-bs-back]').onclick = () => battleSummaryDialog.close();
    form.onsubmit = async e => {
        e.preventDefault();
        if (arenaState() !== a || submit.disabled)
            return;
        error.textContent = '';
        if (!form.reportValidity())
            return;
        try {
            const plans = cards.map((card, i) => {
                const p = arenaPlayer(players[i]);
                if (!p)
                    throw Error('Personagem indisponível.');
                const items = [...card.querySelectorAll('.bs-item-row')].map(r => ({ template: catalog.find(x=>x.key===r.querySelector('select').value)?.template, quantity: Number(r.querySelector('input').value) }));
                return battleRewardPlan(p, Number(card.querySelector('[data-reward-xp]').value), [...card.querySelectorAll('[data-reward-coin]')].map(f => Number(f.value)), items);
            });
            const selectedChests=[...form.querySelectorAll('.bs-chest-row')].map(r=>({model:chestCatalog.find(x=>x.key===r.querySelector('select').value)?.model,quantity:Number(r.querySelector('input').value)}));
            // Primeiro validamos a capacidade da mochila de todos os jogadores.
            submit.disabled = true;
            const decisions=await window.succession44.approve(a,form);
            if(!decisions){submit.disabled=false;return}
            const chests=battlePreparedChests(selectedChests);
            var chestDeliveryResult=await battleRewardCommit(a, plans, chests,decisions);
        }
        catch (err) {
            error.textContent = err.message || 'Não foi possível distribuir as recompensas.';
            submit.disabled = false;
            return;
        }
        battleSummaryDialog.close();
        arenaDialog.close();
        const delivered=chestDeliveryResult?.sent||0,waiting=chestDeliveryResult?.waiting||0;
        if(!travelAllowed(4)){if(roadChest())roadResume();else toast('Batalha encerrada.');return;}
        toast(`Batalha encerrada. ${delivered} baú(s) enviados à carroça${waiting?`; ${waiting} aguardando decisão do mestre em “Para a carroça”`:''}.`);
    };
    battleSummaryDialog.showModal();
}
/* v0.9.0 — diário e missões, dados locais da campanha */


