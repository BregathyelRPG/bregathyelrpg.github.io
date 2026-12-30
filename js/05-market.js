

// ==============================================================================
// MERCADO — carteira, anúncios, negociação e comércio
// ==============================================================================
const merchantTypes = ['Ferreiro', 'Alquimista', 'Armeiro', 'Mercador arcano', 'Comerciante geral'];
const merchantPortraits = { "Ferreiro": "assets/images/82619d40a6ae69dd44f0bacb.webp", "Alquimista": "assets/images/4e4d81e935de45532316fb87.webp", "Mercador arcano": "assets/images/f8f24ea90d3f8f437d65f687.webp", "Comerciante geral": "assets/images/54314e24b4aa531ff53439b2.webp" };
const moneyNames = ['Ouro', 'Prata', 'Bronze'];
merchantPortraits.Armeiro = bregMerchantArt['Filippa Uffberth'];
// Retratos já existentes do Mercado com caminhos exportáveis e seguros.
const MERCHANT_EXISTING_ARTS = Object.freeze({
    'Massamune': 'assets/images/decd5004f950bc0cb4549973.webp',
    'Hyn Paracelso': 'assets/images/a7e03f003e2dfaad41df6573.webp',
    'Filippa Uffberth': 'assets/images/a8558709c964125ab3e69b3d.webp',
    'Elson Vespúcio': 'assets/images/76d067cb6dd748697f020169.webp'
});
function marketInit() {
    state.market ||= { npcs: [], listings: [], history: [], incidents: [] };
    const m = state.market;
    // Migração aditiva: nunca apaga mercadores ou estoques existentes.
    if (!Array.isArray(m.regions)) m.regions = ['Padrão'];
    if (!m.regions.includes('Padrão')) m.regions.unshift('Padrão');
    if (!m.defaultsV098) {
        const defaults = [
            ['Massamune','Ferreiro'], ['Hyn Paracelso','Alquimista'],
            ['Filippa Uffberth','Armeiro'], ['Elson Vespúcio','Comerciante geral']
        ];
        for (const [name,type] of defaults) {
            if (!m.npcs.some(x => x.name === name))
                m.npcs.push({id:itemId(),name,type,region:'Padrão',photo:'',
                    stock:Array(9).fill(null), prices:{},coins:MARKET_START_CASH[name].slice(),guards:[],guardRefs:[]});
        }
        m.defaultsV098 = true;
        if (Store.ready && !Store.blocked) Store.save();
    }
    for (const k of ['npcs', 'listings', 'history', 'incidents'])
        if (!Array.isArray(m[k]))
            m[k] = [];
    for (const n of m.npcs) {
        normalizeWallet(n);
        if (!Array.isArray(n.stock))
            n.stock = [];
        while (n.stock.length < 9)
            n.stock.push(null);
        n.prices ||= {};
        n.region ||= 'Padrão';
        if (!m.regions.includes(n.region)) m.regions.push(n.region);
        n.guards = Array.isArray(n.guards) ? n.guards : [];
    }
    const occupied = new Map();
    for (const l of m.listings) {
        if (!occupied.has(l.owner))
            occupied.set(l.owner, new Set());
        const used = occupied.get(l.owner);
        if (!Number.isInteger(l.slot) || l.slot < 0 || used.has(l.slot)) {
            l.slot = 0;
            while (used.has(l.slot))
                l.slot++;
        }
        used.add(l.slot);
    }
    const seen = new Set();
    for (const p of state.characters) {
        normalizeWallet(p);
        if (!p.marketId || seen.has(p.marketId))
            p.marketId = itemId();
        seen.add(p.marketId);
    }
    return m;
}

const market = () => marketInit();
const coinRates = [10000n, 100n, 1n];
function coinTotal(a) {
    return a.reduce((n, v, i) => n + BigInt(v) * coinRates[i], 0n);
}

function coinSplit(total) {
    if (total < 0n)
        throw Error('Saldo insuficiente.');
    const gold = total / 10000n;
    if (gold > BigInt(Number.MAX_SAFE_INTEGER))
        throw Error('Limite de moedas excedido.');
    return [Number(gold), Number(total / 100n % 100n), Number(total % 100n)];
}

function coinsOf(p) {
    const raw = moneyNames.map((_, i) => Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(number(p.coins?.[i])))));
    try {
        return coinSplit(coinTotal(raw));
    }
    catch {
        return raw;
    }
}

function normalizeWallet(p) {
    p.coins = coinsOf(p);
}

function manageCoins(i) {
    const p = c();
    if (!state.characters.includes(p) || !coinRates[i])
        return;
    const dlg = $('coinDialog'), src = $('coins').querySelector(`[data-coin="${i}"] img`).src;
    dlg.innerHTML = `<form id="coinForm"><h2>Gerenciar ${moneyNames[i].toLowerCase()}</h2><img class="coin-preview" src="${src}" alt=""><small>Saldo atual</small><strong class="coin-current">${coinsOf(p)[i]}</strong><small class="coin-wallet">${esc(moneyText(coinsOf(p)))}</small><label>Quantidade<input name="amount" type="number" min="1" max="${Number.MAX_SAFE_INTEGER}" step="1" value="1" required></label><div class="coin-controls"><button type="button" data-coin-change="1">+ Adicionar</button><button type="button" data-coin-change="-1">− Retirar</button></div><small id="coinFeedback" aria-live="polite">100 bronze = 1 prata · 100 prata = 1 ouro</small><button type="button" id="coinClose">Fechar</button></form>`;
    const f = $('coinForm'), input = f.elements.amount, notify = $('coinFeedback');
    const refresh = () => {
        const raw = input.value, v = Number(raw), valid = raw !== '' && Number.isSafeInteger(v) && v > 0, total = coinTotal(coinsOf(p)), cost = valid ? BigInt(v) * coinRates[i] : 0n;
        f.querySelector('[data-coin-change="-1"]').disabled = !valid || cost > total;
        let addOK = valid;
        try {
            coinSplit(total + cost);
        }
        catch {
            addOK = false;
        }
        f.querySelector('[data-coin-change="1"]').disabled = !addOK;
        f.querySelector('.coin-current').textContent = coinsOf(p)[i];
        f.querySelector('.coin-wallet').textContent = moneyText(coinsOf(p));
    };
    input.oninput = refresh;
    f.onsubmit = e => e.preventDefault();
    f.onclick = e => {
        const b = e.target.closest('[data-coin-change]');
        if (!b || b.disabled || c() !== p)
            return;
        const v = Number(input.value);
        if (!Number.isSafeInteger(v) || v <= 0)
            return;
        try {
            const before = p.coins, next = coinSplit(coinTotal(coinsOf(p)) + BigInt(v) * coinRates[i] * BigInt(b.dataset.coinChange));
            p.coins = next;
            try {
                Store.save();
            }
            catch (err) {
                p.coins = before;
                throw err;
            }
            render();
            playMarketCoins();
            notify.textContent = 'Saldo atualizado · conversão automática.';
            refresh();
        }
        catch (err) {
            notify.textContent = err.message || 'Não foi possível atualizar o saldo.';
        }
    };
    $('coinClose').onclick = () => dlg.close();
    refresh();
    dlg.showModal();
    input.focus();
    input.select();
}
$('coins').addEventListener('click', e => {
    const b = e.target.closest('[data-coin]');
    if (b)
        manageCoins(Number(b.dataset.coin));
});
$('coins').addEventListener('keydown', e => {
    const b = e.target.closest('[data-coin]');
    if (b && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        manageCoins(Number(b.dataset.coin));
    }
});
function moneyText(a) {
    return moneyNames.map((n, i) => `${number(a?.[i])} ${n.toLowerCase()}`).join(' · ');
}

function moneyFields(prefix, a = [0, 0, 0]) {
    return `<div class="market-money">${moneyNames.map((n, i) => field(n, prefix + i, a[i] || 0, 'number', 'min="0" max="9007199254740991" step="1" required')).join('')}</div>`;
}

function readMoney(f, prefix) {
    return moneyNames.map((_, i) => Number(f.elements[prefix + i].value));
}

function validMoney(a) {
    return a.length === 3 && a.every(n => Number.isSafeInteger(n) && n >= 0);
}

function marketFind(key, s = state) {
    return key.startsWith('n:') ? s.market.npcs.find(p => p.id === key.slice(2)) : s.characters.find(p => p.marketId === key.slice(2));
}

function marketKey(p) {
    return p.marketId ? 'p:' + p.marketId : 'n:' + p.id;
}

function marketSlots(p) {
    return p.marketId ? bag(p) : p.stock;
}

function marketRoom(p, x) {if(!p.marketId&&(x.category==='Materiais'||x.alchemy25))return true;
    if (p.marketId) {
        const same = bag(p).find((y, i) => i < Rules.capacity(p) && canMerge(y, x));
        if (same && !Number.isSafeInteger(same.quantity + x.quantity))
            return false;
        return bagPlace(p, x);
    }
    const a = p.stock, idx = a.findIndex(y => canMerge(y, x));
    if (idx >= 0) {
        if (!Number.isSafeInteger(a[idx].quantity + x.quantity))
            return false;
        a[idx].quantity += x.quantity;
        return true;
    }
    const free = a.findIndex(y => !y);
    if (!stackable(x) && x.quantity !== 1)
        return false;
    if (free < 0) {
        // Compras do mercador ficam no estoque interno, sem substituir os 8 itens da vitrine.
        a.push(cloneItem(x));
        return true;
    }
    a[free] = cloneItem(x);
    return true;
}

function takeMarketItem(p, i, q, id) {
    const a = marketSlots(p), x = a[i];
    if (!x || x.id !== id || !Number.isSafeInteger(q) || q < 1 || q > x.quantity || (!stackable(x) && q !== 1))
        throw Error('O item ou a quantidade não está mais disponível.');
    const y = { ...cloneItem(x), quantity: q };
    x.quantity -= q;
    if (!x.quantity)
        a[i] = null;
    return y;
}

function commitMarket(fn) {
    if (arenaState())
        return toast('Encerre a batalha antes de negociar.'), false;
    market();
    const old = state, trial = cloneItem(state);
    trial.character = trial.characters[trial.active] || cloneItem(state.character);
    try {
        fn(trial);
        perishSweep24(trial);
        state = trial;
        Store.save();
    }
    catch (e) {
        state = old;
        toast(e.message || 'Não foi possível concluir.');
        return false;
    }
    render();
    return true;
}

const marketCoinSound = 'assets/audio/7d0b242f8e907f9714961cba.mp3';
function playMarketCoins() {
    if (!state.volume)
        return;
    try {
        const a = new Audio(marketCoinSound);
        a.volume = clamp(state.volume / 100, 0, 1);
        a.play().catch(() => {
        });
    }
    catch {
    }
}

function recordMarket(s, text) {
    s.market.history.unshift({ text, at: new Date().toISOString() });
}

function exchangeMarket({ a, b, itemsA = [], itemsB = [], moneyA = [0, 0, 0], moneyB = [0, 0, 0], listing = null }) {
    const ok = commitMarket(s => {
        const pa = marketFind(a, s), pb = marketFind(b, s);
        if (!pa || !pb || a === b)
            throw Error('Participantes inválidos.');
        if (!validMoney(moneyA) || !validMoney(moneyB))
            throw Error('Valores inválidos.');
        const ca = coinsOf(pa), cb = coinsOf(pb);
        if (coinTotal(ca) < coinTotal(moneyA) || coinTotal(cb) < coinTotal(moneyB))
            throw Error('Saldo insuficiente.');
        const extract = (p, items) => {
            if (new Set(items.map(x => x.i)).size !== items.length)
                throw Error('Itens duplicados.');
            return items.map(x => takeMarketItem(p, x.i, x.q, x.id));
        };
        const aa = extract(pa, itemsA), bb = extract(pb, itemsB);
        if((!pb.marketId&&aa.some(perishSpoiled24))||(!pa.marketId&&bb.some(perishSpoiled24)))throw Error('Alimentos estragados não são negociáveis com mercadores.');
        if (listing) {
            const j = s.market.listings.findIndex(x => x.id === listing && x.owner === b);
            if (j < 0)
                throw Error('Oferta indisponível.');
            bb.push(s.market.listings[j].item);
            s.market.listings.splice(j, 1);
        }
        if (!aa.length && !bb.length && !moneyA.some(Boolean) && !moneyB.some(Boolean))
            throw Error('A negociação está vazia.');
        if((aa.some(perishSpoiled24)&&(moneyB.some(Boolean)||bb.length))||(bb.some(perishSpoiled24)&&(moneyA.some(Boolean)||aa.length)))throw Error('Itens estragados não possuem valor comercial.');
        for (const x of aa)
            if (!marketRoom(pb, x))
                throw Error('Sem espaço no estoque ou mochila de ' + pb.name + '.');
        for (const x of bb)
            if (!marketRoom(pa, x))
                throw Error('Sem espaço no estoque ou mochila de ' + pa.name + '.');
        pa.coins = coinSplit(coinTotal(ca) - coinTotal(moneyA) + coinTotal(moneyB));
        pb.coins = coinSplit(coinTotal(cb) - coinTotal(moneyB) + coinTotal(moneyA));
        if (!pb.marketId && aa.length === 1 && !bb.length && moneyA.every(v => !v)) {
            pb.prices ||= {};
            const x = aa[0], stocked=pb.stock.find(y=>y?.id===x.id)||pb.stock.find(y=>canMerge(y,x));
            const cost=coinTotal(moneyB)/BigInt(x.quantity);
            if(stocked&&!pb.prices[stocked.id])
                pb.prices[stocked.id]={buy:coinSplit(cost),sell:coinSplit((cost*3n+1n)/2n)};
        }
        recordMarket(s, `${pa.name} ↔ ${pb.name}: ${aa.map(x => x.name + ' ×' + x.quantity).join(', ') || 'sem itens'} (${moneyText(moneyA)}) ↔ ${bb.map(x => x.name + ' ×' + x.quantity).join(', ') || 'sem itens'} (${moneyText(moneyB)})`);
    });
    if (ok && (moneyA.some(Boolean) || moneyB.some(Boolean)))
        playMarketCoins();
    return ok;
}

const marketDialog = document.createElement('dialog');
marketDialog.id = 'marketDialog';
document.body.append(marketDialog);
let marketView = 'npcs', marketItemContext = null, tradeDraft = null, marketNpc = '', marketPage = 0;
let marketRegion = 'Padrão', marketSpeech = '', marketSpeechOwner = '';
let marketSpeechTimer = null, marketSpeechVisible = false;
const marketLastLines = new Map();
function marketSpeak(n, action = 'entry') {
    if (!n) return;
    const options = bregMerchantDialogues[n.name];
    const kind = action === 'entry' && options && Math.random() < 0.10 ? 'egg' : action;
    const lines = options?.[kind] || options?.entry || ['Boas-vindas à minha loja.'];
    const key = n.name + ':' + kind, prev = marketLastLines.get(key);
    const other = lines.length > 1 ? lines.filter(x => x !== prev) : lines;
    const line = other[Math.floor(Math.random() * other.length)];
    marketLastLines.set(key,line);
    marketSpeech = line;
    marketSpeechOwner = n.id;
    marketShowSpeech(n.name, line);
    const bubble = document.querySelector('#content .merchant-speech');
    if (bubble && document.querySelector('#content [data-market-current]')?.dataset.marketCurrent === n.id)
        bubble.textContent = line;
    return line;
}

// Falas no canto superior esquerdo, com leitura possível sobre janelas modais.
function marketPlaceSpeech(){
 const floating=$('merchantFloatingSpeech');
 const scene=document.querySelector('#travelWindow .shop25 .merchant-scene');
 const bubble=scene?.querySelector('.merchant-speech');
 const local=marketSpeechVisible&&scene&&marketSpeechOwner===scene.dataset.marketCurrent;
 if(bubble){
   bubble.hidden=!local||marketDialog.open;
   bubble.dataset.tail='right';
   if(local&&bubble.textContent!==marketSpeech)bubble.textContent=marketSpeech;
 }
 const community=document.querySelector('#travelWindow .deal25');
 if(floating){
   const farewell=community&&!marketSpeechOwner&&marketSpeechVisible&&!marketDialog.open;
   floating.hidden=!marketSpeechVisible||!!local||marketDialog.open||!!farewell;
   let note=community?.querySelector('.farewell25');
   if(farewell){
     if(!note){note=document.createElement('div');note.className='merchant-floating-speech farewell25';note.setAttribute('role','status');community.append(note)}
     note.innerHTML=floating.innerHTML;
   }else note?.remove();
 }
}
function scheduleMarketSpeech(){marketPlaceSpeech()}
marketDialog.addEventListener('close',marketPlaceSpeech);
function marketShowSpeech(name, line) {
    const host = document.getElementById('merchantFloatingSpeech') || (() => {
        const el = document.createElement('div');
        el.id = 'merchantFloatingSpeech';
        el.className = 'merchant-floating-speech';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        document.body.append(el);
        return el;
    })();
    const html = `<strong>${esc(name)}</strong><span>${esc(line)}</span>`;
    host.innerHTML = html;
    host.hidden = false;
    marketSpeechVisible = true;
    scheduleMarketSpeech();
    marketSyncModalSpeech();
    clearTimeout(marketSpeechTimer);
    marketSpeechTimer = setTimeout(() => {
        marketSpeechVisible = false;
        host.hidden = true;
        marketSyncModalSpeech();
    }, 6500);
}
function marketSyncModalSpeech() {
    marketPlaceSpeech();
    let overlay = marketDialog.querySelector('.merchant-dialog-speech');
    if (!marketDialog.open || !marketSpeechVisible || !marketSpeechOwner) {
        if (overlay) overlay.remove();
        return;
    }
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'merchant-dialog-speech merchant-floating-speech';
        overlay.setAttribute('role', 'status');
        const head=marketDialog.querySelector('h2');
        if(head)head.after(overlay);else marketDialog.prepend(overlay);
    }
    overlay.innerHTML = document.getElementById('merchantFloatingSpeech')?.innerHTML || '';
    scheduleMarketSpeech();
}
function marketLeaveMerchant() {
    if (marketView !== 'npcs') return;
    const leaving = market().npcs.find(x => x.id === marketNpc);
    if (leaving) marketSpeak(leaving, 'exit');
    marketSpeechOwner = '';marketPlaceSpeech();
}

function marketSpeakById(id, action) {
    const n = market().npcs.find(x => x.id === id);
    if (n) return marketSpeak(n, action);
    return '';
}

function mkOpen(html) {
    marketDialog.innerHTML = html;
    if (!marketDialog.open)
        marketDialog.showModal();
    marketSyncModalSpeech();
}

function mkClose() {
    if (marketDialog.open)
        marketDialog.close();
}

const mkBack = '<button type="button" data-mk="close">Fechar</button>';
function mkItem(x) {
    return `<div class="market-item">${imageMarkup(x)}<div><strong style="color:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}">${esc(itemName813(x))}${x.quantity > 1 ? ' ×' + x.quantity : ''}</strong><small>${inscription813(itemDetails(x),x.forgeSpell?.name)}</small></div></div>`;
}


// v0.9.10 — Mercado padrão: economia de referência e modelos da biblioteca.
const FIXED_MERCHANTS = ['Massamune', 'Hyn Paracelso', 'Filippa Uffberth', 'Elson Vespúcio'];
function fixedMerchant(n) { return !!n && FIXED_MERCHANTS.includes(n.name) && (n.region || 'Padrão') === 'Padrão'; }
// Oito produtos por comerciante, usando apenas modelos que já existem no jogo.
const MARKET_SEED = {
    'Massamune': [['Espada',1,50,0],['Adaga',0,80,0],['Machado',1,50,0],['Martelo',2,0,0],['Lança',2,0,0],['Katana',1,80,0],['Espada de Aço Temperado',3,0,0],['Machado de Guerra',3,0,0]],
    'Hyn Paracelso': [['Poção vermelha pequena',0,15,0],['Poção vermelha média',0,45,0],['Poção vermelha grande',1,20,0],['Poção azul pequena',0,15,0],['Poção azul média',0,45,0],['Poção azul grande',1,20,0],['Poção verde pequena',0,30,0],['Poção verde média',0,85,0]],
    'Filippa Uffberth': [['Gibão de Couro',0,60,0],['Couro Reforçado',1,50,0],['Cota de Malha',1,50,0],['Armadura de Placas',3,50,0],['Escudo de Madeira',0,50,0],['Escudo de Ferro',1,25,0],['Armadura de Escamas',3,50,0],['Couraça do Guardião',8,0,0]],
    'Elson Vespúcio': [['Pão',0,0,10],['Corda',0,2,0],['Tocha',0,0,30],['Chave',0,3,0],['Pergaminho',0,8,0],['Minério',0,5,0],['Carne',0,0,40],['Botas de couro',0,60,0]]
};
const MARKET_START_CASH = {'Massamune':[356,0,0],'Hyn Paracelso':[184,50,0],'Filippa Uffberth':[304,0,0],'Elson Vespúcio':[124,58,0]};
// Guardas predefinidos, usando os IDs estáveis das 24 criaturas originais.
const MARKET_DEFAULT_GUARDS_V0946 = {
    'Massamune': [['Guarda', 2]],
    'Hyn Paracelso': [['Guarda', 2]],
    'Filippa Uffberth': [['Guarda', 1], ['Orc', 1]],
    'Elson Vespúcio': [['Bandido', 2]]
};
function marketSeedGuardsV0946(m) {
    if (m.defaultGuardsV0946) return;
    const standards = beastStandardModels();
    for (const npc of m.npcs) {
        if (!fixedMerchant(npc)) continue;
        // Nunca substitui a configuração que já tenha sido feita pelo mestre.
        const refs = Array.isArray(npc.guardRefs) ? npc.guardRefs : [];
        if (refs.length || (Array.isArray(npc.guards) && npc.guards.length)) continue;
        const entries = MARKET_DEFAULT_GUARDS_V0946[npc.name] || [];
        npc.guardRefs = entries.map(([name, count]) => {
            const b = standards.find(x => x.name === name);
            if (!b) throw Error('Guarda padrão ausente: ' + name);
            return { id: b.id, count };
        });
        npc.guards = entries.flatMap(([name, count]) => Array(count).fill(name));
    }
    m.defaultGuardsV0946 = true;
    if (Store.ready && !Store.blocked) Store.save();
}
// Estoque semanal. Um catálogo compartilhado apenas durante a geração do lote.
function shopKind25(x){
 if(x.forgeRule)return x.forgeRule.service;
 if(x.perish24)return 'comida';
 if(x.category==='Acessórios')return x.accessory;
 if(x.category==='Consumíveis')return 'poção';
 return x.category;
}
const shopPlans25={
 'Ferreiro':['Armas','Armas','Armas','Armas','Armas','Armas','smith','armor'],
 'Alquimista':['poção','poção','poção','poção','poção','poção','magic','magic'],
 'Armeiro':['Armaduras','Armaduras','Armaduras','Armaduras','Escudos','Escudos','Elmo ou chapéu','armor'],
 'Mercador arcano':['magic','magic','magic','armor','armor','poção','Anel','Colar'],
 'Comerciante geral':['Anel','Anel','Anel','Colar','Colar','Colar','jewel','jewel']
};
function weeklyPool25(){
 const pool=new Map();
 for(const r of RARITIES){
  const sources=chestChoices25(r,'mixed');
  if(r==='Comum')sources.push(...BAG_BASIC_MODELS.filter(x=>x.perish24&&!perishSpoiled24(x)||x.category==='Utilidades'&&['Corda','Tocha','Chave'].includes(x.name)));
  for(const x of sources){
   if(x.uniqueArtifact||x.legendaryKey||x.treasureSack||isHiddenLegendaryTreasure(x)||perishSpoiled24(x))continue;
   const kind=shopKind25(x);
   if(!pool.has(kind))pool.set(kind,RARITIES.map(()=>[]));
   pool.get(kind)[RARITIES.indexOf(r)].push(x);
  }
 }
 return pool;
}
function shopBatch25(n,pool){
 const plan=shopPlans25[n.type]||shopPlans25['Comerciante geral'];
 const rest=[...pool.keys()].filter(k=>!plan.includes(k));
 const slots=plan.slice();
 while(slots.length<14&&rest.length)slots.push(rest.splice(chestRand(rest.length),1)[0]);
 const stock=[],prices={},used=new Set(),names=[];
 for(let i=0;i<14;i++){
  const available=k=>pool.has(k)&&pool.get(k).some(row=>row.some(x=>!used.has(modelNameKey(x.name))));
  let kind=slots[i];
  if(!available(kind))kind=chestPick([...new Set(plan)].filter(available))||chestPick([...pool.keys()].filter(available));
  const rows=pool.get(kind).map(row=>row.filter(x=>!used.has(modelNameKey(x.name))));
  const weights=rows.map((row,j)=>row.length?[40,30,20,9,1][j]:0);
  let draw=chestRand(weights.reduce((a,b)=>a+b,0));
  const tier=weights.findIndex(w=>(draw-=w)<0);
  const source=chestPick(rows[tier]);
  const x=chestRollItem(RARITIES[tier],names,null,[source]).item;
  x.quantity=stackable(x)?1+chestRand(Math.max(1,6-tier)):1;
  delete x.expires24;
  const sell=marketShelfPrice(x);
  prices[x.id]={sell,buy:coinSplit(coinTotal(sell)/2n)};
  used.add(modelNameKey(source.name));names.push(x.name);stock.push(x);
 }
 return {stock,prices};
}
function shopPolicy25(n){
 const initial=MARKET_START_CASH[n?.name]||[100,0,0];
 const cfg=n?.policy25;
 if(cfg&&Array.isArray(cfg.reserve)&&validMoney(cfg.reserve)&&[cfg.loss,cfg.gain].every(x=>Number.isInteger(x)&&x>=0&&x<=100))return cfg;
 return {reserve:coinSplit(coinTotal(initial)/4n),loss:15,gain:20};
}
function shopCash25(n,weeks){
 const cfg=shopPolicy25(n),floor=coinTotal(cfg.reserve),max=BigInt(Number.MAX_SAFE_INTEGER)*10000n+9999n;
 let v=coinTotal(coinsOf(n));
 for(let i=0;i<weeks;i++){
  if(v===0n)v=floor||10000n;
  else if(v<floor){
   const inc=floor*BigInt(5+chestRand(16))/100n;
   v+=inc||1n;
  }else{
   const pct=chestRand(cfg.loss+cfg.gain+1)-cfg.loss;
   v+=v*BigInt(pct)/100n;
   if(v<floor)v=floor;
  }
  if(v>max)v=max;
 }
 return coinSplit(v);
}
function shopCycle25(m,to,from=to){
 const target=Math.floor(to/7);
 let pool,changed=false;
 for(const n of m.npcs){
  const first=!Number.isSafeInteger(n.week25);
  if(n.stock?.some(x=>x?.category==='Materiais'||x?.alchemy25)){
    const fresh=shopBatch25(n,pool??=weeklyPool25());
    n.stock=n.stock.map(v=>{
     if(v?.category!=='Materiais'&&!v?.alchemy25)return v;
     const next=fresh.stock.shift();if(!next)return null;n.prices??={};n.prices[next.id]=fresh.prices[next.id];changed=true;return next
    })
  }
  const previous=first?Math.floor(from/7):n.week25;
  if(!first&&target<=previous)continue;
  const weeks=Math.max(0,target-previous);
  const batch=shopBatch25(n,pool??=weeklyPool25());
  // Itens únicos entregues por jogadores não somem com o estoque comum.
  const imported=first&&!weeks&&!fixedMerchant(n)&&n.stock?.some(Boolean);
  if(imported){
   const saved=n.stock.filter(v=>v&&v.category!=='Materiais'&&!v.alchemy25),taken=new Set(saved.map(x=>x.name));
   batch.stock=saved.concat(batch.stock.filter(x=>!taken.has(x.name)).slice(0,Math.max(0,14-saved.length)));
   batch.prices=Object.fromEntries(batch.stock.map(x=>[x.id,n.prices[x.id]||batch.prices[x.id]||{sell:marketShelfPrice(x),buy:coinSplit(coinTotal(marketShelfPrice(x))/2n)}]));
  }
  const keep=imported?[]:(n.stock||[]).filter(x=>x&&(x.legendaryKey||x.uniqueArtifact||isHiddenLegendaryTreasure(x)));
  for(const x of keep){batch.stock.push(x);batch.prices[x.id]=n.prices[x.id]||{buy:[0,0,0],sell:[0,0,0]}}
  const coins=weeks?shopCash25(n,weeks):coinsOf(n);
  Object.assign(n,batch,{coins,week25:target,policy25:shopPolicy25(n)});changed=true;
 }
 return changed;
}
function marketSeedDefaults(){
 const m=market();
 marketSeedGuardsV0946(m);
 if(shopCycle25(m,perishDay24())&&Store.ready&&!Store.blocked)Store.save();
}
function shopFields25(n){
 const cfg=shopPolicy25(n);
 return `<fieldset class="weekly25"><legend>Renovação semanal</legend><strong>Reserva mínima</strong>${moneyFields('reserve',cfg.reserve)}<div class="weeklyRates25">${field('Queda máxima (%)','weekLoss',cfg.loss,'number','min="0" max="100" required step="1"')}${field('Alta máxima (%)','weekGain',cfg.gain,'number','min="0" max="100" required step="1"')}</div></fieldset>`;
}
function readShopPolicy25(f){
 const reserve=readMoney(f,'reserve'),loss=+f.elements.weekLoss.value,gain=+f.elements.weekGain.value;
 if(!validMoney(reserve)||![loss,gain].every(x=>Number.isInteger(x)&&x>=0&&x<=100))throw Error('Confira a reserva e os percentuais.');
 return {reserve:coinSplit(coinTotal(reserve)),loss,gain};
}
function marketShelfLibrary(id, slot, category='Armas') {
    const tabs = CATEGORIES.filter(k=>k!=='Materiais').map(k=>`<button type="button" data-mk="shelf-category" data-id="${esc(id)}" data-i="${slot}" data-category="${esc(k)}" class="${k===category?'selected':''}">${esc(k)}</button>`).join('');
    const models = bagLibEntries(category).filter(({item}) => !(item.category === 'Utilidades' && item.name === 'Aljava'));
    mkOpen(`<h2>Biblioteca de itens · Estoque</h2><div class="baglib-tabs">${tabs}</div><div class="baglib-grid market-shelf-library">${models.map(({item},i)=>`<button type="button" class="baglib-tile" style="--rar:${RAR_COLORS[RARITIES.indexOf(item.rarity)] || RAR_COLORS[0]}" data-mk="shelf-pick" data-id="${esc(id)}" data-i="${slot}" data-category="${esc(category)}" data-model="${i}">${imageMarkup(item)}<span>${esc(item.name)}</span></button>`).join('')}</div>${mkBack}`);
}
function oldMarketShelfPrice23(x) {
    if(['Armas','Armaduras','Escudos'].includes(x.category)){
        const base=BAG_BASIC_MODELS.find(m=>m.category===x.category&&m.name===x.name&&m.rarity===x.rarity);
        const entry=base&&Object.values(MARKET_SEED).flat().find(v=>v[0]===x.name);
        if(entry)return entry.slice(1);
    }
    const nm = String(x.name || '').toLowerCase();
    if (nm.includes('poção')) return nm.includes('grande') ? [1,20,0] : nm.includes('média') ? [0,45,0] : [0,15,0];
    if (x.category === 'Armas') return [1,0,0];
    if (x.category === 'Armaduras') return [2,0,0];
    if (x.category === 'Escudos') return [0,25,0];
    if (x.category === 'Consumíveis' || x.category === 'Utilidades') return [0,2,0];
    return [0,20,0];
}
function marketShelfPrice(x) {
 if(x.alchemy25)return coinSplit(BigInt(alValue[x.alchemy25])*10000n);
 if(alRaw(x)>=0&&!Number.isSafeInteger(x.price25))return coinSplit(BigInt(alValue[alRaw(x)])*10000n);
 const i=Math.max(0,Math.min(4,RARITIES.indexOf(x.rarity)));
 if(x.category==='Materiais')return coinSplit(BigInt(Number.isSafeInteger(x.price25)&&x.price25>=0?x.price25:matPrices25[i]));
 const price=(arr)=>arr[i];
 let silver=2;
 const r=x.forgeRule;
 if(isHiddenLegendaryTreasure(x)||perishSpoiled24(x))return [0,0,0];
 if(r){silver=({smith:[100,250,500],armor:[100,200,400],magic:[150,300,600],jewel:[25,25,25]}[r.service]||[2,2,2])[Math.max(0,i-2)];}
 else if(x.category==='Armas')silver=price(({Leve:[80,160,320,640,1280],Média:[150,300,600,1200,2400],Pesada:[200,400,800,1600,3200]})[family21(x)]);
 else if(x.category==='Armaduras')silver=price(({Vestimenta:[50,100,200,400,800],Leve:[60,150,300,600,1200],Média:[150,350,800,1600,3200],Pesada:[350,700,1400,2800,5600]})[x.armorType]||[150,350,800,1600,3200]);
 else if(x.category==='Escudos')silver=price([x.ca>=2?125:50,250,500,1000,2000]);
 else if(x.category==='Acessórios')silver=price(({'Anel':[20,50,200,400,800],'Colar':[20,50,200,400,800],'Botas':[60,120,240,480,960],'Capa':[40,80,160,320,640],'Elmo ou chapéu':[80,160,320,640,1280]})[x.accessory]||[20,50,200,400,800]);
 else {
  const nm=String(x.art||x.name||'').toLowerCase();
  if(nm.includes('poção')){
   const sizes=nm.includes('verde')?[30,85,180]:[15,45,120];
   silver=sizes[nm.includes('grande')?2:nm.includes('média')?1:0]*[1,1.5,2,3,4][i];
  }else{
   const entry=Object.values(MARKET_SEED).flat().find(v=>v[0]===x.name);
   if(entry)return ['Pão','Carne','Tocha'].includes(x.name)?entry.slice(1):coinSplit(coinTotal(entry.slice(1))*10n);
  }
 }
 silver+=100*forgeLevel(x);
 if(x.forgeRune)silver+=({Raro:100,Épico:200,Lendário:400}[x.forgeRune.rarity]||100);
 if(x.forgeSpell)silver+=({Raro:150,Épico:300,Lendário:600}[x.forgeSpellRarity||x.forgeSpell.rarity]||150);
 silver+=[0,25,100,225][steps815(x).length];
 return coinSplit(BigInt(Math.round(silver*1000)));
}
function migrateMarket23(m){
 if(m.economy23)return;
 for(const n of m.npcs){
  if(!fixedMerchant(n))continue;
  for(const x of n.stock||[]){
   if(!x)continue;
   const p=n.prices?.[x.id]; if(!p)continue;
   const entry=Object.values(MARKET_SEED).flat().find(v=>v[0]===x.name);
   const old=coinTotal(entry?entry.slice(1):oldMarketShelfPrice23(x));
   const sell=marketShelfPrice(x);
   if(coinTotal(p.sell||[0,0,0])===old)p.sell=sell;
   if(coinTotal(p.buy||[0,0,0])===old/2n)p.buy=coinSplit(coinTotal(sell)/2n);
  }
  if(n.name==='Elson Vespúcio'&&!n.stock[8]){
   const x=libTemplate('equipment',BAG_BASIC_MODELS.find(x=>x.name==='Anel de rubi'));
   x.id=itemId();x.quantity=1;n.stock[8]=x;
   n.prices[x.id]={sell:marketShelfPrice(x),buy:coinSplit(coinTotal(marketShelfPrice(x))/2n)};
  }
 }
 m.economy23=true;
 if(Store.ready&&!Store.blocked)Store.save();
}
function marketMoneyEdit(id) {
    const n = market().npcs.find(x => x.id === id);
    if (!n) return;
    mkOpen(`<h2>Moedas e guardas · ${esc(n.name)}</h2><form id="marketCash" data-id="${esc(id)}">${moneyFields('cash',coinsOf(n))}${shopFields25(n)}${guardFields(n)}<button type="submit">Salvar dinheiro e guardas</button></form>${mkBack}`);
}

function fitCounter25(){
 const line=document.querySelector('#travelWindow .shop25 .merchant-stock');
 if(!line||!line.clientWidth)return;
 const count=Math.min(14,Math.max(1,Math.floor((line.clientWidth+5)/44)));
 line.style.setProperty('--count',count);
 const more=line.parentElement.querySelector('.reserve25');
 const slots=Array.from(line.children);
 slots.forEach((el,i)=>el.style.display=i<count?'':'none');
 const rest=slots.slice(count).filter(el=>el.hasAttribute('data-market-stock')).length;
 more.hidden=!rest;more.textContent='+'+rest;
}

function cash25(p){
 return '<span class="cash25" aria-label="'+esc(moneyText(coinsOf(p)))+'">'+coinsOf(p).map((v,i)=>'<span><img alt="'+moneyNames[i]+'" src="assets/images/'+['beaceba8a79b8bd64ebc71c3','5a5405fd7fd92c6bf69f9c36','988dba89541f904a9c08271c'][i]+'.webp">'+v+'</span>').join('')+'</span>'
}
function saleUnit25(n,x){return n.prices?.[x.id]?.buy||coinSplit(coinTotal(marketShelfPrice(x))/2n)}
function saleWindow25(n,playerKey=marketKey(c())){
 const seller=marketFind(playerKey);
 if(!seller?.marketId||!n||n.id!==marketNpc||!travelAllowed(3))return;
 const list=bag(seller).map((x,i)=>({x,i})).filter(({x,i})=>x&&i<Rules.capacity(seller));
 const art=safeArt(n.photo)||seasonalArt241(bregMerchantArt[n.name])||merchantPortraits[n.type];
 mkOpen(`<h2>Vender a ${esc(n.name)}</h2><div class="sell25">
 <div class="parties25"><div><select aria-label="Vendedor" id="seller25">${state.characters.map(p=>`<option value="${esc(marketKey(p))}" ${p===seller?'selected':''}>${esc(p.name)}</option>`).join('')}</select>${cash25(seller)}</div><div><strong>${esc(n.name)}</strong>${cash25(n)}</div></div>
 <div class="goods25">${list.map(({x,i})=>`<button type="button" data-sale25="${i}" style="--rim:${RAR_COLORS[RARITIES.indexOf(x.rarity)]||'#bc9759'}" ${perishSpoiled24(x)?'disabled':''}>${imageMarkup(x)}<span>${esc(itemName813(x))}${x.quantity>1?' ×'+x.quantity:''}</span><small>${perishSpoiled24(x)?'Estragado':esc(moneyText(saleUnit25(n,x)))}</small></button>`).join('')||'<p>Mochila vazia.</p>'}</div>
 <div class="sellFoot25"><strong id="quote25" role="status">Escolha um item</strong><label hidden>Qtd. <input type="number" min="1" step="1" value="1" required></label><button type="button" disabled id="offer25">Negociar</button></div></div>${mkBack}`);
 marketDialog.style.setProperty('--sellArt25','url("'+new URL(art,document.baseURI).href.replace(/["\\\n\r]/g,'')+'")');
 marketDialog.style.setProperty('--sellY25',({'Massamune':'10%','Hyn Paracelso':'8%','Filippa Uffberth':'0%','Elson Vespúcio':'11%'})[n.name]||'12%');
 const qty=marketDialog.querySelector('.sellFoot25 input'),offer=$('offer25'),quote=$('quote25');
 $('seller25').onchange=e=>saleWindow25(n,e.target.value);
 let selected=null;
 function price(){
  const x=selected.x;
  offer.disabled=!qty.checkValidity();
  if(offer.disabled){quote.textContent='Quantidade inválida.';return}
  try{const total=coinTotal(saleUnit25(n,x))*BigInt(qty.value);
   quote.textContent=moneyText(coinSplit(total))+(total>coinTotal(coinsOf(n))?' · Saldo insuficiente':'');
  }catch{offer.disabled=true;quote.textContent='Valor inválido.'}
 }
 qty.oninput=price;
 for(const btn of marketDialog.querySelectorAll('[data-sale25]'))btn.onclick=()=>{
   selected=list.find(t=>t.i===Number(btn.dataset.sale25));
   marketDialog.querySelector('.goods25 .selected')?.classList.remove('selected');btn.classList.add('selected');
   qty.value=1;qty.max=stackable(selected.x)?selected.x.quantity:1;qty.parentElement.hidden=+qty.max===1;price();
 };
 offer.onclick=()=>{
   if(!selected||!qty.reportValidity()||bag(seller)[selected.i]?.id!==selected.x.id)return;
   const count=qty.value;
   tradeForm(marketKey(n),null,-1,selected.i,seller);
   const q=$('marketTrade')?.elements['aq'+selected.i];
   if(q){q.value=count;q.dispatchEvent(new Event('input',{bubbles:true}))}
 };
}



let pair25=[];
const dealCoinArt25=['beaceba8a79b8bd64ebc71c3','5a5405fd7fd92c6bf69f9c36','988dba89541f904a9c08271c'];
function dealPanel25(){
 const people=state.characters;
 const art='<img class="dealArt" src="assets/images/market_deal_25.webp" alt="">';
 if(people.length<2)return '<div class="deal25 dealCompact">'+art+'<p>São necessários dois personagens para negociar.</p></div>';
 const a=people.find(x=>marketKey(x)===pair25[0])||people[state.active]||people[0];
 const b=people.find(x=>x!==a&&marketKey(x)===pair25[1])||people.find(x=>x!==a);
 pair25=[marketKey(a),marketKey(b)];tradeDraft={a:pair25[0],b:pair25[1]};
 function side(p,k,index){
 const choices=people.map(x=>`<option value="${esc(marketKey(x))}" ${x===p?'selected':''}>${esc(x.name)}</option>`).join('');
 return `<section class="dealSide25" data-side="${k}">
  <div class="dealIdentity25">
   <div class="dealPortrait25" title="Escolher personagem"><span class="dealName25">${esc(p.name)} ▾</span><img src="${safeArt(p.photo)||racePortrait(p.race,p.sex)}" alt=""><select aria-label="Personagem ${index+1}" data-party="${index}">${choices}</select></div>
   <label class="dealAccept"><input type="checkbox" name="accept${k.toUpperCase()}"><span data-accept-label="${k}">Aceitar</span></label>
  </div>
  <div class="dealOffer25"><div class="dealSlots25" data-side="${k}" aria-label="Itens oferecidos por ${esc(p.name)}"></div>
   <div class="coinOffer25">${dealCoinArt25.map((src,i)=>`<label title="${moneyNames[i]} · Saldo: ${coinsOf(p)[i]}"><img src="assets/images/${src}.webp" alt="${moneyNames[i]}"><input type="number" name="${k}Money${i}" value="0" min="0" max="${Number.MAX_SAFE_INTEGER}" step="1" required aria-label="${moneyNames[i]} oferecido por ${esc(p.name)}"></label>`).join('')}</div>
  </div></section>`;
 }
 return `<form class="deal25 dealCompact" id="marketTrade">${art}
 <div class="dealBottom25">${side(a,'a',0)}<div class="dealCenter25"><button class="dealConfirm25" type="submit" disabled title="Concluir negociação" aria-label="Concluir negociação"><img src="assets/images/deal_confirm_25.webp" alt=""></button><button class="dealDice25" type="button" data-mk="roll-price" title="Sortear valor" aria-label="Sortear valor"><img src="assets/images/menu_dados.png" alt=""></button><small id="tradePriceNote"></small></div>${side(b,'b',1)}</div>
 <dialog class="dealPicker25"></dialog></form>`;
}
function dealTile25(x,q,action){
 return `<button type="button" class="dealSlot25 ${x?'has-item':''}" ${action} ${x?`style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)]||RAR_COLORS[0]}" title="${esc(itemName813(x)+' · '+itemDetails(x))}" aria-label="${esc(itemName813(x))}"`:'title="Adicionar item" aria-label="Adicionar item"'}>${x?imageMarkup(x)+(q>1?`<span class="dealQty25">${q}</span>`:''):'<span>+</span>'}</button>`;
}
function dealOfferGrid25(f,k){
 const p=marketFind(tradeDraft[k]),list=f.dealOffers[k],items=marketSlots(p);
 const over=list.length>=10;
 const tiles=list.slice(0,over?9:10).map(o=>dealTile25(items[o.i],o.q,`data-offer-party="${k}" data-offer-index="${o.i}"`));
 while(tiles.length<10)tiles.push(over&&tiles.length===9?`<button type="button" class="dealSlot25 dealMore25" data-offer-party="${k}" title="Ver / adicionar itens">+${list.length-9}</button>`:dealTile25(null,0,`data-offer-party="${k}"`));
 f.querySelector('.dealSlots25[data-side="'+k+'"]').innerHTML=tiles.join('');
}
function resetDeal25(f){
 f.elements.acceptA.checked=f.elements.acceptB.checked=false;
 f.querySelector('#tradePriceNote').textContent='';
}
function updateDealCompact(f){
 if(!f.dealOffers)return;
 for(const k of ['a','b']){
  const checked=f.elements['accept'+k.toUpperCase()].checked;
  f.querySelector('[data-accept-label="'+k+'"]').textContent=checked?'Aceito':'Aceitar';
 }
 const amounts=['a','b'].map(k=>readMoney(f,k+'Money'));
 const ready=amounts.every(validMoney)&& (f.dealOffers.a.length||f.dealOffers.b.length||amounts.flat().some(Boolean));
 f.querySelector('.dealConfirm25').disabled=!(ready&&f.elements.acceptA.checked&&f.elements.acceptB.checked);
}
function setDealOffer25(f,k,i,q){
 const p=marketFind(tradeDraft[k]),x=marketSlots(p)[i];
 if(!x||i>=Rules.capacity(p)||!Number.isSafeInteger(q)||q<0||q>(stackable(x)?x.quantity:1))return false;
 const list=f.dealOffers[k],j=list.findIndex(o=>o.i===i);
 if(j>=0){if(q>0)list[j]={i,q,id:x.id};else list.splice(j,1)}
 else if(q>0)list.push({i,q,id:x.id});
 resetDeal25(f);dealOfferGrid25(f,k);updateDealCompact(f);return true;
}
function openDealPicker25(f,k,index){
 const p=marketFind(tradeDraft[k]),items=marketSlots(p),dlg=f.querySelector('.dealPicker25');
 if(!p||!dlg)return;
 function draw(selected){
 const x=items[selected],offered=f.dealOffers[k].find(o=>o.i===selected),max=x?(stackable(x)?x.quantity:1):1;
 dlg.innerHTML=`<div class="dealPickerHead25"><h2>Mochila · ${esc(p.name)}</h2><button type="button" class="dealPickerClose25" aria-label="Fechar">×</button></div>
 <div class="dealPickGrid25">${items.map((it,i)=>it&&i<Rules.capacity(p)?`<div class="dealPickEntry25 ${selected===i?'selected':''}">${dealTile25(it,it.quantity,`data-pick-index="${i}"`)}<span>${esc(itemName813(it))}</span>${f.dealOffers[k].some(o=>o.i===i)?'<small>Na oferta</small>':''}</div>`:'').join('')||'<p>Mochila vazia.</p>'}</div>
 <div class="dealPickFooter25">${x?`<strong>${esc(itemName813(x))}</strong><label>Quantidade <input type="number" class="dealPickQty25" min="1" max="${max}" step="1" value="${offered?.q||1}"></label>${offered?'<button type="button" data-pick-remove>Retirar</button>':''}<button type="button" data-pick-apply>${offered?'Alterar':'Adicionar'}</button>`:'<span>Escolha um item.</span>'}</div>`;
 dlg.querySelector('.dealPickerClose25').onclick=()=>dlg.close();
 dlg.querySelectorAll('[data-pick-index]').forEach(btn=>btn.onclick=()=>draw(+btn.dataset.pickIndex));
 const apply=dlg.querySelector('[data-pick-apply]'),remove=dlg.querySelector('[data-pick-remove]');
 if(apply)apply.onclick=()=>{const q=dlg.querySelector('.dealPickQty25');if(q.reportValidity()&&setDealOffer25(f,k,selected,Number(q.value)))dlg.close()};
 if(remove)remove.onclick=()=>{if(setDealOffer25(f,k,selected,0))dlg.close()};
 }
 draw(index);dlg.onclose=()=>{dlg.innerHTML=''};if(!dlg.open)dlg.showModal();
}
function bindDeal25(){
 const f=document.querySelector('#content .dealCompact#marketTrade');if(!f)return;
 const draft=tradeDraft;
 f.dealOffers={a:[],b:[]};
 for(const k of ['a','b'])dealOfferGrid25(f,k);
 for(const sel of f.querySelectorAll('[data-party]'))sel.onchange=()=>{
 const i=Number(sel.dataset.party);if(sel.value===pair25[1-i])pair25.reverse();else pair25[i]=sel.value;renderTab()};
 f.addEventListener('click',e=>{const btn=e.target.closest('[data-offer-party]');if(btn)openDealPicker25(f,btn.dataset.offerParty,btn.hasAttribute('data-offer-index')?+btn.dataset.offerIndex:-1)});
 f.oninput=e=>{if(/^[ab]Money[012]$/.test(e.target.name))resetDeal25(f);updateDealCompact(f)};
 f.onchange=e=>{if(/^[ab]Money[012]$/.test(e.target.name))resetDeal25(f);updateDealCompact(f)};
 f.onsubmit=e=>{
 e.preventDefault();if(!f.isConnected||draft!==tradeDraft||!f.elements.acceptA.checked||!f.elements.acceptB.checked||!f.checkValidity()||f.querySelector('.dealConfirm25').disabled)return;
 const a=marketFind(draft.a),b=marketFind(draft.b);
 if(a&&b&&exchangeMarket({...draft,itemsA:tradeSelection(f,a,'a'),itemsB:tradeSelection(f,b,'b'),moneyA:readMoney(f,'aMoney'),moneyB:readMoney(f,'bMoney')}))toast('Negociação concluída.');
 };
 updateDealCompact(f);
}

function marketPanel() {
    marketSeedDefaults();
    const m=market(),p=c(),has=state.characters.includes(p);
    if(marketView==='deal')return dealPanel25();
    requestAnimationFrame(marketFitLayout);
    if (!m.regions.includes(marketRegion)) marketRegion = 'Padrão';
    const regionNpcs = m.npcs.filter(x => (x.region || 'Padrão') === marketRegion);
    const n = regionNpcs.find(x => x.id === marketNpc) || regionNpcs[0];
    marketNpc = n?.id || '';
    if (marketView === 'npcs' && n && marketSpeechOwner !== n.id) marketSpeak(n,'entry');
    const tile = (x, attrs, label) => `<button type="button" class="slot ${x ? 'occupied' : ''}" ${attrs} ${x ? `style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}" aria-label="${esc(label || itemName813(x))}"` : `aria-label="${esc(label || 'Espaço vazio')}"`}>${x ? imageMarkup(x) + (stackable(x) ? `<span class="item-qty">${x.quantity}</span>` : '') + `<span class="market-slot-name">${esc(itemName813(x))}</span>` : '<span class="market-empty">+</span>'}</button>`;
    const shop=marketView==='npcs';
    const indices25=shop&&n?Array.from({length:Math.max(14,n.stock.length)},(_,i)=>i).sort((a,b)=>Number(!!n.stock[b])-Number(!!n.stock[a])):[];
    return `<div class="market-layout shop25"><section><div class="merchant-showcase"><div class="shopNav25"><div class="merchant-selector"><span class="merchant-strip-title">Região:</span><button type="button" class="selected region25" title="${esc(marketRegion)}"><span>${esc(marketRegion)}</span><select aria-label="Região" onchange="marketAction(this.selectedOptions[0])"><option selected disabled hidden>${esc(marketRegion)}</option>${m.regions.map(r=>`<option data-mk="region-select" data-region="${esc(r)}">${esc(r)}</option>`).join('')}</select></button><button type="button" data-mk="region-new" title="Nova região" aria-label="Criar região">+</button></div><div class="merchant-selector merchant-npc-tabs"><span class="merchant-strip-title">Comerciante:</span>${regionNpcs.map(x => `<button type="button" class="${x.id === n?.id ? 'selected' : ''}" data-mk="npc-select" data-id="${esc(x.id)}">${esc(itemName813(x))}</button>`).join('')}${marketRegion !== 'Padrão' ? '<button type="button" data-mk="npc-new" title="Novo comerciante" aria-label="Novo comerciante">+</button>' : ''}</div></div>${n ? `<div class="merchant-scene" data-market-current="${esc(n.id)}"><img class="merchant-shop-art" loading="eager" src="${safeArt(n.photo) || seasonalArt241(bregMerchantArt[n.name]) || merchantPortraits[n.type] || merchantPortraits.Ferreiro}" alt="${esc('Loja de ' + n.name)}"><button type="button" class="merchant-scene-name" data-mk="npc-money" data-id="${esc(n.id)}" title="Editar moedas e guardas">${esc(n.name)}</button>${forgeButton(n)}${!fixedMerchant(n) ? `<button type="button" class="merchant-edit-corner" data-mk="npc-edit" data-id="${esc(n.id)}" title="Editar comerciante">✎</button>` : ''}<div class="merchant-speech" aria-live="polite">${esc(marketSpeechOwner === n.id ? marketSpeech : '')}</div><div class="shelf25"><div class="shopTools25"><div class="wallet25">${has?'<strong>'+esc(p.name)+'</strong>'+cash25(p):''}</div><button data-mk="sell25" type="button" data-id="${esc(n.id)}" ${has?'':'disabled'}>Vender</button><button type="button" hidden class="reserve25" data-id="${esc(n.id)}" data-mk="reserve25" aria-label="Ver demais produtos"></button></div>
 <div class="market-grid merchant-stock">${indices25.map(i=>{
        const x = n?.stock[i];
        return tile(x, `data-mk="${x ? 'npc-product' : 'npc-item'}" data-id="${esc(n.id)}" data-i="${i}" ${x ? `data-market-stock="${i}"` : ''}`, x?.name || 'Cadastrar produto');
    }).join('')}</div></div></div>` : `<div class="merchant-scene-empty">Nenhum comerciante nesta região. Use + para adicionar.</div>`}</div>${m.incidents.some(i => i.status === 'pendente') ? `<button data-act="incidents">Confrontos pendentes (${m.incidents.filter(i => i.status === 'pendente').length})</button>` : ''}</section></div>`;
}

function merchantForm(n = null) {
    if (fixedMerchant(n)) return marketMoneyEdit(n.id);
    const t = n?.type || merchantTypes[0];
    mkOpen(`<h2>${n ? 'Editar' : 'Novo'} comerciante</h2><form id="marketMerchant" data-id="${n?.id || ''}">${selectField('Região', 'region', market().regions, n?.region || marketRegion)}${selectField('Aparência padrão', 'type', merchantTypes, t)}${field('Nome', 'name', n?.name || t, 'text', 'required maxlength="120"')}<div class="market-art-select"><img class="market-face" id="marketPortrait" src="${safeArt(n?.photo) || merchantPortraits[t]}" alt="Retrato do comerciante"><div class="market-art-actions"><label>Enviar imagem<input type="file" accept="image/*" name="photo"></label><button type="button" data-mk="choose-photo">Usar arte já existente</button><button type="button" data-mk="reset-photo">Usar retrato padrão</button></div></div></div>${moneyFields('cash', coinsOf(n || {}))}${shopFields25(n)}${guardFields(n)}<button type="submit">Salvar comerciante</button>${n && !fixedMerchant(n) ? `<button type="button" class="market-danger" data-mk="npc-delete" data-id="${esc(n.id)}">Excluir comerciante</button>` : ''}</form>${mkBack}`);
    marketDialog.dataset.photo = n?.photo || '';
}

function merchantOpen(id) {
    const n = marketFind('n:' + id);
    if (!n)
        return;
    marketNpc = id;
    marketView = 'npcs';
    tab = 3;
    mkClose();
    renderTab();
}

function merchantProduct(id, i) {
    const n = marketFind('n:' + id), x = n?.stock[i];
    if (!x)
        return;
    const has = state.characters.includes(c());
    mkOpen(`<h2>${esc(n.name)}</h2>${mkItem(x)}<small>Compra: ${moneyText(n.prices?.[x.id]?.buy)} · Venda: ${moneyText(n.prices?.[x.id]?.sell)}</small><div class="market-tools"><button data-mk="npc-price" data-id="${esc(id)}" data-i="${i}">Editar</button><button data-mk="npc-buy" data-id="${esc(id)}" data-i="${i}" ${has ? '' : 'disabled'}>Comprar</button><button data-mk="haggle" data-id="${esc(id)}" data-i="${i}" ${has ? '' : 'disabled'}>Pechinchar</button><button data-mk="steal" data-id="${esc(id)}" data-i="${i}" ${has ? '' : 'disabled'}>Roubar</button><button data-mk="npc-remove" data-id="${esc(id)}" data-i="${i}">Excluir</button></div>${mkBack}`);
}

function tradeRows(p, prefix, pre = -1) {
    const cards = marketSlots(p).map((x, i) => x ? `<div class="trade-card"><label class="trade-choice" aria-label="Oferecer ${esc(itemName813(x))}"><input type="checkbox" name="${prefix}pick${i}" ${i === pre ? 'checked' : ''}>${imageMarkup(x)}<span class="trade-count">×${x.quantity}</span><span class="trade-name" style="color:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}">${esc(itemName813(x))}</span></label><label class="trade-qty" ${x.quantity === 1 ? 'style="display:none"' : ''}>Qtd.<input type="number" name="${prefix}q${i}" value="1" min="1" max="${x.quantity}" step="1" required aria-label="Quantidade de ${esc(itemName813(x))}" data-item-id="${esc(x.id)}"></label></div>` : '').join('');
    return cards ? `<div class="trade-grid">${cards}</div>` : '<div class="trade-empty">Nenhum item disponível</div>';
}

function tradeCoins(prefix, price = [0, 0, 0], p) {
    return `<div class="trade-coins">${moneyNames.map((n, i) => `<label><span><i class="trade-coin-dot c${i}"></i>${n}</span><input type="number" name="${prefix}Money${i}" value="${price[i] || 0}" min="0" max="${Number.MAX_SAFE_INTEGER}" step="1" required aria-label="${n} oferecido por ${esc(p.name)}"></label>`).join('')}</div>`;
}

function tradeSide(p, prefix, price, pre = -1, l = null) {
    const photo = safeArt(p.photo) || (p.marketId ? racePortrait(p.race, p.sex) : merchantPortraits[p.type] || merchantPortraits.Ferreiro);
    return `<section class="trade-side"><div class="trade-person"><img src="${photo}" alt=""><div><h3>${esc(p.name)}</h3><small>Saldo: ${esc(moneyText(coinsOf(p)))}</small></div></div><div class="trade-label">Itens que oferece</div>${l ? `<div class="trade-reserved"><small>Item do anúncio (já incluído)</small>${mkItem(l.item)}<small>${esc(l.wanted || '')}</small></div>` : ''}${tradeRows(p, prefix, pre)}<div class="trade-pay"><div class="trade-label">Moedas que oferece</div>${tradeCoins(prefix, price, p)}<div class="trade-summary" data-summary="${prefix}"></div><label class="trade-accept"><input type="checkbox" name="accept${prefix.toUpperCase()}" required><span data-accept-label="${prefix}">Aceitar oferta</span></label></div></section>`;
}

function updateTradeView(f) {
    if(f.classList.contains("dealCompact"))return updateDealCompact(f);
    for (const prefix of ['a', 'b']) {
        const participant = marketFind(tradeDraft[prefix]);
        if (!participant)
            continue;
        const items = tradeSelection(f, participant, prefix), reserved = prefix === 'b' && tradeDraft.listing ? market().listings.find(x => x.id === tradeDraft.listing) : null;
        const names = items.map(x => marketSlots(participant)[x.i]?.name + ' ×' + x.q);
        if (reserved)
            names.unshift(reserved.item.name + ' ×' + reserved.item.quantity);
        const money = readMoney(f, prefix + 'Money');
        f.querySelector(`[data-summary="${prefix}"]`).textContent = (names.length ? names.join(', ') : 'Sem itens') + ' · ' + (money.some(Boolean) ? moneyText(money) : 'Sem moedas');
        f.querySelector(`[data-accept-label="${prefix}"]`).textContent = f.elements['accept' + prefix.toUpperCase()].checked ? 'Oferta aceita' : 'Aceitar oferta';
    }
    f.querySelector('[type=submit]').disabled = !(f.elements.acceptA.checked && f.elements.acceptB.checked);
}

function tradeForm(key, listing = null, pre = -1, sellSlot = -1, p = c()) {
    const  b = marketFind(key), l = listing && market().listings.find(x => x.id === listing);
    if (!b || p === b)
        return toast('Escolha outro participante.');
    tradeDraft = { a: marketKey(p), b: key, listing };
    const sale = sellSlot >= 0 && !b.marketId ? bag(p)[sellSlot] : null;
    const price = l?.price || (pre >= 0 ? b.prices?.[b.stock[pre]?.id]?.sell : null) || [0, 0, 0];
    const merchantBuys = sale ? saleUnit25(b,sale) : [0, 0, 0];
    mkOpen(`<h2 class="trade-title">${sale ? 'Vender ao mercador' : 'Negociação'}</h2><p class="trade-intro">A troca só acontece quando ambos aceitam.</p><form id="marketTrade"><div class="market-trade">${tradeSide(p, 'a', price, sellSlot)}${tradeSide(b, 'b', merchantBuys, pre, l)}</div><div class="trade-price-tools"><button type="button" data-mk="roll-price">🎲 Sortear valor</button><small id="tradePriceNote">Valor fixo + dados, ou somente dados.</small></div><div class="trade-footer"><small>Alterações na oferta cancelam os aceites.</small><div><button type="button" data-mk="close">Cancelar</button><button type="submit" disabled>Confirmar negociação</button></div></div></form>`);
    tradeDraft.auto23=!b.marketId&&!l&&(pre>=0||sale)?{payer: sale?'b':'a',side:sale?'a':'b',slot:sale?sellSlot:pre,unit:coinTotal(sale?merchantBuys:price)}:null;
    updateTradeView($('marketTrade'));
}

function tradeSelection(f, p, prefix) {
    if(f.classList.contains("dealCompact"))return (f.dealOffers?.[prefix]||[]).map(x=>({...x}));
    return marketSlots(p).flatMap((x, i) => f.elements[prefix + 'pick' + i]?.checked ? [{ i, q: Number(f.elements[prefix + 'q' + i].value), id: f.elements[prefix + 'q' + i].dataset.itemId }] : []);
}

function marketRoll(title, attr, callback, die = 20, count = 1) {
    if (!dieTypes.includes(die) || !Number.isInteger(count) || count < 1 || count > 40)
        return toast('Dados inválidos.');
    mkClose();
    openRoll();
    $('diceTitle').textContent = title;
    $('dicePick').hidden = true;
    $('diceClear').hidden = true;
    $('diceRoll').hidden = true;
    for (let i = 0; i < count; i++)
        appendDie(die);
    const n = tableDice.reduce((sum, x) => sum + x.n, 0), mod = Rules.mod(effectiveAttrs(c())[attr]);
    let done = false;
    const finish = () => {
        if (done)
            return;
        done = true;
        clearInterval(timer);
        $('diceDialog').removeEventListener('close', finish);
        callback(n, mod);
    };
    const timer = setInterval(() => {
        if (!diceBusy) {
            clearInterval(timer);
            const result = document.createElement('small');
            result.textContent = `${names[attr]} ${sign(mod)} · Total: ${n + mod}`;
            $('diceSummary').append(result);
            finish();
        }
    }, 60);
    $('diceDialog').addEventListener('close', finish, { once: true });
}

function masterDiceFields() {
    return `<div class="item-cols">${selectField('Dado definido pelo mestre', 'testDie', dieTypes.map(String), '20')}${field('Quantidade de dados', 'testCount', 1, 'number', 'min="1" max="40" step="1" required')}</div>`;
}

function haggleForm(id, i) {
    const n = marketFind('n:' + id), x = n?.stock[i];
    if (!x)
        return;
    mkOpen(`<h2>Pechinchar</h2>${mkItem(x)}<form id="marketHaggle" data-id="${esc(id)}">${masterDiceFields()}<small>O mestre define os dados. Soma dos dados + Carisma; o mestre interpreta o resultado e decide o preço.</small><button type="submit">Rolar</button></form>${mkBack}`);
}

function stealForm(id, i) {
    const n = marketFind('n:' + id), x = n?.stock[i];
    if (!x)
        return;
    if (arenaState())
        return toast('Encerre a batalha antes de tentar roubar.');
    if (!guardRoster(n).length)
        return toast('Associe ao menos um guarda do Bestiário ao comerciante.');
    mkOpen(`<h2>Tentar roubar</h2>${mkItem(x)}<form id="marketSteal" data-id="${id}" data-i="${i}">${field('Quantidade', 'quantity', 1, 'number', `min="1" max="${x.quantity}" step="1" required`)}${field('CD definida pelo mestre', 'dc', 15, 'number', 'min="0" step="1" required')}${masterDiceFields()}<small>Soma dos dados + Destreza. Empate é falha.</small><button type="submit">Tentar roubar</button></form>${mkBack}`);
}
marketDialog.addEventListener('input', e => {
    const f = e.target.closest('#marketTrade');
    if (!f)
        return;
    const a23=tradeDraft?.auto23;
    if(a23){
       if(e.target.name.startsWith(a23.payer+'Money'))tradeDraft.auto23=null;
       else if(e.target.name===a23.side+'q'+a23.slot||e.target.name===a23.side+'pick'+a23.slot){
          const q=Number(f.elements[a23.side+'q'+a23.slot].value);
          if(Number.isSafeInteger(q)&&q>=0){const v=coinSplit(a23.unit*BigInt(f.elements[a23.side+'pick'+a23.slot].checked?q:0));v.forEach((n,i)=>f.elements[a23.payer+'Money'+i].value=n);}
       }
    }
    if (!e.target.name.startsWith('accept')) {
        f.elements.acceptA.checked = false;
        f.elements.acceptB.checked = false;
    }
    updateTradeView(f);
});
marketDialog.addEventListener('change', e => {
    const f = e.target.closest('#marketMerchant');
    if (!f)
        return;
    if (e.target.name === 'type' && !marketDialog.dataset.photo)
        $('marketPortrait').src = merchantPortraits[e.target.value];
    if (e.target.name === 'photo' && e.target.files[0]) {
        const r = new FileReader();
        r.onload = () => {
            const im = new Image();
            im.onload = () => {
                if (!$('marketPortrait'))
                    return;
                const cv = document.createElement('canvas'), scale = Math.min(1, 256 / Math.max(im.width, im.height));
                cv.width = Math.max(1, Math.round(im.width * scale));
                cv.height = Math.max(1, Math.round(im.height * scale));
                cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
                marketDialog.dataset.photo = cv.toDataURL('image/webp', .8);
                $('marketPortrait').src = marketDialog.dataset.photo;
            };
            im.src = r.result;
        };
        r.readAsDataURL(e.target.files[0]);
    }
});
marketDialog.addEventListener('submit', e => {
    const f = e.target;
    e.preventDefault();
    const v = k => f.elements[k].value;
    let ok = false;
    if (f.id === 'marketRegionForm') {
        const name = v('regionName').trim();
        if (!name || name.length > 60 || market().regions.some(x => x.toLowerCase() === name.toLowerCase()))
            return toast('Digite um nome de região novo (até 60 caracteres).');
        ok = commitMarket(s => {s.market.regions.push(name);});
        if (ok) {marketRegion = name; marketNpc = ''; marketSpeechOwner = '';}
    }
    else if (f.id === 'marketCash') {
        const cash=readMoney(f,'cash');
        if (!validMoney(cash)) return toast('Moedas inválidas.');
        ok=commitMarket(s=>{
            const n=marketFind('n:'+f.dataset.id,s);
            if (!n) throw Error('Comerciante não encontrado.');
            const guards=readGuardFields(f);
            n.coins=coinSplit(coinTotal(cash));n.policy25=readShopPolicy25(f);
            n.guards=guards.flatMap(g=>Array(g.count).fill(guardAvailableBeasts().find(b=>b.id===g.id)?.name||'Guarda'));
            n.guardRefs=guards;
        });
    }
    else if (f.id === 'marketMerchant') {
        const cash = readMoney(f, 'cash'), name = v('name').trim();
        if (!name || !validMoney(cash))
            return;
        ok = commitMarket(s => {
            let n = s.market.npcs.find(x => x.id === f.dataset.id);
            if (!n) {
                n = { id: itemId(), stock: Array(9).fill(null), prices: {} };
                s.market.npcs.push(n);
            }
            Object.assign(n, {
                policy25:readShopPolicy25(f),region: v('region'), type: v('type'), name, photo: marketDialog.dataset.photo || '', coins: coinSplit(coinTotal(cash)), guards: readGuardFields(f).flatMap(g => Array(g.count).fill(guardAvailableBeasts().find(b => b.id === g.id)?.name || 'Guarda')), guardRefs: readGuardFields(f)
            });
        });
    }
    else if (f.id === 'marketTrade') {
        const a = marketFind(tradeDraft.a), b = marketFind(tradeDraft.b);
        if (!a || !b || !f.elements.acceptA.checked || !f.elements.acceptB.checked)
            return;
        const giving = tradeSelection(f,a,'a').length;
        const receiving = tradeSelection(f,b,'b').length;
        ok = exchangeMarket({ ...tradeDraft, itemsA: tradeSelection(f, a, 'a'), itemsB: tradeSelection(f, b, 'b'), moneyA: readMoney(f, 'aMoney'), moneyB: readMoney(f, 'bMoney') });
        if (ok && !b.marketId) marketSpeakById(b.id, receiving ? 'buy' : giving ? 'sell' : 'buy');
    }
    else if (f.id === 'marketPrices') {
        const id = f.dataset.id, i = +f.dataset.i, buy = readMoney(f, 'buy'), sell = readMoney(f, 'sell'), quantity = Number(f.elements.quantity.value);
        if (!validMoney(buy) || !validMoney(sell) || !Number.isSafeInteger(quantity) || quantity<1 || quantity>1000000)
            return;
        ok = commitMarket(s => {
            const n = marketFind('n:' + id, s), x = n.stock[i];
            if (!x)
                throw Error('Produto indisponível.');
            n.prices ||= {};
            x.quantity=quantity;
            n.prices[x.id] = { buy, sell };
        });
    }
    else if (f.id === 'marketHaggle') {
        const die = +v('testDie'), count = +v('testCount');
        const merchantId = f.dataset.id;
        marketRoll('Pechinchar', 5, (roll, mod) => {
            openSiteDialog({ title: 'Pechincha', message: `Dados ${roll} ${sign(mod)} = ${roll + mod}. O mestre decide o novo preço.` }).then(() => {
                const npc = market().npcs.find(x => x.id === merchantId);
                if (!npc) return;
                mkOpen(`<h2>Resposta de ${esc(npc.name)}</h2><p>O preço deve ser ajustado manualmente.</p><div class="market-tools"><button data-mk="haggle-result-yes" data-id="${esc(npc.id)}">Aceita</button><button data-mk="haggle-result-no" data-id="${esc(npc.id)}">Recusada</button></div>${mkBack}`);
            });
        }, die, count);
        return;
    }
    else if (f.id === 'marketSteal') {
        const id = f.dataset.id, i = +f.dataset.i, dc = +v('dc'), q = +v('quantity'), n = marketFind('n:' + id), x = n.stock[i], key = marketKey(c());
        if (!x || !Number.isSafeInteger(q) || q < 1 || q > x.quantity || !Number.isSafeInteger(dc) || dc < 0)
            return;
        if (arenaState() || !guardRoster(n).length)
            return toast('Configure os guardas e encerre a batalha anterior.');
        const probe = cloneItem(c());
        if (!marketRoom(probe, { ...cloneItem(x), quantity: q }))
            return toast('Mochila sem espaço.');
        marketRoll('Tentativa de roubo', 1, (die, mod) => {
            const success = die + mod > dc;
            const saved = commitMarket(s => {
                const player = marketFind(key, s), npc = marketFind('n:' + id, s);
                if (success) {
                    const item = takeMarketItem(npc, i, q, x.id);
                    if (!marketRoom(player, item))
                        throw Error('Mochila sem espaço.');
                }
                else
                    s.market.incidents.push({
                        id: itemId(), character: key, merchant: id, guards: npc.guards || [], guardRefs: guardRoster(npc).map(g => ({ id: g.b.id, count: g.count })), roll: die + mod, dc, status: 'pendente', at: new Date().toISOString()
                    });
                recordMarket(s, `${player.name}: roubo em ${npc.name} · ${die + mod} contra CD ${dc} · ${success ? 'sucesso' : 'descoberto'}`);
            });
            if (saved) {
                // Exibe a resposta do comerciante no resultado, antes da Arena.
                // O balão da loja sozinho fica encoberto pelos diálogos e pelo combate.
                const merchantReply = !success ? marketSpeakById(id, 'steal') : '';
                const finish = async () => {
                    const outcome = success
                        ? 'Item recebido.'
                        : `${n.name}: “${merchantReply}”\n\nOs guardas avançam. Prepare a iniciativa!`;
                    await openSiteDialog({
                        title: success ? 'Roubo bem-sucedido!' : 'Você foi descoberto!',
                        message: `Dados ${die} ${sign(mod)} = ${die + mod} · CD ${dc}.\n\n${outcome}`
                    });
                    if (!success)
                        guardEncounter(market().incidents.at(-1));
                };
                if ($('diceDialog').open)
                    $('diceDialog').addEventListener('close', finish, { once: true });
                else
                    finish();
            }
        }, +v('testDie'), +v('testCount'));
        return;
    }
    if (ok) {
        if (f.id === 'marketRegionForm') {marketView = 'npcs'; renderTab();}
        if (f.id === 'marketMerchant') {
            marketView = 'npcs';
            marketNpc = f.dataset.id || market().npcs.at(-1)?.id || '';
            marketRegion = market().npcs.find(x => x.id === marketNpc)?.region || 'Padrão';
            marketSpeechOwner = '';
            marketPage = 0;
            renderTab();
        }
        mkClose();
        toast('Mercado atualizado.');
    }
});
function marketAction(b) {
    const { mk: a, id, i } = b.dataset, n = id && marketFind('n:' + id);
    if(a==='sell25')return saleWindow25(n);
    if(a==='reserve25'){
 const rest=Array.from(document.querySelectorAll('.shop25 .merchant-stock [data-market-stock]')).filter(el=>el.style.display==='none');
 mkOpen('<h2>'+esc(n.name)+'</h2><div class="market-layout extra25"><div class="market-grid merchant-stock"></div></div>'+mkBack);
 for(const el of rest){const copy=el.cloneNode(true);copy.style.display='';marketDialog.querySelector('.extra25 .merchant-stock').append(copy)}
 return;
}
    if (a === 'forge') return openForge(n);
    if (a === 'close')
        return mkClose();
    if (a === 'roll-price')
        return openTradePrice();
    if (a === 'sell-item') {
        const item=bag(c())[Number(i)];
        if (!n || !item || item.id !== b.dataset.itemId)
            return toast('Selecione o item e o comerciante novamente.');
        return tradeForm('n:' + n.id, null, -1, Number(i));
    }
    if (a === 'npc-product') {marketSpeakById(id, 'product'); return merchantProduct(id, +i);}
    if (a === 'haggle-result-yes' || a === 'haggle-result-no') {
        // A decisão do mestre encerra a pechincha: não voltar à tela do dado.
        mkClose();
        if ($('diceDialog').open) $('diceDialog').close();
        marketSpeakById(id, a === 'haggle-result-yes' ? 'haggleYes' : 'haggleNo');
        return;
    }
    if (a === 'page-prev' || a === 'page-next') {
        marketPage += a === 'page-prev' ? -1 : 1;
        return renderTab();
    }
    if (a === 'history')
        return mkOpen(`<h2>Histórico</h2>${market().history.map(h => `<div class="market-card"><small>${esc(new Date(h.at).toLocaleString('pt-BR'))}</small>${esc(h.text)}</div>`).join('') || '<p>Nenhuma negociação registrada.</p>'}${mkBack}`);
    if (a === 'region-select') {
        if(b.parentElement?.tagName==='SELECT')b.parentElement.selectedIndex=0;
        if (b.dataset.region === marketRegion) {
            if (marketRegion !== 'Padrão') mkOpen(`<h2>Região: ${esc(marketRegion)}</h2><p>Excluir esta região e todos os comerciantes dela?</p><button type="button" class="market-danger" data-mk="region-delete" data-region="${esc(marketRegion)}">Excluir região</button>${mkBack}`);
            return;
        }
        marketRegion = b.dataset.region; marketNpc = ''; marketSpeechOwner = ''; marketSpeechVisible=false;
        renderTab(); return;
    }
    if (a === 'npc-select') {
        if (marketNpc === id) return;
        marketNpc = id; marketSpeechOwner = '';
        renderTab(); return;
    }
    if (a === 'region-new')
        return mkOpen('<h2>Nova região</h2><form id="marketRegionForm"><label>Nome da região<input name="regionName" maxlength="60" required placeholder="Ex.: Porto Velho"></label><button type="submit">Criar região</button></form>'+mkBack);
    if (a === 'region-delete') {
        const region = b.dataset.region;
        if (!region || region === 'Padrão') return;
        openSiteDialog({title:'Excluir região?',message:'Todos os comerciantes desta região e seus estoques serão excluídos. Essa ação não pode ser desfeita.',confirm:true,danger:true}).then(yes=>{
            if (!yes) return;
            if (commitMarket(s=>{s.market.npcs = s.market.npcs.filter(x=>x.region !== region);s.market.regions=s.market.regions.filter(r=>r!==region);})) {
                marketRegion='Padrão';marketNpc='';marketSpeechOwner='';mkClose();renderTab();
            }
        });
        return;
    }
    if (a === 'npc-delete') {
        if (!n || fixedMerchant(n)) return;
        openSiteDialog({title:'Excluir comerciante?',message:`Excluir ${n.name} e todos os seus produtos?`,confirm:true,danger:true}).then(yes=>{
            if (yes && commitMarket(s=>{s.market.npcs=s.market.npcs.filter(x=>x.id!==id);})) {
                marketNpc='';marketSpeechOwner='';mkClose();renderTab();
            }
        });
        return;
    }
    if (a === 'npc-money') return marketMoneyEdit(id);
    if (a === 'shelf-category') return marketShelfLibrary(id,+i,b.dataset.category);
    if (a === 'shelf-pick') {
        const selected = bagLibEntries(b.dataset.category)[Number(b.dataset.model)];
        if (!selected||selected.item.category==='Materiais'||selected.item.alchemy25)return;
        const item=libTemplate('equipment', selected.item);item.id=itemId();item.quantity=1;
        const price=marketShelfPrice(item);
        if (commitMarket(s=>{
            const npc=marketFind('n:'+id,s);
            if (!npc || npc.stock[+i]) throw Error('Espaço de produto indisponível.');
            while(npc.stock.length<=+i)npc.stock.push(null);npc.stock[+i]=item;npc.prices ||= {};
            npc.prices[item.id]={buy:coinSplit(coinTotal(price)/2n),sell:price};
        })) {mkClose();renderTab();}
        return;
    }
    if (a === 'npc-new')
        return merchantForm();
    if (a === 'npc-edit')
        return merchantForm(n);
    if (a === 'npc-open')
        return merchantOpen(id);
    if (a === 'choose-photo') {
        const portraits = Object.entries({...merchantPortraits,...MERCHANT_EXISTING_ARTS})
            .filter(([,src]) => safeArt(src))
            .map(([name,src]) => ({name,src,value:src}));
        openExistingArtPicker('Escolher retrato do comerciante', portraits, src => {
            if (!$('marketMerchant')) return;
            marketDialog.dataset.photo = src;
            $('marketPortrait').src = src;
        });
        return;
    }
    if (a === 'reset-photo') {
        marketDialog.dataset.photo = '';
        $('marketPortrait').src = merchantPortraits[$('marketMerchant').elements.type.value];
        return;
    }
    if (a === 'trade-npc')
        return tradeForm('n:' + id);
    if (a === 'npc-buy')
        return tradeForm('n:' + id, null, +i);
    if (a === 'npc-item') {
        return marketShelfLibrary(id,+i);
    }
    if (a === 'npc-price') {
        const x = n.stock[+i], p = n.prices?.[x.id] || {};
        return mkOpen(`<h2>Preços sugeridos · ${esc(x.name)}</h2><form id="marketPrices" data-id="${id}" data-i="${i}"><label>Quantidade disponível<input name="quantity" type="number" min="1" max="1000000" step="1" value="${x.quantity}" required></label><h3>Comerciante compra</h3>${moneyFields('buy', p.buy)}<h3>Comerciante vende</h3>${moneyFields('sell', p.sell)}<small>Valores negociáveis. Conversão automática de moedas.</small><button type="submit">Salvar preços</button></form>${mkBack}`);
    }
    if (a === 'npc-remove') {
        openSiteDialog({ title: 'Tem certeza?', message: 'Retirar este produto do estoque?', confirm: true, danger: true }).then(ok => {
            if (ok && commitMarket(s => {
                marketFind('n:' + id, s).stock[+i] = null;
            }))
                merchantOpen(id);
        });
        return;
    }
    if (a === 'steal')
        return stealForm(id, +i);
    if (a === 'haggle')
        return haggleForm(id, +i);
}
for (const target of [$('content'), $('tabs'), marketDialog])
    target.addEventListener('click', e => {
        const b = e.target.closest('[data-mk],[data-mk-view]');
        if (!b)
            return;
        if (b.dataset.mkView) {
            if(marketView==='npcs'&&b.dataset.mkView==='deal'){pair25=[];marketLeaveMerchant()}
            if (marketView !== 'npcs' && b.dataset.mkView === 'npcs') marketSpeechOwner = '';
            marketView = b.dataset.mkView;
            marketPage = 0;
            renderTab();
        }
        else
            marketAction(b);
    });
$('content').addEventListener('change', e => {
    if (e.target.id === 'marketNpc') {
        marketNpc = e.target.value;
        renderTab();
    }
});
itemDialog.addEventListener('close', () => {
    marketItemContext = null;
});
const priceDialog = document.createElement('dialog');
priceDialog.id = 'tradePriceDialog';
document.body.append(priceDialog);
function openTradePrice() {
    const f = $('marketTrade');
    if (!f || !tradeDraft)
        return;
    const a = marketFind(tradeDraft.a), b = marketFind(tradeDraft.b);
    if (!a || !b)
        return;
    const suggested = tradeSelection(f, a, 'a').length && !tradeSelection(f, b, 'b').length ? 'b' : 'a';
    priceDialog.innerHTML = `<h2>Sortear valor da negociação</h2><form id="tradePriceForm"><label>Quem paga?<select name="payer"><option value="a" ${suggested === 'a' ? 'selected' : ''}>${esc(a.name)}</option><option value="b" ${suggested === 'b' ? 'selected' : ''}>${esc(b.name)}</option></select></label><label>Moeda<select name="coin">${moneyNames.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select></label><label>Valor-base<input name="base" type="number" min="0" max="${Number.MAX_SAFE_INTEGER - 4000}" step="1" value="0" required></label><small>Use zero para um preço totalmente aleatório. O resultado substitui o valor oferecido na moeda selecionada, mantendo as outras moedas e os itens.</small><div class="trade-price-actions"><button type="button" id="cancelTradePrice">Cancelar</button><button type="submit">Abrir dados</button></div></form>`;
    priceDialog.showModal();
    priceDialog.querySelector('#cancelTradePrice').onclick = () => priceDialog.close();
}
priceDialog.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, base = Number(f.elements.base.value), coin = Number(f.elements.coin.value), payer = f.elements.payer.value, trade = $('marketTrade');
    if (!trade || !Number.isSafeInteger(base) || base < 0 || base > Number.MAX_SAFE_INTEGER - 4000 || ![0, 1, 2].includes(coin) || !['a', 'b'].includes(payer))
        return;
    priceDialog.close();
    openRoll();
    tradePriceRoll = { base, coin, payer, trade };
    $('diceTitle').textContent = 'Sortear valor · ' + moneyNames[coin];
    $('diceApplyPrice').hidden = false;
    $('diceApplyPrice').disabled = true;
    updateDiceSummary();
});
$('diceApplyPrice').onclick = () => {
    const r = tradePriceRoll;
    if (!r || diceBusy || !tableDice.length || tableDice.some(x => !x.done) || !r.trade.isConnected || $('marketTrade') !== r.trade)
        return;
    const total = tableDice.reduce((a, x) => a + x.n, 0), value = r.base + total;
    if (!Number.isSafeInteger(value) || value < 0)
        return;
    if(tradeDraft)tradeDraft.auto23=null;
    const f = r.trade, field = f.elements[r.payer + 'Money' + r.coin], payer = marketFind(tradeDraft[r.payer]);
    field.value = String(value);
    f.elements.acceptA.checked = false;
    f.elements.acceptB.checked = false;
    updateTradeView(f);
    const note = $('tradePriceNote');
    note.textContent = `${payer.name}: ${r.base} + ${total} = ${value} ${moneyNames[r.coin].toLowerCase()}` + ((!validMoney(readMoney(f, r.payer + 'Money')) || coinTotal(readMoney(f, r.payer + 'Money')) > coinTotal(coinsOf(payer))) ? ' · Saldo insuficiente; ajuste a oferta.' : '');
    $('diceDialog').close();
};
resourceSounds.kill = ["assets/audio/d2d3d112321a3b32ac2e6eaf.mp3"];
// ==============================================================================
// INIMIGOS DERROTADOS E MODO ACAMPAMENTO
// ==============================================================================
function killCount(p) {
    const n = Number(p.kills);
    return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

// Registros por personagem. Os totais antigos permanecem, sem atribuir
// retroativamente nome ou nível a abates não identificados.
function killHistoryOf(p){
    if(!Array.isArray(p.killHistory))p.killHistory=[];
    return p.killHistory;
}
function recordArenaDefeat(p,target){
    if(!p||!target)return;
    const opponent=arenaData(target);
    const name=String(opponent?.name||'Inimigo').trim().slice(0,120)||'Inimigo';
    const level=Math.max(1,Math.trunc(Number(opponent?.level)||1));
    const list=killHistoryOf(p),entry=list.find(r=>r.name===name&&r.level===level);
    if(entry)entry.count=Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Number(entry.count)||0)+1);
    else list.push({name,level,count:1});
    p.kills=killCount(p)+1;
}
function killHistoryMarkup(p){
    const rows=killHistoryOf(p).filter(r=>r&&typeof r.name==='string'&&Number.isSafeInteger(r.level)&&r.level>0&&Number.isSafeInteger(r.count)&&r.count>0)
      .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'pt-BR')||a.level-b.level);
    const known=rows.reduce((n,r)=>n+r.count,0);
    const legacy=Math.max(0,killCount(p)-known);
    return `<section class="kill-history" aria-label="Histórico de inimigos derrotados"><h3>Histórico da Arena</h3>${rows.length?`<div class="kill-history-list">${rows.map(r=>`<div class="kill-history-row"><span><strong>${esc(r.name)}</strong><small>Nível ${r.level}</small></span><b>${r.count} ${r.count===1?'derrotado':'derrotados'}</b></div>`).join('')}</div>`:'<p>As próximas derrotas na Arena aparecerão aqui com nome e nível.</p>'}${legacy?`<small>${legacy} abate(s) do contador sem nome/nível registrados (anteriores ou ajustes manuais).</small>`:''}</section>`;
}
function manageKills() {
    const p = c();
    if (!state.characters.includes(p))
        return;
    const dlg = $('killDialog');
    if (dlg.open)
        return;
    const src = $('killsControl').querySelector('img').src;
    dlg.innerHTML = `<form id="killForm"><h2>Inimigos derrotados</h2><img class="kill-preview" src="${src}" alt=""><small>Total de abates</small><strong class="kill-current" aria-live="polite">${killCount(p)}</strong>${killHistoryMarkup(p)}<label>Quantidade<input name="amount" type="number" min="1" max="${Number.MAX_SAFE_INTEGER}" step="1" value="1" required></label><div class="kill-controls"><button type="button" data-kill-change="1">+ Adicionar</button><button type="button" data-kill-change="-1">− Retirar</button></div><small id="killFeedback" aria-live="polite"></small><button type="button" id="killClose">Fechar</button></form>`;
    const f = $('killForm'), input = f.elements.amount, notify = $('killFeedback');
    const refresh = () => {
        const v = Number(input.value), n = killCount(p), valid = input.value !== '' && Number.isSafeInteger(v) && v > 0;
        f.querySelector('[data-kill-change="1"]').disabled = !valid || !Number.isSafeInteger(n + v);
        f.querySelector('[data-kill-change="-1"]').disabled = !valid || v > n;
        f.querySelector('.kill-current').textContent = n;
        const history=f.querySelector('.kill-history');
        if(history)history.outerHTML=killHistoryMarkup(p);
    };
    input.oninput = refresh;
    f.onsubmit = e => e.preventDefault();
    f.onclick = e => {
        const b = e.target.closest('[data-kill-change]');
        if (!b || b.disabled || c() !== p)
            return;
        const v = Number(input.value), delta = Number(b.dataset.killChange), next = killCount(p) + v * delta;
        if (!Number.isSafeInteger(v) || v <= 0 || !Number.isSafeInteger(next) || next < 0)
            return;
        const before = p.kills;
        p.kills = next;
        try {
            Store.save();
        }
        catch (err) {
            p.kills = before;
            notify.textContent = 'Não foi possível salvar a alteração.';
            return;
        }
        render();
        if (delta === 1)
            playResourceSound('kill');
        notify.textContent = 'Contador atualizado.';
        refresh();
    };
    $('killClose').onclick = () => dlg.close();
    refresh();
    dlg.showModal();
    input.focus();
    input.select();
}
$('killsControl').addEventListener('click', manageKills);
$('killsControl').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        manageKills();
    }
});
const campToggle = $('campToggle');
let campScroll = 0;
function setCampView(open) {
    if (open && document.querySelector('dialog[open]'))
        return;
    if (open) {
        campScroll = window.scrollY;
        document.activeElement?.blur();
        setSettingsOpen(false);
    }
    document.body.classList.toggle('camp-view', open);
    campToggle.setAttribute('aria-expanded', String(!open));
    campToggle.textContent = open ? '▾ Mostrar ficha' : '▴ Recolher ficha';
    campToggle.setAttribute('aria-label', open ? 'Mostrar ficha' : 'Recolher ficha para ver o acampamento');
    if (open)
        window.scrollTo(0, 0);
    else
        window.scrollTo(0, campScroll);
    campToggle.focus({ preventScroll: true });
}
campToggle.addEventListener('click', () => setCampView(!document.body.classList.contains('camp-view')));
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('camp-view'))
        setCampView(false);
});


function marketFitLayout() {
    scheduleMarketSpeech();
    const root=document.querySelector('#content .market-layout');
    if(!root)return;if(root.classList.contains('shop25'))return fitCounter25();
    const left=root.children[0], scene=root.querySelector('.merchant-scene');
    if (!left || !scene) return;
    const target=left.getBoundingClientRect().bottom;
    const top=scene.getBoundingClientRect().top;
    const fit=Math.round(target-top-7);
    if (fit>=230) scene.style.height=fit+'px';
}
window.addEventListener('resize',()=>{if (document.querySelector('#content .market-layout')) requestAnimationFrame(marketFitLayout);});


