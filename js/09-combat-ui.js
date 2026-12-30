

// ==============================================================================
// CARTAS DE COMBATE E EFEITOS VISUAIS
// ==============================================================================
const TCG_FLEE_ICON='data:image/png;base64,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';
const TCG_LOGO = localArt(document.querySelector('header img').dataset.local || document.querySelector('header img').src || 'assets/images/bregathyel_logo_v1.png');
// Arena de cartas: interface independente do motor de combate.
let tcgFace = 'front', tcgSelected = null, tcgPages = {};
function tcgReset(x) {
    if (tcgSelected !== x?.id) {
        tcgSelected = x?.id || null;
        tcgFace = 'front';
        tcgPages = {};
    }
}

function arenaCADetail(x, d) {
    const p = x.kind === 'player' ? arenaPlayer(x) : null;
    const base = arenaDataBase(x).ca;
    const lines = [`Classe de Armadura: ${d.ca}`];
    if (p) {
        const rows = heroStatsBreakdownCA(p);
        lines.push(...rows);
    } else lines.push(`CA base do Bestiário: ${base}`);
    for (const buff of powerBuffs(x).filter(b => b.kind === 'CA'))
        lines.push(`${buff.name || buff.source || 'Magia/habilidade ativa'}: ${sign(number(buff.amount))}`);
    const delta = p ? powerModDelta(x, arenaCAAttribute(p)) : 0;
    if (p && delta) lines.push(`Alteração de atributo em combate: ${sign(delta)}`);
    if (conditionHas(x, 'Paralisado')) lines.push('Paralisado: CA definida como 0');
    else if (conditionHas(x, 'Atordoado')) lines.push('Atordoado: −5 CA');
    lines.push(`CA efetiva na batalha: ${d.ca}`);
    return lines.join('\n');
}
function arenaCAAttribute(p) {
    const armor = equipment(p)[4];
    const idx = armor && armor.armorType !== 'Vestimenta' ?
        (compatible(p, armor) ? ({ Leve: 1, 'Média': 2, Pesada: 0 })[armor.armorType] : undefined) :
        ({ Mago: 3, Feiticeiro: 3, Bruxo: 3, Monge: 4, Druida: 4, 'Clérigo': 4, 'Bárbaro': 2, Bardo: 5 })[p.class];
    return idx === undefined ? 'Nenhum' : names[idx];
}
function heroStatsBreakdownCA(p) {
    const a = effectiveAttrs(p), armor = equipment(p)[4], attr = arenaCAAttribute(p);
    let base = 10 + (attr === 'Nenhum' ? 0 : Rules.mod(a[names.indexOf(attr)]));
    if (armor && armor.armorType !== 'Vestimenta' && !compatible(p, armor)) base = 10;
    const armorBonus = activeEquipment(p).reduce((n, i) => n + physicalDefense21(p,i),0);
    return [`Base de classe/armadura: ${base}`,`Armadura e escudo: ${sign(armorBonus)}`,`Bônus de CA por nível: ${sign(playerLevelCABonus(p))}`,`Outros bônus de equipamentos: ${sign(equipmentBonus(p,'CA'))}`];
}
function tcgCard(x, a) {
    const d = arenaData(x);
    return `<article class="tcg-mini ${x.side} ${x.home33?'mind33':''} ${x.id === a.current ? 'selected' : ''} ${x.id === (a.sequenceCurrent ?? a.current) ? 'turn-owner' : ''} ${d.hp <= 0 ? 'down' : ''}" data-combatant="${esc(x.id)}" data-fx-poison="${conditionHas(x, 'Envenenado') ? '1' : '0'}" data-fx-fire="${conditionHas(x, 'Queimando') ? '1' : '0'}" tabindex="0" role="button" aria-label="Selecionar ${esc(d.name)}"><div class="tcg-mini-art"><img src="${d.image}" alt="">${x.side==='enemy'?'':`<span class="tcg-level">${d.level}</span>`}${x.id === (a.sequenceCurrent ?? a.current) ? '<span class="tcg-turn-mark" aria-label="Dono do turno"><svg viewBox="0 0 20 24" width="14" height="17" aria-hidden="true"><path d="M3 2h14M3 22h14M5 3v3c0 3 3 5 5 6-2 1-5 3-5 6v3M15 3v3c0 3-3 5-5 6 2 1 5 3 5 6v3" stroke="#f5cc76" stroke-width="2" fill="none"/><path d="M6 5h8l-4 5zM6 19l4-5 4 5z" fill="#e3ab4d"/></svg></span>' : ''}</div><strong class="tcg-mini-name">${esc(d.name)}</strong>${arenaCompactBar(x, d, 'hp')}${arenaCompactBar(x, d, 'mp')}<div class="tcg-mini-conditions">${arenaConditionStrip(x)}<button class="tcg-mini-cond" data-arena="conditions" data-id="${esc(x.id)}" aria-label="Condições de ${esc(d.name)}">+</button></div></article>`;
}

function tcgIcon({ image, markup, label, inscribed='', action, index = '', reason = '', active = false, count = '', cd = 0, cdMax = 0, cdUnit = 'Turnos próprios', detail = '', status = '', automatic = false }) {
    // O contador inclui o turno em que a ação foi usada.
    const span=Math.max(1,number(cdMax)+1);
    const ready=cd>0?Math.max(0,Math.min(100,(span-cd)*100/span)):100;
    const remaining=cd?'Em recarga: '+clockText(Math.min(cd,Math.max(1,cdMax)),cdUnit)+'.':'';
    const message=remaining||reason;
    return `<button type="button" ${inscribed?`data-inscribed="${esc(inscribed)}"`:''} class="tcg-icon ${active ? 'on' : ''} ${reason&&!automatic ? 'unavailable' : ''} ${cd ? 'cooling' : ''}" data-tcg="${action}" data-index="${esc(index)}" data-reason="${esc(active?reason:message)}" aria-label="${esc(label)}" data-info="${esc([label, detail, message].filter(Boolean).join('\n'))}">${markup || `<img src="${image}" alt="">`}${cd && ready>0 ? `<span class="tcg-recolor" aria-hidden="true" style="--ready:${ready}%">${markup || `<img src="${image}" alt="">`}</span>` : ''}${count !== '' ? `<span class="tcg-count">${esc(count)}</span>` : ''}${status ? `<span class="tcg-status">${esc(status)}</span>` : ''}</button>`;
}

function tcgPaged(items, key, max = 10) {
    const pages = Math.max(1, Math.ceil(items.length / max));
    const page = clamp(tcgPages[key] || 0, 0, pages - 1);
    tcgPages[key] = page;
    return `<div class="tcg-icons">${items.slice(page * max, (page + 1) * max).join('') || '<small class="tcg-empty">Nenhum disponível.</small>'}</div>${pages > 1 ? `<div class="tcg-paging"><button data-tcg="page" data-key="${key}" data-delta="-1" ${page === 0 ? 'disabled' : ''}>‹</button><small>${page + 1} / ${pages}</small><button data-tcg="page" data-key="${key}" data-delta="1" ${page === pages - 1 ? 'disabled' : ''}>›</button></div>` : ''}`;
}

function tcgPower(x, s, kind, i) {
    const q = powerProfile(x, s), cd = number(x.cooldowns?.[powerKey(kind, s)]), on = kind === 'skill' && passiveIsOn(x, s), automatic = kind === 'skill' && s.type === 'Automática';
    return tcgIcon({
        image: kind === 'spell' ? spellImage(s) : skillImage(s), label: s.name, action: kind, index: i, reason: on ? '' : automatic ? 'Ativação automática.' : powerBlocked(x, s, kind), automatic, active: on, cd, cdMax: number(q.cooldown), cdUnit: x.cooldownUnits?.[powerKey(kind, s)] || q.cooldownUnit, status: '', detail: [
            q.costType === 'Nenhum' ? 'Sem custo' : `${q.cost} ${q.costType}`, !cd&&q.cooldown?`Recarga ${clockText(q.cooldown,q.cooldownUnit)}`:'', s.description, `Alvos: ${q.target || q.spellTarget || s.target || 'conforme efeito'} · ${q.targetMode || ''} ${q.maxTargets || ''}`, `Ativação: ${s.type || kind} · ${q.durationMode || ''} ${q.duration || ''}`, q.attackCount > 1 ? `${q.attackCount} ataques · ${q.attackDistribution}` : '', ...(q.effects || []).map(e => [kind === 'spell' ? spellEffectText(e) : skillEffectText(e), tcgEffectInfo(e)].join(' · '))
        ].filter(Boolean).join('\n')
    });
}

function arenaCanFlee(a,x){
    return !!a && !!x && (x.kind==='beast' || (x.kind==='player' && !!arenaPlayer(x))) && arenaCurrent(a)===x &&
        conditionCanAct(a,x) && !fxBusy(a) && !arenaOutcomeOf(a);
}
async function arenaAskFlee(a,x){
    if(!arenaCanFlee(a,x))return;
    const name=arenaData(x).name;
    const confirmed=await openSiteDialog({title:'Fugir?',message:name+' sairá da batalha.',confirm:true,okText:'Sim',cancelText:'Não'});
    if(confirmed!==true||!arenaCanFlee(a,x))return;
    const index=a.participants.indexOf(x);
    if(index<0)return;
    const owner=a.sequenceCurrent??a.current;
    if(x.kind==='player'){
        restSaveEncounter(a,[x]);
        a.fledPlayers??=[];
        a.fledPlayers.push({kind:'player',playerId:x.playerId,side:team33(x),fled:true});
    }
    a.participants.splice(index,1);
    syncControl33(a);
    for(const other of a.participants){
        for(const effect of conditionList(other)){
            if(effect.sourceId===x.id){effect.restSourcePlayer=x.kind==='player'?x.playerId:null;effect.sourceId=null;}
        }
    }
    arenaLog(a,name+' fugiu da batalha.');
    if(a.autoEndTurn===x.id)delete a.autoEndTurn;
    const ended=!a.participants.some(y=>team33(y)===team33(x) && arenaAlive(y));
    if(ended){
        a.outcomeShown='escape';
        a.current=a.sequenceCurrent=a.participants.find(arenaAlive)?.id||null;
        arenaLog(a,'Combate encerrado por fuga.');
    }else if(owner===x.id){
        arenaAdvanceAndBegin(a,index);
    }else{
        a.current=owner;
    }
    tcgHideTip();
    arenaSave();
    if(ended)battleSummaryOpen(a);
}
function tcgPanel(x, a) {
    if (!x)
        return '<aside class="tcg-sidebar"><p>Nenhum combatente selecionado.</p></aside>';
    const d = arenaData(x), p = x.kind === 'player' ? arenaPlayer(x) : null, w = p && activeWeapon(p), sk = powerList(x, 'skill'), sp = powerList(x, 'spell'), options = arenaAttackOptions(x), favoriteIds = p?.cardFavoriteIds, frontSkills = Array.isArray(favoriteIds) ? favoriteIds.map(id => sk.find(s => s.id === id)).filter(Boolean).slice(0, 9) : sk.slice(0, 9), extra = sk.filter(s => !frontSkills.includes(s)), locked = !conditionCanAct(a, x), can = p && w && canConjureWith(w);
    const disable = locked ? ' aria-disabled="true"' : '';
    const attack = options.map((o, i) => tcgIcon({
        markup: o.weapon ? imageMarkup(o.weapon) : `<span class="tcg-symbol">⚔</span>`, label: o.name, action: 'attack', index: i, reason: o.blocked ? 'Munição insuficiente.' : d.mp < o.cost ? 'PM insuficientes.' : number(x.cooldowns?.[o.key]) > 0 ? 'Em recarga.' : '', cd: number(x.cooldowns?.[o.key]), cdMax: number(o.cooldown), cdUnit: x.cooldownUnits?.[o.key] || o.cooldownUnit, detail: [`Ataque convencional · ${o.requiresHit ? 'D20 ' + sign(o.hit) : 'Sem teste de acerto'} · Dano ${diceText(o.dice)}${o.charged ? ' + ' + diceText(o.extraDamage) : ''}${o.fixed ? ' ' + sign(o.fixed) : ''}`, o.spec?.drain213?'Roubo de vida · 2D6':'',maxTargets213(o)>1?'Até '+maxTargets213(o)+' alvos':'',o.weapon ? tcgItemInfo(o.weapon) : '', ...((o.spec?.effects || []).map(tcgEffectInfo))].filter(Boolean).join('\n')
    }));
    const spellsFront = sp.slice(0, 5).map((s, i) => tcgPower(x, s, 'spell', i));
    const weaponInfo = w ? `<small class="tcg-resource-info">${esc(itemName813(w))}${w.ammo?.enabled ? ' · ' + esc(w.ammo.name) + ': ' + w.ammo.current + '/' + w.ammo.max : ''}${w.charges?.enabled ? ' · Cargas: ' + w.charges.current + '/' + w.charges.max : ''}</small>` : '';
    const front = `<div class="tcg-face front" aria-hidden="${tcgFace !== 'front'}"><button type="button" class="tcg-hero-art" data-tcg="flip" aria-label="Virar carta"><img class="tcg-hero-fill" src="${d.image}" alt="" aria-hidden="true"><img class="tcg-hero-portrait" src="${d.image}" alt="Retrato de ${esc(d.name)}"><div class="tcg-identity"><strong>${esc(d.name)}</strong>${p?`<small>${esc([p.race,p.class,p.subclass].filter(Boolean).join(' · '))}</small>`:x.npcId?(x.beast.npcRole==='civil'?'<small>NPC · Indefeso</small>':'<small>NPC · Combatente</small>'):x.side==='enemy'?'':'<small>Criatura do Bestiário</small>'}</div><div class="tcg-ca-shield" tabindex="0" data-info="${esc(arenaCADetail(x, d))}" aria-label="Detalhar CA"><small>CA</small><b>${d.ca}</b></div><div class="tcg-hero-level"><small>NV.</small><b>${d.level}</b></div><i class="tcg-flip-mark ${attack.length>1?'extra21':''}">↻</i></button>${arenaCompactBar(x, d, 'hp')}${arenaCompactBar(x, d, 'mp')}<div class="tcg-stats"><span>INI <b>${sign(d.initiative)}</b></span><span>Desloc. <b>${d.movement} m</b></span></div><div class="tcg-cond"><button data-arena="conditions" data-id="${esc(x.id)}">Condições +</button>${arenaConditionStrip(x, true)}</div>${weaponInfo}<h3>Ataque e habilidades</h3>${tcgPaged([...attack.slice(0, 1), ...frontSkills.map((s, i) => tcgPower(x, s, 'skill', sk.indexOf(s)))], 'front', 10)}<h3>Magias preparadas</h3><div class="tcg-icons">${spellsFront.join('') || `<small class="tcg-empty">${p && !can ? 'Arma ativa sem conjuração.' : 'Nenhuma magia disponível.'}</small>`}</div></div>`;
    const aux = p && offhandWeapon(p);
    const weapons = p ? [...(w ? [tcgIcon({ markup: imageMarkup(w), label: itemName813(w), action: 'active-weapon', active: true, inscribed:w.forgeSpell?.name, detail: tcgItemInfo(w) })] : []), ...(aux ? [tcgIcon({ markup: imageMarkup(aux), label: itemName813(aux), action: 'weapon', index: 'offhand', status: '2ª mão', inscribed:aux.forgeSpell?.name, detail: tcgItemInfo(aux) })] : []), ...reserves(p).map((r, i) => tcgIcon({ markup: imageMarkup(r), label: itemName813(r), action: 'weapon', index: i, inscribed:r.forgeSpell?.name, detail: tcgItemInfo(r) }))] : [];
    const cons = p ? arenaConsumableItems(p).map((v, i) => tcgIcon({ markup: imageMarkup(v.item), label: v.item.name, action: 'consume', index: i, count: '×' + v.item.quantity, detail: tcgItemInfo(v.item) })) : [];
    const more = [...attack.slice(1), ...extra.map((s, i) => tcgPower(x, s, 'skill', sk.indexOf(s))), ...sp.slice(5).map((s, i) => tcgPower(x, s, 'spell', i + 5))];
    const buffs = (x.powerBuffs || x.buffs || []);
    const back = `<div class="tcg-face back" aria-hidden="${tcgFace !== 'back'}"><button class="tcg-back-logo" data-tcg="flip" aria-label="Voltar à frente"><img src="${TCG_LOGO}" alt="Bregathyel"><span>◆</span><small>↻</small></button><h3>${p ? 'Habilidades extras' : 'Ações extras'}</h3>${tcgPaged(more, 'extra', 10)}${p && sk.length ? '<button class="tcg-favorite-button" data-tcg="favorites">Organizar favoritas</button>' : ''}${p ? `<h3>Armas preparadas</h3>${tcgPaged(weapons, 'weapons', 5)}<h3>Consumíveis</h3>${tcgPaged(cons, 'cons', 5)}` : ''}<h3>Efeitos ativos</h3><div class="tcg-cond">${arenaConditionStrip(x, true)}${powerBuffs(x).map(b => `<span class="tcg-effect">${esc(b.kind)} ${sign(number(b.amount))}${b.remaining == null ? '' : ' · ' + b.remaining + 't'}</span>`).join('')}${sk.filter(s => passiveIsOn(x, s)).map(s => `<span class="tcg-effect" data-info="${esc(s.name)}">${esc(s.name)}</span>`).join('')}</div><div class="side-actions33"><button type="button" class="tcg-flee switch33" data-tcg="switch33" aria-label="Mudar de lado" title="${x.home33?'Sob controle mental':'Mudar de lado'}" ${(!x.home33 && !a.outcomeShown && arenaAlive(x) && !tcgBusy(a) && !arenaOutcomeOf(a))?'':'disabled'}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 8h17V3l10 7-10 7v-5H3zm26 12H12v-5L2 22l10 7v-5h17z"/></svg></button><button type="button" class="tcg-flee" data-tcg="flee" title="Fugir" aria-label="Fugir" ${locked||arenaOutcomeOf(a)?'disabled':''}><img src="${TCG_FLEE_ICON}" alt="" draggable="false"></button></div></div>`;
    return `<aside class="tcg-sidebar"><div class="tcg-large ${x.side} ${x.home33?'mind33':''} ${locked ? 'locked' : ''} ${tcgFace === 'back' ? 'flipped' : ''}"><div class="tcg-flipper">${front}${back}</div></div></aside>`;
}

function tcgRender() {
    const a = arenaState();
    if (!a) {
        arenaSetup();
        return;
    }
    if (a.initiativePhase) {
        arenaInitiativePanel(a);
        return;
    }
    const turn = arenaCurrent(a), owner = a.participants.find(x => x.id === (a.sequenceCurrent ?? a.current));
    tcgReset(turn);
    arenaDialog.classList.add('tcg-live');
    arenaDialog.innerHTML = `<div class="arena-head"><div><h1>⚔ Arena</h1><small>Rodada ${a.round} · ⌛ ${esc(owner ? arenaData(owner).name : 'Sem turno')} · ${a.participants.length} combatentes${a.outcomeShown ? ' · ' + (a.outcomeShown === 'escape' ? 'Fuga' : a.outcomeShown === 'victory' ? 'Vitória dos aliados' : 'Derrota dos aliados') : ''}</small></div><div class="arena-buttons"><button data-tcg="undo" ${tcgUndoStack.length && !tcgBusy(a) ? '' : 'disabled'}>↶ Desfazer</button><button data-arena="add">+ Participantes</button><button data-arena="exit">Voltar à ficha</button><button data-arena="end" class="arena-danger">Encerrar batalha</button>${conditionPending(a) ? '<button data-arena="condition-roll">✦ Resolver condições</button>' : ''}${autoPending(a) ? '<button data-arena="auto-resolve">✦ Resolver reações (' + a.autoQueue.length + ')</button>' : ''}<button class="tcg-end" data-arena="next" ${a.outcomeShown || (a.participants.some(arenaAlive) && !conditionPending(a) && !autoPending(a)) ? '' : 'disabled'}>${a.outcomeShown ? 'Finalizar ✓' : 'Finalizar turno ›'}</button></div></div><div class="tcg-layout">${tcgPanel(turn, a)}<div class="tcg-field" style="background-image:linear-gradient(#100d0933,#100d0944),url('${esc(a.sceneImage || TCG_SCENES[a.scene] || TCG_SCENES['Floresta Lunar'])}')"><section class="tcg-side enemy"><div class="tcg-roster">${a.participants.filter(x => x.side === 'enemy').map(x => tcgCard(x, a)).join('') || '<p>Nenhum inimigo.</p>'}</div></section><section class="tcg-side ally"><div class="tcg-roster">${a.participants.filter(x => x.side === 'ally').map(x => tcgCard(x, a)).join('') || '<p>Nenhum aliado.</p>'}</div></section></div><aside class="tcg-tests"><h3>Testes</h3>${turn ? `<div class="tcg-attrs">${names.map((n, i) => `<button data-tcg="attribute" data-index="${i}" data-info="Teste de ${n}"><small>${esc(n)}</small><b class="${powerAttr(turn, n) < 0 ? 'neg' : ''}">${sign(powerAttr(turn, n))}</b></button>`).join('')}<button data-arena="dice" aria-label="Dados livres">🎲 Dados livres</button></div>` : ''}</aside></div><section class="arena-panel tcg-log"><h3>Registro de batalha</h3><div class="arena-log" id="arenaLog" aria-live="polite">${a.log.map(x => `<div><small>R${x.round}</small> ${esc(x.text)}</div>`).join('')}</div></section>`;
    tcgRemember(a);
    arenaDialog.querySelector('[data-tcg=undo]').disabled = !tcgUndoStack.length || tcgBusy(a);
    $('arenaLog').scrollTop = $('arenaLog').scrollHeight;
    autoPromptLater();
    arenaOutcomeSchedule();
}
arenaDialog.addEventListener('click', e => {
    const shield = e.target.closest('.tcg-ca-shield[data-info]');
    if (!shield) return;
    e.preventDefault();
    e.stopPropagation();
    tcgShowTip(shield);
}, true);
arenaDialog.addEventListener('pointerover', e => {
    const b = e.target.closest('[data-info]');
    if (b)
        tcgShowTip(b);
});
arenaDialog.addEventListener('focusin', e => {
    const b = e.target.closest('[data-info]');
    if (b)
        tcgShowTip(b);
});
arenaDialog.addEventListener('click', e => {
    const b = e.target.closest('[data-tcg]');
    if (!b || b.disabled)
        return;
    const a = arenaState(), x = a && arenaCurrent(a);
    if (!a)
        return;
    const action = b.dataset.tcg, i = +b.dataset.index;
    if (action === 'undo') {
        tcgUndo();
        return;
    }
    if (!x)
        return;
    if (action === 'switch33') {void askSwitch33(a,x);return;}
    if (action === 'flee') {void arenaAskFlee(a,x);return;}
    if (action === 'flip') {
        tcgFace = tcgFace === 'front' ? 'back' : 'front';
        const card = arenaDialog.querySelector('.tcg-large');
        card.classList.toggle('flipped', tcgFace === 'back');
        card.querySelector('.front').setAttribute('aria-hidden', String(tcgFace === 'back'));
        card.querySelector('.back').setAttribute('aria-hidden', String(tcgFace === 'front'));
        card.querySelector('.front').inert = tcgFace === 'back';
        card.querySelector('.back').inert = tcgFace === 'front';
        return;
    }
    if (action === 'page') {
        tcgPages[b.dataset.key] = (tcgPages[b.dataset.key] || 0) + Number(b.dataset.delta);
        arenaRender();
        return;
    }
    if (action === 'attribute') {
        if ($('diceDialog').open || !names[i])
            return;
        openRoll();
        if (!$('diceDialog').open)
            return;
        diceMode = { label: arenaData(x).name + ' — Teste de ' + names[i], attribute: names[i], mod: powerAttr(x, names[i]), level: 0, manual: true };
        tcgNarrativeLevel(arenaData(x).level);
        $('diceTitle').textContent = diceMode.label;
        return;
    }
    if (action === 'favorites') {
        tcgFavorites(a, x);
        return;
    }
    if (action === 'active-weapon') {
        tcgShowTip(b);
        return;
    }
    if (!conditionCanAct(a, x) || powerRun || arenaAttackPending)
        return toast('Resolva as ações pendentes ou condições antes de continuar.');
    if (b.dataset.reason)
        return toast(b.dataset.reason);
    if (action === 'attack')
        arenaAttackOpen(i);
    else if (action === 'skill' || action === 'spell')
        powerOpen(action, i);
    else if (action === 'consume')
        arenaConsumablesOpen(a, i);
    else if (action === 'weapon') {
        const p = arenaPlayer(x);
        if (p && switchPrepared(p, b.dataset.index === 'offhand' ? 'offhand' : i)) {
            arenaLog(a, `${p.name} equipou ${activeWeapon(p).name}.`);
            arenaSave();
        }
    }
});
function tcgFavorites(a, x) {
    const p = arenaPlayer(x), sk = powerList(x, 'skill');
    if (!p || !sk.length)
        return;
    const selected = Array.isArray(p.cardFavoriteIds) ? p.cardFavoriteIds : sk.slice(0, 9).map(s => s.id);
    powerDialog.innerHTML = `<form><h2>Habilidades favoritas</h2><p>Escolha até nove habilidades para a frente da carta. As demais continuam disponíveis no verso.</p><div class="tcg-fav-list">${sk.map(s => `<label class="tcg-fav-row"><input type="checkbox" name="fav" value="${esc(s.id)}" ${selected.includes(s.id) ? 'checked' : ''}><img src="${skillImage(s)}" alt=""><span>${esc(s.name)}</span></label>`).join('')}</div><p id="tcgFavCount"></p><div class="arena-buttons"><button type="submit">Salvar favoritas</button><button type="button" data-fav-close>Cancelar</button></div></form>`;
    const f = powerDialog.querySelector('form'), update = () => {
        const n = f.querySelectorAll('[name=fav]:checked').length;
        f.querySelectorAll('[name=fav]').forEach(b => b.disabled = !b.checked && n >= 9);
        $('tcgFavCount').textContent = n + '/9';
        f.querySelector('[type=submit]').disabled = n > 9;
    };
    f.onchange = update;
    f.querySelector('[data-fav-close]').onclick = () => powerDialog.close();
    f.onsubmit = e => {
        e.preventDefault();
        if (arenaState() !== a || arenaCurrent(a) !== x)
            return;
        const ids = [...f.querySelectorAll('[name=fav]:checked')].map(b => b.value);
        if (ids.length > 9)
            return;
        p.cardFavoriteIds = ids;
        powerDialog.close();
        arenaSave();
    };
    update();
    powerDialog.showModal();
}

function arenaRender() {
    syncControl33(arenaState());
    tcgRender();
    fxSchedule();
    const card = arenaDialog.querySelector('.tcg-large');
    if (card) {
        card.querySelector('.front').inert = tcgFace === 'back';
        card.querySelector('.back').inert = tcgFace === 'front';
    }
}

let tcgUndoStack = [], tcgStable = null, tcgUndoArena = null, tcgSelecting = false;
function tcgBusy(a) {
    return !!(a.initiativePhase || arenaAttackPending || powerRun || conditionRoll || pendingArenaRoll || conditionPending(a) || autoPending(a));
}

function tcgSnapshot(a) {
    return JSON.stringify({ arena: a, characters: state.characters, active: state.active });
}

function tcgComparable(raw) {
    const z = JSON.parse(raw);
    delete z.arena.current;
    delete z.arena.log;
    delete z.arena.outcomeShown;
    return JSON.stringify(z);
}

function tcgRemember(a) {
    if (tcgUndoArena !== a) {
        tcgUndoArena = a;
        tcgUndoStack = [];
        tcgStable = null;
    }
    if (tcgBusy(a))
        return;
    const next = tcgSnapshot(a);
    if (!tcgSelecting && tcgStable && tcgComparable(tcgStable) !== tcgComparable(next)) {
        tcgUndoStack.push(tcgStable);
        if (tcgUndoStack.length > 8)
            tcgUndoStack.shift();
    }
    tcgStable = next;
}

async function tcgUndo() {
    const a = arenaState();
    if (!a || tcgBusy(a) || !tcgUndoStack.length)
        return;
    const ok = await openSiteDialog({ title: 'Desfazer última ação', message: 'Restaurar o estado anterior da batalha, incluindo PV, PM, itens, condições, recargas, abates e turno?', confirm: true });
    if (!ok || a !== arenaState() || tcgBusy(a))
        return;
    const z = JSON.parse(tcgUndoStack.pop());
    fxReset();
    clearTimeout(arenaOutcomeTimer);
    state.arena = z.arena;
    state.characters = z.characters;
    state.active = z.active;
    state.character = state.characters[state.active] || state.characters[0];
    tcgUndoArena = state.arena;
    tcgStable = tcgSnapshot(state.arena);
    tcgSelected = null;
    persist();
    arenaRender();
}

function tcgEffectInfo(e) {
    return [
        e.kind || e.condition, e.condition && e.kind !== e.condition ? 'Condição: ' + e.condition : '', e.trigger ? 'Gatilho: ' + e.trigger : '', e.chance != null ? 'Chance: ' + e.chance + '%' : '', e.intensity ? 'Intensidade: ' + e.intensity : '', e.dotUnit && (['Envenenamento', 'Queimadura'].includes(e.kind) || conditionDot(e.condition) && e.kind === 'Aplicar condição') ? 'Dano periódico: ' + (clockUnit(e.dotUnit) === 'Rodadas' ? 'a cada rodada' : 'a cada turno do afetado') : '', e.dice ? 'Dados: ' + diceText(e.dice) : '', (e.kind === 'Aplicar condição' || ['Envenenamento', 'Queimadura'].includes(e.kind)) ? 'Duração: ' + clockText(e.turns || e.duration, e.durationUnit) : e.kind === 'Bônus de atributo/estatística' && e.durationMode ? (clockTimed(e.durationMode) ? 'Duração: ' + clockText(e.duration, e.durationMode) : 'Duração: até remoção manual') : '', e.resistance && e.resistance !== 'Nenhuma' && e.resistance !== 'none' ? 'Resistência: ' + e.resistance + ' · ' + (e.resAttr || e.attr || 'CON') + ' · CD ' + (e.dc ?? 10) : 'Resistência: nenhuma', e.charged ? 'Consome ' + (e.cost || 1) + ' carga(s)' : '', e.details
    ].filter(Boolean).join(' · ');
}

function tcgConsumptionInfo(c) {
    const type = c.type || 'Narrativo';
    return [
        type, ['Restaurar PV', 'Restaurar PM'].includes(type) ? 'Recuperação: ' + diceText(c.amount) : '', ['Aplicar condição', 'Remover condição'].includes(type) ? 'Condição: ' + (c.condition || '—') : '', type === 'Aplicar condição' ? 'Duração: ' + clockText(c.duration, c.durationUnit) : '', type === 'Bônus temporário' ? (c.bonusKind || 'Bônus') + ' ' + sign(number(c.bonusAmount)) + ' · ' + clockText(c.duration, c.durationUnit) : ''
    ].filter(Boolean).join(' · ');
}

function tcgItemInfo(w) {if(w.alchemy25)return itemDetails(w);
    return [
        itemDetails(w), w.attribute ? 'Atributo: ' + w.attribute : '', w.ammo?.enabled ? `Munição: ${w.ammo.current}/${w.ammo.max} · ${w.ammo.cost || 1} por ataque` : '', w.charges?.enabled ? `Cargas: ${w.charges.current}/${w.charges.max} · ${w.charges.trigger || ''} · ${w.charges.activation || ''}` : '', ...(w.effects || []).map(tcgEffectInfo), w.category === 'Consumíveis' && w.consumption ? tcgConsumptionInfo(w.consumption) : ''
    ].filter(Boolean).join('\n');
}

let tcgTipTimer = 0;
function tcgHideTip() {
    clearTimeout(tcgTipTimer);
    document.getElementById('tcgHoverTip')?.remove();
}

function tcgShowTip(b) {
    tcgHideTip();
    if (!b?.dataset.info)
        return;
    const t = document.createElement('div');
    t.id = 'tcgHoverTip';
    t.setAttribute('role', 'tooltip');
    const [head, ...lines] = b.dataset.info.split('\n');
    t.innerHTML = '<strong>' + esc(head) + '</strong>' + lines.map(l => '<p>' + inscription813(l,b.dataset.inscribed) + '</p>').join('');
    arenaDialog.append(t);
    t.addEventListener('pointerenter', () => clearTimeout(tcgTipTimer));
    t.addEventListener('pointerleave', tcgHideTip);
    const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    t.style.top = Math.max(8, r.top - h - 8) + 'px';
    if (r.top < h + 8)
        t.style.top = Math.min(innerHeight - h - 8, r.bottom + 8) + 'px';
}
arenaDialog.addEventListener('pointerout', e => {
    if (e.target.closest('[data-info]') && !e.relatedTarget?.closest?.('[data-info],#tcgHoverTip'))
        tcgTipTimer = setTimeout(tcgHideTip, 200);
});
arenaDialog.addEventListener('focusout', tcgHideTip);
arenaDialog.addEventListener('click', e => {
    if (!e.target.closest('[data-info]'))
        tcgHideTip();
});
window.addEventListener('scroll', tcgHideTip, { passive: true });
function tcgNarrativeLevel(level) {
    document.getElementById('tcgLevelOption')?.remove();
    if (!diceMode)
        return;
    const value = number(level) + 1, box = document.createElement('label');
    box.id = 'tcgLevelOption';
    box.className = 'tcg-level-option';
    box.innerHTML = `<input type="checkbox"> Incluir bônus de nível (${sign(value)})`;
    box.querySelector('input').onchange = e => {
        if (diceMode) {
            diceMode.level = e.target.checked ? value : 0;
            updateDiceSummary();
        }
    };
    $('diceSummary').before(box);
}

// Undo history belongs to the open battle session, not the campaign file.
arenaDialog.addEventListener('close', () => {
    tcgUndoArena = null;
    tcgStable = null;
    tcgUndoStack = [];
    tcgHideTip();
});
const TCG_SCENES = { "Floresta Lunar": "assets/images/arena_scene_forest_moon.webp", "Ruínas Antigas": "assets/images/arena_scene_ruins_day.webp", "Forja Vulcânica": "assets/images/arena_scene_lava_forge.webp", "Passagem Nevada": "assets/images/arena_scene_snow_pass.webp", "Ruínas do Deserto": "assets/images/arena_scene_desert_sunset.webp", "Pântano Sombrio": "assets/images/arena_scene_swamp_moon.webp" };
arenaDialog.addEventListener('change', e => {
    if (e.target.id !== 'arenaSceneUpload')
        return;
    const form = e.target.closest('form'), file = e.target.files[0], status = $('arenaSceneStatus');
    delete form.dataset.sceneImage;delete form.dataset.uploading32;
    if (!file) {
        status.textContent = '';
        return;
    }
    if (!file.type.startsWith('image/')) {
        status.textContent = 'Selecione uma imagem.';
        return;
    }
    const token=itemId()
    form.dataset.uploading32=token
    status.textContent='Carregando imagem…'
    const failed=()=>{if(form.dataset.uploading32===token){delete form.dataset.uploading32;status.textContent='Imagem inválida.'}}
    const reader = new FileReader();
    reader.onerror=failed;
    reader.onload = () => {
        const image = new Image();
        image.onload = () => {
            if (!form.isConnected||form.dataset.uploading32!==token)
                return;
            delete form.dataset.uploading32;
            const scale = Math.min(1, 1600 / image.width, 1000 / image.height), cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(image.width * scale));
            cv.height = Math.max(1, Math.round(image.height * scale));
            cv.getContext('2d').drawImage(image, 0, 0, cv.width, cv.height);
            form.dataset.sceneImage = cv.toDataURL('image/webp', .85);
            status.textContent = 'Cenário personalizado selecionado.';
        };
        image.onerror=failed;
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
});
// 0.8.2 — purely visual events. Never persisted; no rolls or combat mutations here.
let fxQueue = [], fxTimer = 0, fxPlaying = false, fxArena = null, fxGeneration = 0;
const fxReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxBusy(a) {
    return !!a && fxArena === a && (fxPlaying || fxQueue.length > 0);
}

function fxReset() {
    fxGeneration++;
    clearTimeout(fxTimer);
    fxTimer = 0;
    fxQueue = [];
    fxPlaying = false;
    fxArena = null;
    document.getElementById('battleFxLayer')?.remove();
}

function fxAttackStyle(o) {
    const t = String(o?.weapon?.attack || o?.spec?.type || '').toLowerCase();
    return t.includes('dist') ? 'ranged' : t.includes('mág') || t.includes('mag') ? 'arcane' : 'melee';
}

function fxPowerStyle(s, e, opt) {
    if (e?.kind === 'Dano adicional à arma' && opt)
        return fxAttackStyle(opt);
    const name = String(s?.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (/fogo|chama|flamej|incend|queim/.test(name))
        return 'fire';
    if (/gelo|gelid|congel|nevasca/.test(name))
        return 'ice';
    if (/raio|relamp|trovao|eletric/.test(name))
        return 'lightning';
    if (/veneno|tox|peconh/.test(name))
        return 'poison';
    return e?.attr === 'Força' || e?.attr === 'Destreza' ? 'melee' : 'arcane';
}

function fxEmit(a, t, e) {
    if (!a || arenaState() !== a || !arenaDialog.open || !t?.id)
        return;
    if (fxArena !== a) {
        fxReset();
        fxArena = a;
    }
    fxQueue.push({ ...e, target: t.id });
    fxSchedule();
}

function fxSchedule() {
    if (fxTimer || fxPlaying || !fxQueue.length)
        return;
    fxTimer = setTimeout(() => {
        fxTimer = 0;
        fxFlush();
    }, 35);
}

function fxCard(id) {
    return [...arenaDialog.querySelectorAll('.tcg-mini')].find(el => el.dataset.combatant === id);
}

function fxCenter(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * .42, w: r.width, h: r.height };
}

function fxLayer() {
    let l = document.getElementById('battleFxLayer');
    if (!l) {
        l = document.createElement('div');
        l.id = 'battleFxLayer';
        l.setAttribute('aria-hidden', 'true');
        document.body.append(l);
    }
    return l;
}

function fxNode(layer, cls, x, y, text = '') {
    const n = document.createElement('div');
    n.className = cls;
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    n.textContent = text;
    layer.append(n);
    return n;
}

const FX_COLORS = { melee: '#ffe2a3', ranged: '#f4ce86', arcane: '#b897ff', fire: '#ff9044', ice: '#91eaff', lightning: '#b6c8ff', poison: '#9bdc53', plain: '#ff7365' };
function fxPlay(ev, layer) {
    const card = fxCard(ev.target);
    if (!card)
        return;
    const p = fxCenter(card), style = ev.style || 'plain', color = FX_COLORS[style] || FX_COLORS.plain, reduce = fxReduced(), from = ev.source && fxCard(ev.source), attack = ev.kind === 'damage' || ev.kind === 'miss';
    const duration = reduce ? 280 : 720;
    const float = (text, cls, dy = 0) => {
        const n = fxNode(layer, 'battle-fx-float ' + cls, p.x, p.y + dy, text);
        n.style.setProperty('--fx-duration', duration + 'ms');
    };
    if (ev.reaction && from) {
        const f = fxCenter(from);
        const n = fxNode(layer, 'battle-fx-reaction', f.x, f.y - f.h * .36, 'REAÇÃO');
        n.style.setProperty('--fx-duration', duration + 'ms');
    }
    if (attack && from && from !== card && !reduce && ['ranged', 'arcane', 'fire', 'ice', 'lightning', 'poison'].includes(style)) {
        const f = fxCenter(from), dx = p.x - f.x, dy = p.y - f.y, dist = Math.hypot(dx, dy);
        const n = fxNode(layer, 'battle-fx-projectile ' + (style === 'ranged' ? 'arrow' : 'orb'), f.x, f.y);
        n.style.setProperty('--fx-color', color);
        n.style.setProperty('--fx-angle', Math.atan2(dy, dx) + 'rad');
        n.animate([{ transform: 'translate(-50%,-50%) rotate(var(--fx-angle)) translateX(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(var(--fx-angle)) translateX(' + dist + 'px)', opacity: 1, offset: .85 }, { transform: 'translate(-50%,-50%) rotate(var(--fx-angle)) translateX(' + dist + 'px)', opacity: 0 }], { duration: 220, fill: 'forwards', easing: 'ease-in' });
    }
    const lag = attack && from && from !== card && ['ranged', 'arcane', 'fire', 'ice', 'lightning', 'poison'].includes(style) && !reduce ? 180 : 0;
    const impact = () => {
        if (!layer.isConnected)
            return;
        const current = fxCard(ev.target);
        if (!current)
            return;
        const c = fxCenter(current);
        let tint = color, cls = 'damage', label = '';
        if (ev.kind === 'miss') {
            label = 'ERROU';
            cls = 'miss';
            tint = '#eee3cf';
        }
        else if (ev.kind === 'heal') {
            label = '+' + ev.amount + ' PV';
            cls = 'heal';
            tint = '#91f39a';
        }
        else if (ev.kind === 'mana') {
            label = '+' + ev.amount + ' PM';
            cls = 'mana';
            tint = '#7fcaff';
        }
        else if (ev.kind === 'condition') {
            label = ev.label;
            cls = 'condition';
        }
        else {
            label = '−' + ev.amount;
            cls = ev.critical ? 'critical' : 'damage';
            if (ev.critical)
                label = 'CRÍTICO · ' + label;
        }
        const n = fxNode(layer, 'battle-fx-float ' + cls, c.x, c.y, label);
        n.style.setProperty('--fx-duration', (duration - lag) + 'ms');
        n.style.setProperty('--fx-color', tint);
        if (ev.kind !== 'miss' && !reduce) {
            const ring = fxNode(layer, 'battle-fx-impact ' + (style === 'melee' && attack ? 'slash' : 'ring'), c.x, c.y);
            ring.style.setProperty('--fx-color', tint);
            ring.style.setProperty('--fx-size', Math.min(c.w, c.h) * .88 + 'px');
            if (ev.kind === 'damage' && ev.amount > 0)
                current.animate([
                    { translate: '0 0', filter: ev.defeated ? 'grayscale(0)' : 'brightness(1)' }, { translate: '-5px 0', filter: 'brightness(1.25)' }, { translate: '5px 0' }, { translate: '-3px 0' }, { translate: '0 0', filter: ev.defeated ? 'grayscale(1)' : 'brightness(1)' }
                ], { duration: ev.defeated ? 490 : 300 });
            else
                current.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }], { duration: 330 });
        }
        if (ev.defeated) {
            const d = fxNode(layer, 'battle-fx-float defeat', c.x, c.y + 28, 'DERROTADO');
            d.style.setProperty('--fx-duration', (duration - lag) + 'ms');
        }
    };
    if (lag)
        setTimeout(impact, lag);
    else
        impact();
}

function fxFlush() {
    const a = arenaState();
    if (!arenaDialog.open || a !== fxArena) {
        fxReset();
        return;
    }
    if (!arenaDialog.classList.contains('tcg-live') || document.querySelector('dialog[open]:not(#arenaDialog)'))
        return;
    if (!fxQueue.length)
        return;
    // Adjacent distinct targets can animate together (area effects); repeated strikes on one target remain separate.
    const batch = [fxQueue.shift()], ids = new Set([batch[0].target]);
    while (fxQueue.length && batch.length < 12 && !ids.has(fxQueue[0].target) && fxQueue[0].kind === batch[0].kind && fxQueue[0].source === batch[0].source) {
        const e = fxQueue.shift();
        ids.add(e.target);
        batch.push(e);
    }
    fxPlaying = true;
    const gen = fxGeneration, l = fxLayer();
    for (const e of batch)
        fxPlay(e, l);
    fxTimer = setTimeout(() => {
        if (gen !== fxGeneration)
            return;
        fxTimer = 0;
        l.remove();
        fxPlaying = false;
        if (fxQueue.length)
            fxSchedule();
        else {
            autoPromptLater();
            arenaOutcomeSchedule();
        }
    }, fxReduced() ? 320 : 790);
}
document.addEventListener('close', () => {
    fxSchedule();
    if (arenaDialog.open && arenaState()) {
        autoPromptLater();
        arenaOutcomeSchedule();
    }
}, true);
arenaDialog.addEventListener('close', fxReset);
// Bibliotecas compartilháveis — modelos independentes das fichas.


// v1.1.12 — Consumíveis no verso da carta podem ser arrastados ao retrato
// de um aliado (miniaturas da Arena). A animação de cura é emitida por powerHeal.
let tcgConsumableDrag=null,tcgConsumableSuppress=0;
function tcgConsumableDropTarget(x,y,source,cons){
    const el=document.elementFromPoint(x,y)?.closest('.tcg-mini-art,.tcg-hero-art');
    if(!el)return null;
    const panel=el.closest('[data-combatant]');
    const a=arenaState();
    const target=panel?a?.participants?.find(t=>t.id===panel.dataset.combatant):
        el.matches('.tcg-hero-art')?a?.participants?.find(t=>t.id===tcgSelected):null;
    if(!target||!source||target.side!==source.side)return null;
    const type=cons?.type;
    if(!['Restaurar PV','Restaurar PM'].includes(type))return null;
    const d=arenaData(target),key=type==='Restaurar PV'?'hp':'mp';
    return d[key]<(key==='hp'?d.maxHP:d.maxMP)?{element:el,target}:null;
}
function tcgClearConsumableDrag(){
    const d=tcgConsumableDrag;
    if(!d)return;
    d.ghost?.remove();
    arenaDialog.querySelectorAll('.tcg-consume-target').forEach(e=>e.classList.remove('tcg-consume-target'));
    tcgConsumableDrag=null;
}
arenaDialog.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||tcgConsumableDrag)return;
    const b=e.target.closest('.tcg-icon[data-tcg="consume"]');
    const a=arenaState(),source=a&&arenaCurrent(a),p=source?.kind==='player'&&arenaPlayer(source);
    if(!b||!p||!conditionCanAct(a,source)||powerRun||$('diceDialog').open)return;
    const v=arenaConsumableItems(p)[Number(b.dataset.index)];
    if(!v||!['Restaurar PV','Restaurar PM'].includes(usableConsumableEffect(v.item)?.type))return;
    tcgConsumableDrag={id:e.pointerId,x:e.clientX,y:e.clientY,a,source,slot:v.i,itemId:v.item.id,
        cons:usableConsumableEffect(v.item),begun:false,ghost:null};
},true);
window.addEventListener('pointermove',e=>{
    const d=tcgConsumableDrag;
    if(!d||d.id!==e.pointerId)return;
    if(!d.begun){
        if(Math.hypot(d.x-e.clientX,d.y-e.clientY)<7)return;
        d.begun=true;
        const item=bag(arenaPlayer(d.source))[d.slot];
        d.ghost=document.createElement('div');d.ghost.className='tcg-consumable-ghost';
        d.ghost.innerHTML=imageMarkup(item);document.body.append(d.ghost);
        tcgConsumableSuppress=Date.now()+750;
    }
    e.preventDefault();
    d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
    arenaDialog.querySelectorAll('.tcg-consume-target').forEach(el=>el.classList.remove('tcg-consume-target'));
    tcgConsumableDropTarget(e.clientX,e.clientY,d.source,d.cons)?.element.classList.add('tcg-consume-target');
},{passive:false});
window.addEventListener('pointerup',e=>{
    const d=tcgConsumableDrag;
    if(!d||d.id!==e.pointerId)return;
    const target=d.begun?tcgConsumableDropTarget(e.clientX,e.clientY,d.source,d.cons):null;
    if(d.begun)tcgConsumableSuppress=Date.now()+500;
    tcgClearConsumableDrag();
    if(target&&arenaState()===d.a&&arenaCurrent(d.a)===d.source){
        void arenaConsume(d.a,d.source,target.target,d.slot,d.itemId);
    }
});
window.addEventListener('pointercancel',e=>{if(tcgConsumableDrag?.id===e.pointerId)tcgClearConsumableDrag();});
arenaDialog.addEventListener('click',e=>{
    if(Date.now()<tcgConsumableSuppress&&e.target.closest('[data-tcg="consume"]')){
        e.preventDefault();e.stopImmediatePropagation();
    }
},true);


