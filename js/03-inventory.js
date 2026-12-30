
// ==============================================================================
// ITENS E MOCHILA — categorias, empilhamento, arte e detalhes
// ==============================================================================
const CATEGORIES = ['Armas', 'Armaduras', 'Escudos', 'Acessórios', 'Consumíveis', 'Utilidades'];
const RARITIES = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
// Organização visual do catálogo; não limita quais classes podem usar as armas.
const WEAPON_TYPES = ['Espada', 'Arco', 'Cajado', 'Grimório', 'Machado', 'Martelo', 'Adaga', 'Besta', 'Lança', 'Maça', 'Varinha', 'Cimitarra', 'Foice', 'Katana', 'Manopla', 'Chicote', 'Outro'];
const WEAPON_TYPE_LABELS = {Espada:'Espadas',Arco:'Arcos',Cajado:'Cajados',Grimório:'Grimórios',Machado:'Machados',Martelo:'Martelos',Adaga:'Adagas',Besta:'Bestas',Lança:'Lanças',Maça:'Maças',Varinha:'Varinhas',Cimitarra:'Cimitarras',Foice:'Foices',Katana:'Katanas',Manopla:'Manoplas',Chicote:'Chicotes',Outro:'Outros'};
const RAR_COLORS = ['#9c9991', '#53a56a', '#528fe4', '#a16de3', '#d6aa4b'];
const DICE_KINDS = [...dieTypes];
const BONUS_KINDS = [...names, 'PV máximos', 'PM máximos', 'CA', 'Iniciativa', 'Deslocamento', 'Acerto', 'Dano'];
const CONDITION_KINDS = ['Atordoado', 'Caído', 'Paralisado', 'Cego', 'Amedrontado', 'Imobilizado', 'Exausto', 'Concentrando', 'Envenenado', 'Queimando', 'Controlado'];
const NEGATIVE_CONDITION_KINDS = CONDITION_KINDS.filter(k => k !== 'Concentrando');
function conditionKindOf(v) { return typeof v === 'string' ? v : v?.kind || v?.condition || v?.name; }
function curableConditionKinds(list) {
    return [...new Set((Array.isArray(list) ? list : []).map(conditionKindOf).filter(k => NEGATIVE_CONDITION_KINDS.includes(k)))];
}
function consumableCleanseLimit(item) {
    return Math.max(1, Math.min(6, Math.trunc(Number(item?.consumption?.conditionCount) || 1)));
}
// Ausência de uma seleção significa curar qualquer condição NEGATIVA, por sorteio.
// Uma lista de condições personalizadas restringe os possíveis alvos da cura.
function consumableCleanseFilter(item) {
    const selected = item?.consumption?.conditionKinds;
    return Array.isArray(selected)
        ? [...new Set(selected.filter(k => NEGATIVE_CONDITION_KINDS.includes(k)))]
        : [];
}
function consumableCureTargets(item, existing, random = Math.random) {
    const type = item?.consumption?.type;
    if (type !== 'Remover condições' && type !== 'Remover condição') return [];
    let eligible = curableConditionKinds(existing);
    if (type === 'Remover condição') {
        return eligible.includes(item.consumption.condition) ? [item.consumption.condition] : [];
    }
    const chosen = consumableCleanseFilter(item);
    if (chosen.length) eligible = eligible.filter(k => chosen.includes(k));
    // Fisher-Yates: não depende da ordem em que as condições foram cadastradas.
    for (let i = eligible.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
    }
    return eligible.slice(0, consumableCleanseLimit(item));
}
function consumableCleanseDetail(item) {
    const chosen = consumableCleanseFilter(item);
    return chosen.length ? ' · somente ' + chosen.join(', ') : ' · sorteio aleatório';
}
const itemId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
const cloneItem = x => JSON.parse(JSON.stringify(x));
function bag(p = c()) {
    if (!Array.isArray(p.bagSlots))
        p.bagSlots = [];
    p.bagSlots = p.bagSlots.slice(0, 40);
    while (p.bagSlots.length < 40)
        p.bagSlots.push(null);
    return p.bagSlots;
}

const stackable = x => !!x && (x.category==='Materiais' || x.category === 'Consumíveis' || x.category === 'Utilidades' && x.stackable);
function signature(x) {
    let { id, quantity, ...rest } = x;
    return JSON.stringify(rest);
}

function canMerge(a, b, manual = false) {
    return stackable(a) && stackable(b) && (a.id === b.id || a.alchemy25 || a.category==='Materiais' || manual || (perishDays24(a)&&perishDays24(b))) && signature(a) === signature(b);
}

function bagCount(p = c()) {
    return bag(p).filter(Boolean).length;
}

function bagPlace(p, x, preferred = -1) {
    if (!x || !Number.isSafeInteger(x.quantity) || x.quantity < 1)
        return false;
    perishStamp24(x);
    const b = bag(p), cap = Rules.capacity(p);
    let merge = b.findIndex((v, i) => i < cap && canMerge(v, x));
    if (merge >= 0) {
        const qty = b[merge].quantity + x.quantity;
        if (!Number.isSafeInteger(qty))
            return false;
        b[merge] = { ...b[merge], quantity: qty };
        return true;
    }
    let cells = [];
    if (preferred >= 0 && preferred < cap && !b[preferred])
        cells.push(preferred);
    for (let i = 0; i < cap; i++)
        if (!b[i] && !cells.includes(i))
            cells.push(i);
    const count = stackable(x) ? 1 : x.quantity;
    if (cells.length < count)
        return false;
    for (let i = 0; i < count; i++)
        b[cells[i]] = { ...cloneItem(x), id: i ? itemId() : x.id, quantity: stackable(x) ? x.quantity : 1 };
    return true;
}

function moveBag(p, from, to) {
    const b = bag(p), cap = Rules.capacity(p);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from === to || from < 0 || to < 0 || from >= 40 || to >= cap || !b[from])
        return false;
    if (canMerge(b[from], b[to], true)) {
        const qty = b[to].quantity + b[from].quantity;
        if (!Number.isSafeInteger(qty))
            return false;
        b[to] = { ...b[to], quantity: qty };
        b[from] = null;
        return true;
    }
    if (from >= cap && b[to])
        return false;
    [b[from], b[to]] = [b[to], b[from]];
    return true;
}

function organizeBag(p) {
    const b = bag(p), items = [];
    for (const x of b.filter(Boolean)) {
        const prev = items.find(v => canMerge(v, x, true) && Number.isSafeInteger(v.quantity + x.quantity));
        if (prev && Number.isSafeInteger(prev.quantity + x.quantity))
            prev.quantity += x.quantity;
        else
            items.push(x);
    }
    items.sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name, 'pt-BR'));
    p.bagSlots = Array.from({ length: 40 }, (_, i) => items[i] || null);
}

const artCatalog = {
    Armadura: gearArt[4], Escudo: gearArt[5], Capa: gearArt[0], Elmo: gearArt[1], Colar: gearArt[2], Anel: gearArt[6], Botas: gearArt[7], ...{
        "Espada": "assets/images/87e01a1a4999a6bf8326ce8f.webp", "Arco": "assets/images/cfbce3f153ea7ce2aeedb1a7.webp", "Cajado": "assets/images/db77b7b4d42ab3faedd44ea5.webp", "Grimório": "assets/images/de2f239a1cbe17d983375d50.webp", "Machado": "assets/images/0dc04162ba92eac42f27f4bf.webp", "Martelo": "assets/images/9f64ffb398710884b6b956cd.webp", "Adaga": "assets/images/2e3336f90ea2d2a824623176.webp", "Besta": "assets/images/8fef35889a54122ac9e82ff9.webp", "Lança": "assets/images/bb3fc63c2ff6bb3e6cada115.webp", "Maça": "assets/images/7eec7c8d52a8edd6919e7c5c.webp", "Varinha": "assets/images/870c4035f2e9300aab372321.webp", "Cimitarra": "assets/images/3d40d68406e711011f2e7012.webp", "Foice": "assets/images/6e018eacf608cfebeba59136.webp", "Katana": "assets/images/e526395c67a4e518508f7e12.webp", "Manopla": "assets/images/624fbcb39b36753ed44c8e9d.webp", "Chicote": "assets/images/5c58692911d4221624393a6c.webp", "Túnica": "assets/images/362c4c4cc99ab1af274648a0.webp", "Manto": "assets/images/fa7fb9483410dc2ba7deed47.webp", "Couro": "assets/images/3f77676c06eb7d86beb8417c.webp", "Couro reforçado": "assets/images/70071cfff4cab0d98136dafc.webp", "Cota de malha": "assets/images/cc99f14be994fde453b78780.webp", "Escamas": "assets/images/0fe443375a92ad63f33e450d.webp", "Placas": "assets/images/e3e694873d7afb5a4020b7f8.webp", "Armadura negra": "assets/images/45f7a484cfc8e65b42c3e36e.webp", "Escudo de madeira": "assets/images/6b364b6a20fe4686433038ba.webp", "Escudo de metal": "assets/images/c5785c0fb6a0f6e0705ee84a.webp", "Aljava": "assets/images/44a730153b72bf5910c879cd.webp", "Poção vermelha": "assets/images/a72be5679fb6ce518db68cfe.webp", "Poção azul": "assets/images/ef4d2b2abf2262fac266fc6f.webp", "Poção verde": "assets/images/e7627b2e6ee49339ce3d1b63.webp", "Pão": "assets/images/8496cae5d9198e471972c649.webp", "Corda": "assets/images/4b50d0d01c00fea61dee559f.webp", "Tocha": "assets/images/45d6f248e3120820831420f2.webp", "Minério": "assets/images/76ebd5b51d3fe44aab6c1626.webp", "Chave": "assets/images/95f44b4347e8cb3b1b27e1e6.webp", "Pergaminho": "assets/images/2bf31c04d970798cadf71a6e.webp"
    }
};
// v0.9.33: 24 artes aprovadas, extraídas das duas grades PNG em células separadas.
const accessoryArts = {
    "Anel de rubi": "assets/images/0ce0aa70a979809d944c071d.webp",
    "Anel de safira": "assets/images/2224dcd8dd09041eb7c188e2.webp",
    "Anel de esmeralda": "assets/images/494293997527d263c2613c53.webp",
    "Anel de ametista": "assets/images/ad887be3eebf80e8daf9b29a.webp",
    "Anel dourado": "assets/images/6dd68227aea1a93baa17217d.webp",
    "Anel sombrio": "assets/images/606c83f30fe2170ff0ba84f6.webp",
    "Colar de rubi": "assets/images/a143c88bcd001c789736720a.webp",
    "Colar de safira": "assets/images/1713f4afd7714076a2a0859e.webp",
    "Colar lunar": "assets/images/baa2bb97628e6ef449d87d73.webp",
    "Colar da natureza": "assets/images/d5850d59363449401db0b7cb.webp",
    "Colar solar": "assets/images/b30ce9e717d6508ae091b944.webp",
    "Colar arcano": "assets/images/69bbb2888c5026914f28db1c.webp",
    "Capa carmesim": "assets/images/9c35caa9cecae25ff1a6631b.webp",
    "Capa verde": "assets/images/2b2d5577147682486288ffcb.webp",
    "Capa azul": "assets/images/47dca75385c06c202426c03a.webp",
    "Capa violeta": "assets/images/f9ce6785c5c6a036087d2803.webp",
    "Botas de couro": "assets/images/fa47f952cdf0f948d2feed17.webp",
    "Botas de aço": "assets/images/bf31f2c0ce26af1ec6d8da9f.webp",
    "Botas de patrulheiro": "assets/images/4079e02a40ffcbcffb6b3c6d.webp",
    "Botas arcanas": "assets/images/9d6bf735f66477b22bca594e.webp",
    "Coroa dourada": "assets/images/2a6a9e3684b46a54fc7bda29.webp",
    "Capuz verde": "assets/images/51d37207a018fcdbd1a6276c.webp",
    "Elmo de aço": "assets/images/1add38f485e194bfb3bf88df.webp",
    "Chapéu arcano": "assets/images/0c3155a60847f75e8d28f427.webp"
};
Object.assign(artCatalog, accessoryArts);

// v0.9.34 — frascos coordenados em três tamanhos; carne com arte isolada.
// Pão e Pergaminho preservam suas imagens originais.
const CONSUMABLE_ARTS_V0934 = Object.freeze({
    "Poção vermelha pequena": "assets/images/614a3e8732ff05226e5f0d12.webp",
    "Poção azul pequena": "assets/images/cd73c9607c3d285b30bf3d3a.webp",
    "Poção verde pequena": "assets/images/1b6018f7fde80847b19e99ae.webp",
    "Carne": "assets/images/eb51ac9321df470bdbfbfede.webp",
    "Poção vermelha média": "assets/images/ee783b2c57a722c17b29eb81.webp",
    "Poção azul média": "assets/images/245f9b493d731bd76ac22275.webp",
    "Poção verde média": "assets/images/6e88fbb8b218b202b266b457.webp",
    "Poção vermelha grande": "assets/images/7ebcdc1881894e7553ce8412.webp",
    "Poção azul grande": "assets/images/9b7efd9d014b4308cd4e960f.webp",
    "Poção verde grande": "assets/images/8ed88f8dbf9fd95ff0d1bc52.webp"
});
Object.assign(artCatalog, CONSUMABLE_ARTS_V0934, { "Pão mofado":"assets/images/food24_moldy_bread.png", "Carne podre":"assets/images/food24_rotten_meat.png" });
const GREEN_POTION_CLEANSE_V0934 = Object.freeze({
    'Poção verde pequena': 1,
    'Poção verde média': 3,
    'Poção verde grande': 6
});


// Joias padrão: identidade fixa e contrapartida por raridade.
const JEWEL_PAIRS23 = {
 'Anel de rubi':['PV máximos','PM máximos'], 'Colar de rubi':['PV máximos','PM máximos'],
 'Anel de safira':['PM máximos','PV máximos'], 'Colar de safira':['PM máximos','PV máximos'],
 'Anel de esmeralda':['Destreza','Constituição'], 'Anel de ametista':['Constituição','Destreza'],
 'Anel dourado':['CA','Iniciativa'], 'Anel sombrio':['Inteligência','Força'],
 'Colar lunar':['Força','Inteligência'], 'Colar da natureza':['Sabedoria','Carisma'],
 'Colar solar':['Carisma','Sabedoria'], 'Colar arcano':['Iniciativa','CA']
};
function jewelPair23(x){return x?.category==='Acessórios'&&Object.hasOwn(JEWEL_PAIRS23,x.name)&&JEWEL_PAIRS23[x.name];}
function jewelBalance23(x,rarity=x.rarity){
 const pair=jewelPair23(x); if(!pair)return x;
 const i=Math.max(0,['Raro','Épico','Lendário'].indexOf(rarity));
 const values=['PV máximos','PM máximos'].includes(pair[0])?[[5,3],[7,4],[9,5]]:['CA','Iniciativa'].includes(pair[0])?[[1,1],[2,2],[3,3]]:[[3,2],[4,3],[5,4]];
 x.rarity=['Raro','Épico','Lendário'][i];
 x.bonuses=[{kind:pair[0],value:values[i][0]},{kind:pair[1],value:-values[i][1]}];
 x.description='';return x;
}
// Benefícios modestos e permanentes, aplicados somente enquanto equipado.
// Não usam efeitos especiais nem rolagens extras.
const ACCESSORY_BONUSES_V0933 = Object.freeze({
    "Anel de rubi": { kind: "PV máximos", value: 2 },
    "Anel de safira": { kind: "PM máximos", value: 2 },
    "Anel de esmeralda": { kind: "Constituição", value: 1 },
    "Anel de ametista": { kind: "Sabedoria", value: 1 },
    "Anel dourado": { kind: "Carisma", value: 1 },
    "Anel sombrio": { kind: "Destreza", value: 1 },
    "Colar de rubi": { kind: "PV máximos", value: 3 },
    "Colar de safira": { kind: "PM máximos", value: 3 },
    "Colar lunar": { kind: "Sabedoria", value: 1 },
    "Colar da natureza": { kind: "Constituição", value: 1 },
    "Colar solar": { kind: "Carisma", value: 1 },
    "Colar arcano": { kind: "Inteligência", value: 1 },
    "Capa carmesim": { kind: "PV máximos", value: 1 },
    "Capa verde": { kind: "Iniciativa", value: 1 },
    "Capa azul": { kind: "PM máximos", value: 1 },
    "Capa violeta": { kind: "Carisma", value: 1 },
    "Botas de couro": { kind: "PV máximos", value: 1 },
    "Botas de aço": { kind: "CA", value: 1 },
    "Botas de patrulheiro": { kind: "Deslocamento", value: 1 },
    "Botas arcanas": { kind: "PM máximos", value: 1 },
    "Coroa dourada": { kind: "Carisma", value: 1 },
    "Capuz verde": { kind: "Iniciativa", value: 1 },
    "Elmo de aço": { kind: "CA", value: 1 },
    "Chapéu arcano": { kind: "Inteligência", value: 1 }
});

// v0.9.29: 16 modelos incomuns, cada um com arte própria do arsenal 4x4.
// Arquivos separados geometricamente por célula: nenhuma remoção de fundo por cor.
const UNCOMMON_WEAPON_FAMILY = Object.freeze({
    "Espada de Aço Temperado": "Espada",
    "Arco Recurvo": "Arco",
    "Cajado Arcano": "Cajado",
    "Grimório Rúnico": "Grimório",
    "Machado de Guerra": "Machado",
    "Martelo de Batalha": "Martelo",
    "Adaga Serrilhada": "Adaga",
    "Besta Reforçada": "Besta",
    "Lança de Guerra": "Lança",
    "Maça Cravejada": "Maça",
    "Varinha Encantada": "Varinha",
    "Cimitarra do Deserto": "Cimitarra",
    "Foice de Guerra": "Foice",
    "Katana de Aço Dobrado": "Katana",
    "Manopla de Ferro": "Manopla",
    "Chicote de Espinhos": "Chicote"
});
Object.assign(artCatalog, {
    "Espada de Aço Temperado": "assets/images/307fd708c3cdff746372cc24.webp",
    "Arco Recurvo": "assets/images/e77ae1df0178e8709ee70f0e.webp",
    "Cajado Arcano": "assets/images/7298a131853436fb75489f8e.webp",
    "Grimório Rúnico": "assets/images/d44d25283f9441de008ac50b.webp",
    "Machado de Guerra": "assets/images/66b917de16d235365c963d0b.webp",
    "Martelo de Batalha": "assets/images/648a3dcc6fe2dc1e360458e1.webp",
    "Adaga Serrilhada": "assets/images/576d5240e117b1309c7a90a8.webp",
    "Besta Reforçada": "assets/images/76f11f1abd45862b4a6397c3.webp",
    "Lança de Guerra": "assets/images/4676a66cc3d7fc5bab2d98e1.webp",
    "Maça Cravejada": "assets/images/c5b2e82895ab3bfc1cb41d0a.webp",
    "Varinha Encantada": "assets/images/8f2c58af0e9520ee6390fd1e.webp",
    "Cimitarra do Deserto": "assets/images/42d7305f2a857b3abe0d92a2.webp",
    "Foice de Guerra": "assets/images/939848bd68ab489e13cdd1f3.webp",
    "Katana de Aço Dobrado": "assets/images/e70d9ea9b0c442a9bf8d326d.webp",
    "Manopla de Ferro": "assets/images/9bfe7e54d6f36edb14a83d9c.webp",
    "Chicote de Espinhos": "assets/images/d484c0d6f7d88da42022fe46.webp"
});

const accessoryLegacy = { "Anel": "Anel dourado", "Colar": "Colar de rubi", "Capa": "Capa carmesim", "Botas": "Botas de couro", "Elmo": "Elmo de aço" };
for (const [old, key] of Object.entries(accessoryLegacy))
    artCatalog[old] = accessoryArts[key];
const accessoryDefault = { Anel: "Anel dourado", Colar: "Colar de rubi", Capa: "Capa carmesim", Botas: "Botas de couro", "Elmo ou chapéu": "Elmo de aço" };
function accessoryArtKey(x) {
    return x.category === "Acessórios" && (Object.hasOwn(accessoryLegacy, x.art) || !x.art) ? (accessoryDefault[x.accessory] || accessoryLegacy[x.art] || "Capa carmesim") : x.art;
}

// v0.9.30: 12 modelos de armaduras (3 por proteção, comum/incomum/raro).
// A troca de imagem dos mantos foi aprovada: o raro Manto do Estudioso usa
// a túnica azul, enquanto as Vestes do Arcanista incomuns usam a púrpura.
// Itens antigos salvos não são modificados nem têm suas imagens removidas.
const ARMOR_MODELS_V0930 = Object.freeze({
    "Túnica de Linho": {"type": "Vestimenta", "rarity": "Comum", "ca": 0, "attribute": null, "art": "assets/images/a54dfa272a44a7ffee2e92fc.webp"},
    "Manto do Estudioso": {"type": "Vestimenta", "rarity": "Raro", "ca": 2, "attribute": "Inteligência", "art": "assets/images/95ef397015357741fbaec1b0.webp"},
    "Vestes do Arcanista": {"type": "Vestimenta", "rarity": "Incomum", "ca": 1, "attribute": null, "art": "assets/images/a9e3998b87b60496e0e63ea8.webp"},
    "Gibão de Couro": {"type": "Leve", "rarity": "Comum", "ca": 1, "attribute": null, "art": "assets/images/8bfbd03acc6ad1d330e566a7.webp"},
    "Couro Reforçado": {"type": "Leve", "rarity": "Incomum", "ca": 2, "attribute": null, "art": "assets/images/47f8ac24ba79035fc86ea471.webp"},
    "Traje do Predador": {"type": "Leve", "rarity": "Raro", "ca": 3, "attribute": "Destreza", "art": "assets/images/52388a01e67b1a1706f2ef8e.webp"},
    "Cota de Malha": {"type": "Média", "rarity": "Comum", "ca": 2, "attribute": null, "art": "assets/images/8c8b622cc2f8c67e01bb3001.webp"},
    "Armadura de Escamas": {"type": "Média", "rarity": "Incomum", "ca": 3, "attribute": null, "art": "assets/images/b72c42ab49d963b787ea6674.webp"},
    "Couraça do Guardião": {"type": "Média", "rarity": "Raro", "ca": 4, "attribute": "Constituição", "art": "assets/images/f12eeba0fbd62ff7da45a387.webp"},
    "Armadura de Placas": {"type": "Pesada", "rarity": "Comum", "ca": 3, "attribute": null, "art": "assets/images/2ea9da6666cf4e1f4ba97084.webp"},
    "Armadura Negra": {"type": "Pesada", "rarity": "Incomum", "ca": 4, "attribute": null, "art": "assets/images/f3d72bb17c995b27f5166646.webp"},
    "Armadura do Colosso": {"type": "Pesada", "rarity": "Raro", "ca": 5, "attribute": "Força", "art": "assets/images/7a25e3c993244277d57fc318.webp"},
});
for (const [name, model] of Object.entries(ARMOR_MODELS_V0930))
    artCatalog[name] = model.art;

// v0.9.32: quatro escudos, com arte própria e exclusivamente bônus de CA.
// Nenhum atributo ou efeito adicional é concedido pelos modelos de fábrica.
const SHIELD_MODELS_V0932 = Object.freeze({
    "Escudo de Madeira": { rarity: 'Comum', ca: 1, art: "assets/images/ff30c0c00135049d44a43a82.webp" },
    "Escudo de Ferro": { rarity: 'Comum', ca: 2, art: "assets/images/656da391f953a34bafbef7e2.webp" },
    "Escudo da Sentinela": { rarity: 'Incomum', ca: 3, art: "assets/images/1244dfcc54275c01be32117b.webp" },
    "Bastião do Rei": { rarity: 'Raro', ca: 4, art: "assets/images/2518a6c84baa0dc47d0efc56.webp" }
});
for (const [name, model] of Object.entries(SHIELD_MODELS_V0932))
    artCatalog[name] = model.art;

// Importações antigas não tinham weaponType: reconhecer o modelo pela arte e, em
// último caso, pelo começo do nome, sem alterar os dados salvos do jogador.
function weaponTypeOf(x) {
    if (WEAPON_TYPES.includes(x?.weaponType)) return x.weaponType;
    if (x?.category !== 'Armas') return 'Outro';
    const byArt = UNCOMMON_WEAPON_FAMILY[x.art] || x.art;
    if (WEAPON_TYPES.includes(byArt) && byArt !== 'Outro') return byArt;
    const n = String(x.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    return WEAPON_TYPES.find(t => t !== 'Outro' && n.startsWith(t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR'))) || 'Outro';
}

const artOptions = {
    Armas: ['Espada', 'Arco', 'Cajado', 'Grimório', 'Machado', 'Martelo', 'Adaga', 'Besta', 'Lança', 'Maça', 'Varinha', 'Cimitarra', 'Foice', 'Katana', 'Manopla', 'Chicote', ...Object.keys(UNCOMMON_WEAPON_FAMILY)], Armaduras: Object.keys(ARMOR_MODELS_V0930), Escudos: Object.keys(SHIELD_MODELS_V0932), Acessórios: [
        "Anel de rubi", "Anel de safira", "Anel de esmeralda", "Anel de ametista", "Anel dourado", "Anel sombrio", "Colar de rubi", "Colar de safira", "Colar lunar", "Colar da natureza", "Colar solar", "Colar arcano", "Capa carmesim", "Capa verde", "Capa azul", "Capa violeta", "Botas de couro", "Botas de aço", "Botas de patrulheiro", "Botas arcanas", "Coroa dourada", "Capuz verde", "Elmo de aço", "Chapéu arcano"
    ], Consumíveis: [...Object.keys(CONSUMABLE_ARTS_V0934).filter(n => n !== 'Carne'), 'Pão', 'Carne', 'Pergaminho'], Utilidades: ['Corda', 'Tocha', 'Minério', 'Chave', 'Pergaminho']
};
function safeArt(s) {
    return typeof s === 'string' && (/^data:image\/(?:png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(s) || isBundledAsset(s)) ? s : '';
}

function itemArt(x) {
    return safeArt(x.image) || (x.art === '__none' ? '' : artCatalog[accessoryArtKey(x)] || artCatalog[x.category === 'Consumíveis' ? (x.consumption?.type === 'Restaurar PM' ? 'Poção azul' : 'Poção vermelha') : x.category === 'Utilidades' ? 'Pergaminho' : artOptions[x.category]?.[0]] || '');
}

function imageMarkup(x) {
    const a = itemArt(x);
    return a ? `<img class="item-art" data-aura="${aura86(x)}" data-forge-tint="${forgeTint22(x)}"${metalLight25(x)} src="${a}" alt="">${runeMark86(x)}${marks31(x)}` : `<span class="item-letter">${esc(x.category === 'Consumíveis' ? '✚' : x.category === 'Utilidades' ? '✦' : x.name.slice(0, 1).toUpperCase())}</span>`;
}

function itemDetails(x) {
    if(x?.treasureSack){
        const sack=x.treasureSack,coins=Array.isArray(sack.coins)&&validMoney(sack.coins)?sack.coins:[0,0,0];
        return `Utilidades · Saco de moedas ${sack.size||'Pequeno'} · ${moneyText(coins)}`;
    }
    return [
        x.category, x.rarity, prepSummary25(x),perishText24(x), perishSpoiled24(x)?'Estragado · Sem valor comercial':'', forgeInfo(x), food212(x)?'Somente fora de combate':'', x.category === 'Armas' ? (x.basicAttack === false ? `Sem ataque convencional · ${weaponTwoHand(x)?2:1} mão(s)` : `${family21(x)} · ${x.attack} · ${x.attribute} · ${weaponTwoHand(x)?2:1} mão(s) · ${diceText(x.damage)} · Acerto ${sign(x.hit || 0)}`) : '', canConjureWith(x) ? `Conjuração · ${clamp(Math.trunc(number(x.spellCapacity ?? 1)), 1, 5)} espaço(s)` : '', x.category === 'Armaduras' ? `${x.armorType} · CA ${sign(x.ca || 0)}` : '', x.category === 'Escudos' ? `CA ${sign(x.ca || 0)}` : '', bonuses815(x).map(b => `${b.kind} ${sign(b.value)}`).join(', '), x.effects?.map(e => x.legendaryKey ? (e.condition||e.kind)+' · '+e.chance+'% ao acertar'+(e.intensity==='1'?'':' · '+e.intensity) : e.kind + (e.charged ? ' (carga)' : '')).join(', '), x.category === 'Consumíveis' ? `${x.consumption?.type || 'Narrativo'}${['Restaurar PV', 'Restaurar PM'].includes(x.consumption?.type) ? ' ' + diceText(x.consumption.amount) : x.consumption?.type === 'Remover condições' ? ' · até ' + consumableCleanseLimit(x) + ' negativas' + consumableCleanseDetail(x) : x.consumption?.type === 'Aplicar condição' ? ' · '+x.consumption.condition : ''}` : '', x?.legendaryKey || x?.uniqueArtifact ? 'Arma lendária única' : x.alchemy25?alText[x.alchemy25]:x.category==='Consumíveis'&&/^(Recupera |Remove aleatoriamente até )/.test(x.description||'')&&BAG_BASIC_MODELS.some(t=>t.description===x.description&&t.art===x.art)?'':x.description
    ].filter(Boolean).join(' · ');
}

function diceText(d) {
    return d ? [...DICE_KINDS.filter(k => d[k] > 0).map(k => `${d[k]}D${k}`), d.fixed ? `${d.fixed}` : ''].filter(Boolean).join(' + ') || '0' : '0';
}

// Equipamentos: uma fonte de verdade por personagem; mão auxiliar virtual para duas mãos.
const armorProficiency = {
    Guerreiro: ['Leve', 'Média', 'Pesada'],
    Paladino: ['Leve', 'Média', 'Pesada'],
    'Bárbaro': ['Leve', 'Média'],
    Arqueiro: ['Leve', 'Média'],
    Ladino: ['Leve', 'Média'],
    Bruxo: ['Leve']
};
// Vestimenta é proficiente para todas as classes.
function armorMasteries(p) {
    return ['Vestimenta', ...(armorProficiency[p.class] || [])];
}
const shieldProficiency = new Set(['Guerreiro', 'Paladino', 'Bárbaro', 'Clérigo']);
function number(v) {
    return Number.isFinite(Number(v)) ? Number(v) : 0;
}

function equipment(p = c()) {
    if (!Array.isArray(p.equipmentSlots))
        p.equipmentSlots = Array(9).fill(null);
    while (p.equipmentSlots.length < 9)
        p.equipmentSlots.push(null);
    return p.equipmentSlots;
}

function compatible(p, item) {
    if (!item)
        return false;
    if (item.category === 'Armaduras')
        return item.armorType === 'Vestimenta' || (armorProficiency[p.class] || []).includes(item.armorType);
    if (item.category === 'Escudos')
        return shieldProficiency.has(p.class);
    return true;
}

function activeEquipment(p) {
    return equipment(p).filter((x, i) => x && !(i === 5 && x.category === 'Armas') && !(i === 5 && weaponTwoHand(equipment(p)[3])));
}

function armorMagicBonus(p, x, value) {
    // A proteção física (CA própria) não sofre essa redução.
    // Apenas bônus extras positivos de armaduras e escudos sem proficiência recebem -2.
    const v = number(value);
    return ['Armaduras','Escudos'].includes(x.category) && !compatible(p, x) && v > 0 ? Math.max(0, v - 2) : v;
}
// Compare as runas depois de aplicar a penalidade por falta de proficiência.
function bestRune212(gear,kind,p=null){
    let best=null, value=0;
    for(const x of gear){
        if(x.forgeRune?.kind!==kind)continue;
        const n=p?armorMagicBonus(p,x,x.forgeRune.value):number(x.forgeRune.value);
        if(n>value){best=x;value=n;}
    }
    return {best,value};
}
function runeStatus212(p,x){
    if(!x.forgeRune)return '';
    const r=bestRune212(activeEquipment(p),x.forgeRune.kind,p);
    if(r.best!==x)return ' · Runa inativa';
    return r.value!==number(x.forgeRune.value)?' · Runa efetiva +'+r.value:'';
}
function equipmentBonus(p, kind) {
    const gear=activeEquipment(p);
    return (kind==='Carisma'&&p.plume25?.alchemy25===4?3:0)+(kind==='CA'&&equipment(p)[4]?.drake25===16?5:0)+bestRune212(gear,kind,p).value + gear.reduce((sum, x) => sum
        + bonuses815(x).reduce((n, b) => n + (b.kind === kind ? armorMagicBonus(p, x, b.value) : 0), 0)
        + (x.effects || []).reduce((n, e) => n + (e.kind === 'Bônus passivo' && e.trigger === 'Enquanto estiver equipado' && e.bonusKind === kind && (!e.charged || x.charges?.enabled && number(x.charges.current) >= Math.max(1, number(e.cost))) && /^[+-]?\d+$/.test(String(e.intensity).trim()) ? armorMagicBonus(p, x, e.intensity) : 0), 0), 0);
}

function effectiveAttrs(p) {
    return p.attrs.map((v, i) => Math.max(1, number(v) + equipmentBonus(p, names[i])));
}

function heavyPenalty(p) {
    return 0; // Armadura pesada não tem penalidade automática de iniciativa ou deslocamento.
}

// ==============================================================================
// EQUIPAMENTOS E ESTATÍSTICAS DE COMBATE
// ==============================================================================
function heroStats(p) {
    const a = effectiveAttrs(p), armor = equipment(p)[4], idx = { Mago: 3, Feiticeiro: 3, Bruxo: 3, Monge: 4, Druida: 4, 'Clérigo': 4, 'Bárbaro': 2, Bardo: 5 }[p.class];
    let base = 10 + (idx === undefined ? 0 : Rules.mod(a[idx]));
    if (armor && armor.armorType !== 'Vestimenta')
        base = compatible(p, armor) ? 10 + Rules.mod(a[({ Leve: 1, 'Média': 2, Pesada: 0 })[armor.armorType]]) : 10;
    const armorBonus = activeEquipment(p).reduce((n, x) => n + physicalDefense21(p,x), 0), caBonus = equipmentBonus(p, 'CA'), moveBonus = equipmentBonus(p, 'Deslocamento'), heavy = heavyPenalty(p);
    const rows = [{
            label: 'CA', value: defenseCA(p), lines: [['Base pela classe/armadura', base], ['Armadura e escudo', sign(armorBonus)], ['Bônus por nível', sign(playerLevelCABonus(p))], ['Outros bônus de CA', sign(caBonus)], ['CA efetiva', defenseCA(p)]]
        }];
    for (let i = 0; i < 6; i++) {
        const mod = Rules.mod(effectiveAttrs(p)[i]);
        const equipmentDelta = a[i] - number(p.attrs[i]);
        rows.push({ label: names[i], value: sign(mod), negative: mod < 0, roll: i + 1, lines: [
            ['Atributo base', number(p.attrs[i])],
            ['Bônus de equipamento', sign(equipmentDelta)],
            ...(a[i] !== number(p.attrs[i]) ? [['Atributo efetivo', a[i]]] : []),
            ['Modificador', sign(mod)],
            ['Bônus por nível', sign(p.level + 1)],
            ['Total', sign(mod + p.level + 1)]
        ] });
    }
    const ini = combatStat(p, 1);
    rows.push({ label: 'Iniciativa', roll: 7, value: sign(ini.mod), lines: [['Modificador de Destreza', sign(Rules.mod(a[1]))], ['Bônus de equipamentos', sign(equipmentBonus(p, 'Iniciativa'))], ['Penalidade de armadura', sign(-heavyPenalty(p))], ['Iniciativa efetiva', sign(ini.mod)]] });
    const move = Math.max(0, p.movement + moveBonus - heavy);
    rows.push({
        label: 'Desloc.', value: move + ' m', lines: [['Deslocamento base', p.movement + ' m'], ['Equipamentos', sign(moveBonus) + ' m'], ['Penalidade de armadura', sign(-heavy) + ' m'], ['Deslocamento efetivo', move + ' m']]
    });
    const badges = ['CA','FOR','DES','CON','INT','SAB','CAR','INI','DESL'];
    return rows.map((r,index) => {
        const fullName = index===0 ? 'Classe de Armadura' : index===8 ? 'Deslocamento' : r.label;
        const tip = `<span class="stat-breakdown" role="tooltip"><b>${esc(fullName)}</b>${r.lines.map(([k, v], i) => `<span class="stat-breakdown-row ${i === r.lines.length - 1 ? 'total' : ''}"><span>${esc(k)}</span><span class="${String(v).startsWith('-') ? 'negative-mod' : ''}">${esc(v)}</span></span>`).join('')}</span>`, inside = `<small>${badges[index]}</small><strong class="${r.negative ? 'negative-mod' : ''}">${esc(r.value)}</strong>${tip}`;
        return r.roll ? `<button type="button" class="stat roll-stat has-breakdown" data-roll="${r.roll}" aria-label="Rolar ${esc(r.label)}, ${esc(r.value)}">${inside}</button>` : `<div class="stat has-breakdown" tabindex="0" aria-label="${esc(fullName)}, ${esc(r.value)}">${inside}</div>`;
    }).join('');
}

function combatStat(p, i) {
    if (i < 1 || i > 6)
        return null;
    const w = equipment(p)[3], a = effectiveAttrs(p), attrs = [null, 1, 0, 1, 3, 4, 5], labels = ['', 'Iniciativa', 'ATQ Físico', 'ATQ Dist.', 'Magia INT', 'Magia SAB', 'Magia CAR'];
    let idx = attrs[i], bonus = 0, blocked = false;
    const wi = names.indexOf(w?.attribute), match = w && (w.attack === 'Físico' && i === 2 || w.attack === 'Distância' && i === 3 || w.attack === 'Mágico' && i === (wi >= 3 ? wi + 1 : 4));
    if (match && wi >= 0) {
        idx = wi;
        if (i >= 4 && wi < 3)
            labels[i] = 'Magia ' + ['FOR', 'DES', 'CON'][wi];
    }
    if (i === 1)
        bonus = equipmentBonus(p, 'Iniciativa') - heavyPenalty(p);
    else {
        bonus = equipmentBonus(p, 'Acerto');
        if (match) {
            bonus += number(w.hit);
            blocked = !!(w.ammo?.enabled && number(w.ammo.current) < Math.max(1, number(w.ammo.cost)));
            if (chargeReady(w))
                bonus += number(w.charges.hit);
        }
    }
    return {
        label: labels[i], attribute: match && w.attribute === 'Nenhum' ? 'Nenhum' : names[idx], mod: (match && w.attribute === 'Nenhum' ? 0 : Rules.mod(a[idx])) + bonus, extra: bonus, level: i === 1 ? 0 : p.level + 1, blocked, index: i, weapon: match ? w : null
    };
}

function weaponTwoHand(x) {
    return x?.category === 'Armas' && (Number(x.hands) === 2 || weaponTypeOf(x)==='Manopla');
}

function possibleSlots(x) {
    if (!x)
        return [];
    if (x.category === 'Armas')
        return weaponTwoHand(x) ? [3] : [3, 5];
    if (x.category === 'Armaduras')
        return [4];
    if (x.category === 'Escudos')
        return [5];
    if (x.category === 'Acessórios')
        return ({ Capa: [0], 'Elmo ou chapéu': [1], Colar: [2], Anel: [6, 8], Botas: [7] })[x.accessory] || [];
    return [];
}

function equipPlan(p, from, to) {
    if (to === 3 && !equipment(p)[3] && bag(p)[from]?.category === 'Armas' && preparedTotal(p) >= preparedCapacity('weapon', p))
        return null;
    const bs = bag(p).slice(), es = equipment(p).slice(), x = bs[from];
    if (!x || !possibleSlots(x).includes(to))
        return null;
    bs[from] = null;
    const displaced = [];
    const take = i => {
        if (es[i]) {
            displaced.push(es[i]);
            es[i] = null;
        }
    };
    if (to === 5 && weaponTwoHand(es[3]))
        take(3);
    take(to);
    if (to === 3 && weaponTwoHand(x))
        take(5);
    es[to] = x;
    const trial = { ...p, bagSlots: bs, equipmentSlots: es };
    for (const old of displaced)
        if (!bagPlace(trial, old, from))
            return null;
    return trial;
}

function unequipPlan(p, from, to = -1) {
    const bs = bag(p).slice(), es = equipment(p).slice();
    if (from === 5 && weaponTwoHand(es[3]))
        from = 3;
    const x = es[from];
    if (!x)
        return null;
    if (to >= 0 && bs[to])
        return equipPlan(p, to, from);
    es[from] = null;
    const trial = { ...p, bagSlots: bs, equipmentSlots: es };
    if (to >= 0 && (to >= Rules.capacity(trial) || bs[to]))
        return null;
    if (!bagPlace(trial, x, to))
        return null;
    return trial;
}

function equipAudio24(){
    const volume=Math.max(0,Math.min(1,(state.volume??70)/100));
    if(!volume)return;
    try{
        const sound=new Audio(localArt('assets/audio/equip24.mp3'));
        sound.volume=volume;
        sound.play().catch(()=>{});
    }catch{}
}
function quickGear24(p,kind,i){
    hideInspect();
    if(kind==='gear'){
        const plan=unequipPlan(p,i);
        if(!plan){toast('Libere espaço na mochila para desequipar.');return false;}
        return commitEquipment(p,plan);
    }
    const x=bag(p)[i], slots=possibleSlots(x), es=equipment(p);
    const free=j=>!es[j]&&!(j===5&&weaponTwoHand(es[3]));
    for(const j of slots.sort((a,b)=>Number(free(b))-Number(free(a)))){
        const plan=equipPlan(p,i,j);
        if(plan)return commitEquipment(p,plan);
    }
    toast('Não foi possível equipar. Confira o espaço na mochila e o limite de armas preparadas.');
    return false;
}
let gearTap24=null;
function clearTap24(){
    if(gearTap24)clearTimeout(gearTap24.timer);
    gearTap24=null;
}
function handleGear24(e,el){
    const prev=gearTap24;
    clearTap24();
    if(moving||!el.closest('.inventory,#heroEquipment')||el.classList.contains('locked'))return false;
    if(!e.detail && !('gear' in el.dataset))return false;
    const kind='gear' in el.dataset?'gear':'bag',p=c();
    let i=Number(el.dataset[kind]);
    if(!Number.isInteger(i))return false;
    if(kind==='gear'&&i===5&&weaponTwoHand(equipment(p)[3]))i=3;
    const read=()=>kind==='gear'?equipment(p)[i]:bag(p)[i];
    const x=read();
    if(!x)return kind==='gear';
    if(kind==='bag'&&!possibleSlots(x).length)return false;
    if(kind==='gear'&&!e.detail){quickGear24(p,kind,i);return true;}
    if(prev&&performance.now()-prev.time<=400&&prev.el===el&&prev.p===p&&prev.x===x&&prev.i===i){
        quickGear24(p,kind,i);
        return true;
    }
    const pending={el,p,x,i,time:performance.now()};
    pending.timer=setTimeout(()=>{
        if(gearTap24!==pending)return;
        gearTap24=null;
        if(!el.isConnected||c()!==p||read()!==x||moving||dragged||pendingDrag||document.querySelector('dialog[open]'))return;
        if(kind==='bag')itemMenu(i);
    },kind==='gear'?400:320);
    gearTap24=pending;
    return true;
}
document.addEventListener('pointerdown',e=>{
    if(!gearTap24)return;
    if(e.button!==0||!gearTap24.el.contains(e.target))clearTap24();
    else clearTimeout(gearTap24.timer);
},true);
document.addEventListener('pointercancel',clearTap24,true);
document.addEventListener('keydown',clearTap24,true);
window.addEventListener('blur',clearTap24);

function commitEquipment(p, plan) {
    if (!plan) {
        toast('Não foi possível trocar: slot incompatível ou mochila sem espaço.');
        return false;
    }
    const equippedNow=plan.equipmentSlots.some((x,i)=>x&&x!==equipment(p)[i]);
    p.bagSlots = plan.bagSlots;
    p.equipmentSlots = plan.equipmentSlots;
    render();
    if(equippedNow)equipAudio24();
    return true;
}

function gearPanel() {
    const p = c(), es = equipment(p);
    return `<div><h2>Equipamentos</h2><div class="equipment">${[0,1,2,3,4,5,6,7,8].map(i => { const n = gear[i];
        const ghost = i === 5 && weaponTwoHand(es[3]), x = ghost ? es[3] : es[i], bad = x && !compatible(p, x), ammo = ghost && x.attack === 'Distância' && x.ammo?.enabled;
        return `<button type="button" class="slot gear-slot ${x ? 'occupied' : ''} ${ghost ? 'gear-ghost' : ''} ${bad ? 'gear-incompatible' : ''}" data-gear="${i}" ${x ? `draggable="false" style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}"` : ''} data-tip="${esc(x ? (ghost ? (ammo ? 'Munição: ' + x.ammo.name + ' · ' + x.ammo.current + '/' + x.ammo.max : 'Ocupado por arma de duas mãos') : bad ? [itemName813(x),prepSummary25(x)].filter(Boolean).join(' · ') : itemName813(x) + ' · ' + itemDetails(x)) + (ghost?'':runeStatus212(p,x)) : n)}" aria-label="${esc(n + (x ? ' · ' + itemName813(x) : ''))}">${x ? (ammo ? `<span class="gear-ammo"><img class="item-art" src="${artCatalog.Aljava}" alt="Aljava"><small class="ammo-count">${x.ammo.current}</small></span>` : (i === 3 || i === 5) && !ghost && typeof equippedLegendaryMarkup === 'function' ? equippedLegendaryMarkup(x) : imageMarkup(x)) + (bad ? '<span class="gear-warning">!</span>' : '') : (`<img class="gear-art" src="${gearArt[i]}" alt="${n}">`)}</button>`;
    }).join('')}</div></div>`;
}

function chooseEquip(i) {
    const p = c(), x = bag(p)[i];
    if (!x)
        return;
    const dest = possibleSlots(x);
    if (!dest.length)
        return;
    if (dest.length === 1) {
        commitEquipment(p, equipPlan(p, i, dest[0]));
        return;
    }
    itemDialog.innerHTML = `<h2>Equipar ${esc(itemName813(x))}</h2>${dest.map(j => `<button type="button" data-equip-dest="${j}">${gear[j]}${equipment(p)[j] ? ' · substituir ' + esc(equipment(p)[j].name) : ''}</button>`).join('')}<button type="button" data-item-close>Cancelar</button>`;
    selectedSlot = i;
    itemDialog.showModal();
}

// ==============================================================================
// ABAS DA FICHA E FORMULÁRIO DE ITENS
// ==============================================================================
const travelLayer = $('travelLayer');
const travelWindow = $('travelWindow');
const travelClose = $('travelClose');
let sheetTab = 0;
let travelPlaceholder = null;
const travelBackground = [document.querySelector('body>header'), $('characterSheet'), $('travelFan'), $('campToggle')];
function syncTravelWindow() {
    const tabs=$('tabs'), panel=$('content');
    if(tab===3 || tab===4){
        $('travelTitle').textContent=tab===3?'Mercado':'Carroça';
        if(!travelLayer.hidden) return;
        hideInspect();
        travelPlaceholder=document.createElement('div');
        travelPlaceholder.style.height=Math.max(0,panel.getBoundingClientRect().bottom-tabs.getBoundingClientRect().top)+'px';
        tabs.before(travelPlaceholder);
        travelClose.before(tabs);
        travelWindow.append(panel);
        travelLayer.hidden=false;
        travelWindow.scrollTop=0;
        document.body.classList.add('travel-open');
        travelBackground.forEach(el=>el.inert=true);
        travelClose.focus({preventScroll:true});
    } else {
        sheetTab=tab;
        if(travelLayer.hidden) return;
        hideInspect();
        travelPlaceholder.replaceWith(tabs,panel);
        travelPlaceholder=null;
        travelLayer.hidden=true;
        document.body.classList.remove('travel-open');
        travelBackground.forEach(el=>el.inert=false);
        $('travelToggle').focus({preventScroll:true});
    }
}
function closeTravelWindow(){
    if(travelLayer.hidden || document.querySelector('dialog[open]')) return;
    if(tab===3) marketLeaveMerchant();
    tab=sheetTab;
    renderTab();
}
travelClose.onclick=closeTravelWindow;
travelLayer.addEventListener('click',event=>{
    if(event.target===travelLayer) closeTravelWindow();
});
document.addEventListener('keydown',event=>{
    if(travelLayer.hidden || event.defaultPrevented || document.querySelector('dialog[open]')) return;
    if(event.key==='Escape' && !dragged && !pendingDrag && !caravanPointer){
        event.preventDefault();
        closeTravelWindow();
    }
});
function renderTab() {
    if(!travelAllowed(tab)){
        tab=sheetTab;
        toast('Acesso bloqueado pelo mestre.');
    }
    refreshTravelAccess();
    syncTravelWindow();
    const labels = tab===3 || tab===4 ? [] : ['Mochila', 'Magias', 'Habilidades'];
    document.querySelectorAll('#travelFan [data-tab]').forEach(button => {
        if (+button.dataset.tab === tab) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
    $('tabs').innerHTML = labels.map((n, i) => `<button data-tab="${i}" class="${tab === i ? 'active' : ''}">${n}</button>`).join('') + (tab === 3 ? `<span class="market-tab-divider" aria-hidden="true"></span><button type="button" data-mk-view="npcs" class="market-top-control ${marketView === 'npcs' ? 'active' : ''}">Lojas</button><button type="button" data-mk-view="deal" class="market-top-control ${marketView==='deal'?'active':''}">Negociações</button>` : tab === 4 ? caravanTopNav() : '');
    const p = c(), b = bag(p), cap = Rules.capacity(p), has = !!state.characters[state.active];
    const lock = inventoryLock812;
    if (tab === 3) {
        $('content').innerHTML = marketPanel();fitCounter25();marketPlaceSpeech();bindDeal25();
        return;
    }
    if (tab === 4) {
        $('content').innerHTML = caravanPanel();
        return;
    }
    $('content').innerHTML = `<div class="inventory">${isClassicSheet() && tab===0 ? gearPanel() : ''}${tab === 0 ? `<div><h2 class="bag-heading">Inventário <small>${bagCount(p)} / ${cap}</small></h2><div class="bag">${b.map((x, i) => `<button type="button" class="slot bag-slot ${i >= cap ? 'locked' : ''} ${x ? 'occupied' : ''}" data-bag="${i}" ${x ? `draggable="false" style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}" data-tip="${esc(itemName813(x) + ' · ' + itemDetails(x))}" aria-label="${esc(itemName813(x))}"` : `data-tip="${i >= cap ? 'Bloqueado' : 'Adicionar item'}" aria-label="${i >= cap ? 'Bloqueado' : 'Adicionar item'}" ${i >= cap || !has ? 'disabled' : ''}`}>${x ? imageMarkup(x) + (stackable(x) ? `<span class="item-qty">${x.quantity}</span>` : '') : i >= cap ? lock : ''}</button>`).join('')}</div><div class="bag-tools"><button type="button" data-bag-organize ${!has ? 'disabled' : ''}>Organizar</button></div>${bagCount(p) > cap ? '<small>Capacidade reduzida: retire itens em excesso antes de adicionar.</small>' : ''}</div><div class="prepared"><h2>Armas preparadas</h2>${preparedList('weapon')}</div>` : tab === 1 ? `${spellPanel(p)}` : tab === 2 ? skillPanel() : marketPanel()}</div>`;
    if (tab === 1 && spellView === 'mine') {
        const tiles = $('spellTiles');
        // On touch screens pointer capture alone cannot stop the browser from panning.
        tiles.addEventListener('touchmove', e => {
            if (dragged?.spellTouch && e.touches.length === 1 && e.cancelable)
                e.preventDefault();
        }, {passive:false});
        tiles.addEventListener('contextmenu', e => {
            if ((pendingDrag?.spellTouch || dragged?.spellTouch) && e.target.closest('[data-spell-id]'))
                e.preventDefault();
        });
    }
}

const itemDialog = document.createElement('dialog');
itemDialog.id = 'itemDialog';
document.body.append(itemDialog);

// v1.0.4: janela de artes comum aos cadastros. Nunca substitui os campos do formulário.
const existingArtDialog = document.createElement('dialog');
existingArtDialog.id = 'existingArtDialog';
existingArtDialog.setAttribute('aria-label', 'Escolher arte existente');
document.body.append(existingArtDialog);
let existingArtEntries = [], existingArtSelected = null;
function openExistingArtPicker(title, entries, onSelect) {
    if (existingArtDialog.open) existingArtDialog.close();
    existingArtEntries = entries.filter(x => x && typeof x.name === 'string' && safeArt(x.src));
    existingArtSelected = onSelect;
    existingArtDialog.innerHTML = `<div class="existing-art-head"><div><h2>${esc(title)}</h2></div><button type="button" data-existing-art-close aria-label="Fechar janela">×</button></div><label class="existing-art-search">Buscar arte<input type="search" id="existingArtSearch" placeholder="Nome da imagem" autocomplete="off"></label><div class="existing-art-grid">${existingArtEntries.map((x, i) => `<button type="button" data-existing-art-index="${i}"><img src="${esc(x.src)}" alt=""><span>${esc(x.name)}</span></button>`).join('')}</div><div class="existing-art-foot"><small id="existingArtCount">${existingArtEntries.length} artes</small><button type="button" data-existing-art-close>Cancelar</button></div>`;
    existingArtDialog.showModal();
}
existingArtDialog.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-existing-art-close')) { existingArtDialog.close(); return; }
    const index = button.dataset.existingArtIndex;
    if (index === undefined) return;
    const chosen = existingArtEntries[Number(index)];
    if (!chosen) return;
    const callback = existingArtSelected;
    existingArtDialog.close();
    if (typeof callback === 'function') callback(chosen.value ?? chosen.name);
});
existingArtDialog.addEventListener('input', e => {
    if (e.target.id !== 'existingArtSearch') return;
    const search = e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    let visible = 0;
    existingArtDialog.querySelectorAll('[data-existing-art-index]').forEach(button => {
        const x = existingArtEntries[Number(button.dataset.existingArtIndex)];
        const label = x.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
        button.hidden = !label.includes(search);
        if (!button.hidden) visible++;
    });
    const count = existingArtDialog.querySelector('#existingArtCount');
    if (count) count.textContent = visible + ' artes';
});
existingArtDialog.addEventListener('close', () => { existingArtSelected = null; existingArtEntries = []; });
let moving = null, editDraft = null, editImage = '', selectedSlot = -1;
itemDialog.addEventListener('close', () => { bagLibFormMode = null; bagLibChosen = null; });
const options = (values, sel) => values.map(v => `<option ${v === sel ? 'selected' : ''} value="${esc(v)}">${esc(v)}</option>`).join('');
const field = (label, key, val = '', type = 'text', extra = '') => `<label>${label}<input name="${key}" type="${type}" value="${esc(val)}" ${extra}></label>`;
const selectField = (label, key, values, val) => `<label>${label}<select name="${key}">${options(values, val)}</select></label>`;
const check = (label, key, val) => `<label class="item-check"><input name="${key}" type="checkbox" ${val ? 'checked' : ''}>${label}</label>`;
const diceFields = (key, d = {}) => `<div class="dice-fields">${DICE_KINDS.map(n => field('D' + n, key + n, d[n] || 0, 'number', 'min="0" max="40" step="1"')).join('')}${field('Fixo', key + 'fixed', d.fixed || 0, 'number', 'step="1"')}</div>`;
function newDraft(category) {
    return {
        id: itemId(), category, name: '', description: '', rarity: 'Comum', weaponType: category === 'Armas' ? 'Espada' : undefined, art: category === 'Acessórios' ? 'Capa carmesim' : artOptions[category][0] || '', image: '', quantity: 1, stackable: category === 'Consumíveis', attack: 'Físico', attribute: 'Força', hands: 1, hit: 0, damage: {}, armorType: 'Vestimenta', ca: 0, accessory: 'Capa', ammo: { enabled: false, name: 'Flechas', max: 10, current: 10, cost: 1 }, charges: { enabled: false, max: 5, current: 5, hit: 0, damage: {}, cost: 1, trigger: 'Ao atacar', activation: 'Automática' }, bonuses: [], effects: [], consumption: { type: 'Restaurar PV', amount: {}, condition: 'Envenenado', conditionCount: 1, duration: 1, bonusKind: 'Força', bonusAmount: 0 }
    };
}

// Mochila: modelos simples por categoria, mantidos fora do save para não aumentar a campanha.
// Os modelos que o jogador cadastrar são persistidos em contentLibraries.equipment.
let bagLibCategory = CATEGORIES[0], bagLibSlot = -1, bagLibChosen = null, bagLibFormMode = null;
let bagLibWeaponType = ''; // vazio = todas; mantido ao voltar da prévia
let bagLibSort = 'default'; // estado visual, não altera os itens salvos

// Perfil de fábrica: usado na criação, nunca sobregrava dados editados pelo mestre.
const weaponFamilies21={
 Leve:['Adaga','Chicote','Varinha','Manopla'],
 Média:['Espada','Katana','Machado','Maça','Arco','Cajado','Cimitarra','Grimório'],
 Pesada:['Martelo','Lança','Besta','Foice']
};
const damageScale21={
 Leve:[[4,1],[6,1],[8,1],[6,2],[8,2],[6,3]],
 Média:[[6,1],[8,1],[10,1],[8,2],[10,2],[8,3]],
 Pesada:[[8,1],[10,1],[12,1],[10,2],[12,2],[10,3]]
};
function family21(w){
 const type=weaponTypeOf(w);
 if((type==='Espada'||type==='Machado')&&w.hands===2)return 'Pesada';
 return Object.keys(weaponFamilies21).find(k=>weaponFamilies21[k].includes(type))||(w.hands===2?'Pesada':'Média');
}
function weaponRoll21(w,unique=false){
 const family=family21(w);
 const [die,count]=damageScale21[family][unique?5:Math.max(0,RARITIES.indexOf(w.rarity))];
 w.damage={[die]:count};
 w.hit=family==='Leve'?1:0;
}
function shieldPenalty21(w){return w.ca>=3?-2:-1}
function physicalDefense21(p,w){
 if(w.category==='Escudos'&&!compatible(p,w)&&number(w.ca)>0)return shieldPenalty21(w);
 return ['Armaduras','Escudos'].includes(w.category)?number(w.ca):0;
}
const healingDice212={pequena:{6:1},média:{6:2},grande:{8:3}};
function basicBagModels() {
    // Cada poção já tem nome próprio e arte por tamanho; não criar duplicatas.
    const presets = CATEGORIES.flatMap(category => (artOptions[category] || [])
        .map(art => ({ category, art, name: art, size: category === 'Consumíveis' ? (art.split(' ').at(-1)) : null })));
    return presets.map(({ category, art, name, size }, idx) => {
        const x = newDraft(category);
        x.id = 'basic-' + CATEGORIES.indexOf(category) + '-' + idx;
        x.name = name;
        x.art = art;
        const uncommonFamily = category === 'Armas' ? UNCOMMON_WEAPON_FAMILY[art] : null;
        x.rarity = uncommonFamily ? 'Incomum' : 'Comum';
        x.quantity = 1;
        x.description = uncommonFamily
            ? 'Versão incomum de ' + uncommonFamily + '.'
            : 'Item comum de aventura. Pode ser personalizado antes de ser adicionado à mochila.';
        if (category === 'Armas') {
            const family = uncommonFamily || art;
            x.weaponType = family;
            const magic=['Varinha','Grimório','Cajado'].includes(family);
            x.attack=magic?'Mágico':['Arco','Besta'].includes(family)?'Distância':'Físico';
            x.attribute=magic?'Inteligência':['Arco','Besta','Adaga','Chicote','Manopla','Katana','Cimitarra'].includes(family)?'Destreza':'Força';
            x.hands=['Arco','Besta','Lança','Foice','Cajado','Martelo','Manopla'].includes(family)?2:1;
            weaponRoll21(x);
            x.basicAttack = family !== 'Grimório';
            x.spellEnabled = ['Cajado','Grimório'].includes(family);
            x.spellCapacity = 1;
        }
        if (category === 'Armaduras') {
            const model = ARMOR_MODELS_V0930[art];
            x.armorType = model.type;
            x.rarity = model.rarity;
            x.ca = model.ca;
            x.bonuses = model.attribute ? [{ kind: model.attribute, value: 1 }] : [];
            x.description = `${art} · ${model.type.toLowerCase()} ${model.rarity.toLowerCase()}. `
                + `Concede CA +${model.ca}`
                + (model.attribute ? ` e +1 em ${model.attribute} enquanto equipada.` : '.')
                + ' Armaduras fora da proficiência mantêm a CA, mas reduzem bônus extras positivos em 2 (mínimo 0).';
        }
        if (category === 'Escudos') {
            const model = SHIELD_MODELS_V0932[art];
            x.rarity = model.rarity;
            x.ca = model.ca;
            x.bonuses = []; // Sem bônus de atributos: apenas CA.
            x.effects = [];
            x.description = `${art} · ${model.rarity.toLowerCase()} · Concede +${model.ca} de CA quando equipado por uma classe proficiente em escudos.`;
        }
        if (category === 'Acessórios') {
            x.accessory = /Anel/.test(art) ? 'Anel' : /Colar/.test(art) ? 'Colar' : /Capa/.test(art) ? 'Capa' : /Botas/.test(art) ? 'Botas' : 'Elmo ou chapéu';
            const bonus = ACCESSORY_BONUSES_V0933[art];
            x.bonuses = bonus ? [{ ...bonus }] : [];
            x.effects = [];
            x.description = bonus ? `${art}. Enquanto equipado: +${bonus.value} em ${bonus.kind}.` : x.description;
            if(jewelPair23(x))jewelBalance23(x,"Raro");
        }
        if (category === 'Consumíveis') {
            const recovery = art.startsWith('Poção vermelha ') ? 'Restaurar PV'
                : art.startsWith('Poção azul ') ? 'Restaurar PM'
                : ['Pão', 'Carne'].includes(art) ? 'Restaurar PV' : null;
            const cleanse = GREEN_POTION_CLEANSE_V0934[art];
            x.consumption.type = cleanse ? 'Remover condições' : recovery || 'Narrativo';
            x.consumption.amount = recovery ? art === 'Pão' ? { fixed: 1 }
                : art === 'Carne' ? { fixed: 5 }
                : {...healingDice212[size]} : {};
            if (cleanse) {
                x.consumption.conditionCount = cleanse;
                x.consumption.conditionKinds = []; // Padrão: sortear entre todas as condições negativas.
                x.description = `Remove aleatoriamente até ${cleanse} condição(ões) negativa(s) do alvo, sem remover concentração.`;
            } else if (recovery) {
                x.description = ['Pão', 'Carne'].includes(art)
                    ? `Recupera ${art === 'Pão' ? 1 : 5} PV fixos.`
                    : (recovery === 'Restaurar PV' ? 'Recupera pontos de vida' : 'Recupera pontos de mana') + ' em ' + diceText(x.consumption.amount) + '.';
            }
            x.stackable = true;
        }
        if (category === 'Utilidades') x.stackable = true;
        return x;
    });
}
const BAG_BASIC_MODELS = basicBagModels();
const materials25='Pele|Presa|Osso|Garra|Pena|Chifre|Escama|Veneno|Seda de aranha|Muco corrosivo|Sangue de troll|Sangue de vampiro|Essência espectral|Essência de fogo|Essência infernal|Núcleo de golem|Escama dracônica|Presa dracônica'.split('|');
CATEGORIES.push('Materiais');
const alTier=[0,0,0,2,2,2,1,1,1,1,2,3,2,3,3,3,4,4],
 alValue=[1,3,6,5,8,6,4,4,2,4,6,16,8,14,20,12,40,60],
 alCost=[25,75,150,100,200,150,100,100,50,100,150,400,200,300,500,300,1000,1500],
 alName=['Poção vermelha pequena','Poção vermelha média','Poção vermelha grande','Poção azul média','Pena ornamental','Tônico de baluarte','Verniz de escamas','Peçonha concentrada','Fio de seda','Gume cáustico','Elixir do troll','Elixir vampírico','Visão espectral','Óleo de brasas','Ímpeto infernal','Verniz de golem','Couraça dracônica','Gume dracônico'],
 alText=['2 poções pequenas de PV','2 poções médias de PV','2 poções grandes de PV','2 poções médias de PM','+3 CAR','+5 CA por 1 turno','Escudo · +2 CA por 3 rodadas','Veneno · 2d4 por turno · 2 turnos · Ataque único','Próximo ataque · +4 de dano','Próximo ataque · +6 de dano','Gasta 5 PV e recupera 10 PM','Gasta 10 PM e recupera 15 PV','+3 SAB e +3 INT por 2 turnos','Fogo +2d8 · Queimadura: 1d6 por rodada por 2 rodadas · Uso único','+4 FOR por 3 turnos','Escudo · +4 CA por 3 rodadas','Armadura · +5 CA permanente','Arma · +5 de dano permanente'];
function alRaw(x){return x?.category==='Materiais'?artOptions.Materiais.indexOf(x.art):-1}
function alSlot(k){return [7,8,9,13,17].includes(k)?3:k===16?4:[6,15].includes(k)?5:-1}
function alOut(k){
 if(k<4)return {...libTemplate('equipment',BAG_BASIC_MODELS.find(t=>t.art===alName[k])),quantity:2};
 return {...newDraft('Utilidades'),alchemy25:k,art:'Hyn'+[,,,,4,8,8,5,8,5,5,7,6,7,7,6,8,7][k],name:alName[k],rarity:RARITIES[alTier[k]],stackable:true,description:alText[k],consumption:{type:'Narrativo'}};
}
function alPay(p,n,i,k,out){
 const raw=bag(p)[i],fee=BigInt(alCost[k])*100n;
 if(alRaw(raw)!==k||!(raw.quantity>=1)||i>=Rules.capacity(p)||!n||n.name!=='Hyn Paracelso')throw Error('Selecione o material novamente.');
 const wallet=coinSplit(coinTotal(coinsOf(p))-fee),cash=coinSplit(coinTotal(coinsOf(n))+fee);
 if(--raw.quantity===0)bag(p)[i]=null;
 if(!bagPlace(p,cloneItem(out),i))throw Error('Sem espaço na mochila.');
 p.coins=wallet;n.coins=cash;
}
function shopPrep25(type,k){
 return (type==='smith'&&alSlot(k)===3)||(type==='armor'&&[4,5].includes(alSlot(k)));
}
function prepPrice25(n,k){
 const fee=n.prepFees25?.[k];
 return Number.isSafeInteger(fee)&&fee>=0?fee:alCost[k];
}
function prepMatches25(g,k){
 return !!g&&g.category===({3:'Armas',4:'Armaduras',5:'Escudos'})[alSlot(k)]&&(alSlot(k)!==3||g.basicAttack!==false||canConjureWith(g));
}
function prepError25(g,k){
 if(!prepMatches25(g,k))return 'Escolha uma peça compatível.';
 if(k>=16)return g.drake25?'Melhoria dracônica já aplicada.':'';
 return g.oil25||g.guard25?'Já existe um preparo ativo.':'';
}
function applyPrep25(s,key,nk,target,mat,fee){
 const p=marketFind(key,s),n=marketFind(nk,s);
 if(!p||!n||!fixedMerchant(n))throw Error('Oficina indisponível.');
 const list=target.where==='Mochila'?bag(p):target.where==='Equipado'?equipment(p):reserves(p);
 const g=list[target.i],x=bag(p)[mat.i],k=x?.alchemy25;
 if(!x||!g||!shopPrep25(forgeServices[n.name]?.[0],k)||mat.where!=='Mochila'||x.id!==mat.x.id||k!==mat.x.alchemy25||g.id!==target.x.id||mat.i>=Rules.capacity(p)||x.quantity<1||fee!==prepPrice25(n,k))throw Error('Selecione os itens novamente.');
 const reason=prepError25(g,k);if(reason)throw Error(reason);if(alSlot(k)===5&&p.restState?.potionBuffs?.some(b=>[5,6,15].includes(b.alchemy25)))throw Error('Já existe um preparo de defesa ativo.');
 const cost=BigInt(fee)*100n;
 const a=coinSplit(coinTotal(coinsOf(p))-cost),b=coinSplit(coinTotal(coinsOf(n))+cost);
 if(k>=16)g.drake25=k;
 else if(alSlot(k)===3)g.oil25=k;
 else g.guard25={k,left:3};
 if(!--x.quantity)bag(p)[mat.i]=null;
 p.coins=a;n.coins=b;
}
function enhancement25(x){
 const g=x.guard25, d=x.drake25, k=x.oil25;
 const list=[];
 if(d)list.push([d===16?0:1,d===16?'Escama dracônica':'Presa dracônica',d===16?'CA: +5 · Permanente':'Dano: +5 · Permanente']);
 if(k)list.push(({7:[2,'Veneno','Veneno: 2d4 por turno · Duração: 2 turnos · Uso único'],8:[3,'Seda','Dano adicional: +4 · Uso único'],9:[4,'Muco corrosivo','Dano adicional: +6 · Uso único'],13:[5,'Fogo','Dano adicional: 2d8 · Queimadura: 1d6 por rodada · Duração: 2 rodadas · Uso único']})[k]);
 if(g)list.push([g.k===6?6:7,g.k===6?'Escama':'Núcleo de golem','CA: '+(g.k===6?'+2':'+4')+' · Duração: '+g.left+(g.left===1?' rodada':' rodadas')]);
 return list.filter(Boolean);
}
function prepSummary25(x){return enhancement25(x).map(([,title,body])=>title+': '+body).join(' · ')}
function badge25(icon,title,body,custom=''){
 const style=custom?'--icon25:url(&quot;'+esc(new URL(custom,document.baseURI).href)+'&quot;)':'--icon25:var(--crest25-'+icon+')';
 return '<i role="img" class="buff25" aria-label="'+esc(title+' · '+body)+'" data-buff25="'+esc(title)+'" data-effect25="'+esc(body)+'" style="'+style+'"></i>';
}
function prepMark25(x){
 const a=enhancement25(x);
 if(x.forgeSpell){
  const spell=x.forgeSpell;
  a.push([8,spell.name,spell.base?.effects?.length?powerSummary89(spell):'Magia inscrita']);
 }
 return a.length?'<span class="prepMark25 right25">'+a.map(v=>badge25(...v)).join('')+'</span>':'';
}
function metalLight25(x){
 const n=forgeLevel(x);
 if(!n||x.category!=='Armas')return '';
 const t=Math.min(1,(n-1)/11), high=Math.max(0,(t*11-7)/4);
 const vars=['--goldHue:'+(55-12*t),'--goldLum:'+(82-32*t)+'%','--edgeAlpha:'+(0.21+0.79*t),'--haloAlpha:'+(0.08+0.87*t*t),'--goldRadius:'+(2+6*t)+'px','--quiet:'+(0.76-0.28*high),'--period:'+(3.4-0.65*high)+'s'];
 return ' data-metal25="'+n+'"'+(n>=8?' data-pulse25="on"':'')+' style="'+vars.join(';')+'"';
}
function marks31(x){
 const m=prepMark25(x),spell=x.forgeSpell,count=steps815(x).length;
 if(count){
  const boosts=[...new Set((x.bonuses||[]).filter(b=>b.value>0).map(b=>b.kind))].map(k=>k+' +'+jewelStep23(k)*count);
  return m+'<span class="marks31 gems31">'+Array.from({length:count},(_,i)=>badge25(0,'Lapidação '+count+'/3',boosts.join(' · ')||'Etapa '+(i+1),localArt('assets/images/ui31_jewel.webp'))).join('')+'</span>';
 }
 const metals=edges25(x);
 return !metals.length?m:m+'<span class="marks31 metals25">'+metals.map(v=>badge25(0,v.name,'Dano: +'+v.value,edgePic25(v))).join('')+'</span>';
}
function prepMoney25(a){
 return a.map((v,i)=>v?v+' '+['ouro','prata','bronze'][i]:'').filter(Boolean).join(' · ')||'0';
}
function alUse(p,i,a=null,x=null){
 const item=bag(p)[i],k=item?.alchemy25,slot=alSlot(k),g=slot<0?null:equipment(p)[slot];
 const err=m=>{toast(m);return false};
 if(slot>=0)return err(slot===3?"Oficina de Massamune":"Oficina de Filippa");
 if(!alName[k]||k<4||!item.quantity||i>=Rules.capacity(p))return false;
 if(!x&&(deployed42(p.marketId)||arenaState()?.participants.some(v=>v.playerId===p.marketId)))return err('Use os preparados na arena.');
 if(x&&(k===4||k>=16||!arenaAlive(x)))return false;
 if(k===4){
  if(p.plume25)return err('Já existe uma pena equipada.');
  p.plume25={...item,quantity:1};
 }else if(k===10||k===11){
  const troll=k===10,from=troll?'hp':'mp',to=troll?'mp':'hp',cost=troll?5:10,cap=resourceMax(to,p);
  if(p[from]<cost+(troll?1:0)||p[to]>=cap||p.hp<=0)return err('Verifique os PV e PM antes de usar.');
  p[from]-=cost;p[to]=Math.min(cap,p[to]+(troll?10:15));
 }else{
  const buffs=x?(x.powerBuffs??=[]):(ensureRestState(p).potionBuffs??=[]);
  if(buffs.some(b=>b.alchemy25)||k===5&&activeEquipment(p).some(v=>v.guard25))return err('Já existe um preparo temporário ativo.');
  const stats=({5:{CA:5},6:{CA:2},12:{Sabedoria:3,Inteligência:3},14:{Força:4},15:{CA:4}})[k];
  for(const [kind,amount] of Object.entries(stats))buffs.push({key:'hyn:'+kind,power:'hyn:'+k,source:x?.id||p.marketId,kind,amount,alchemy25:k,shield25:g?.id,potionBonus:true,remaining:k===5?1:k===12?2:3,durationUnit:g?'Rodadas':'Turnos próprios',roundApplied:x?number(a.round)-1:0,tick:false});
 }
 if(!--item.quantity)bag(p)[i]=null;
 if(x){arenaLog(a,p.name+' usou '+item.name+' · '+alText[k]);arenaSave()}
 else{render();toast(item.name+' · '+alText[k])}
 return true;
}
function alPortrait(p){
 const root=$('portrait').closest('.portrait');root.querySelector('.plume25')?.remove();
 const i=bag(p).findIndex(v=>v?.alchemy25===4);
 if(!p.plume25)return;
 const b=document.createElement('button');b.className='plume25';b.type='button';
 b.title=p.plume25?'Pena ornamental · +3 CAR · Retirar':'Equipar pena ornamental';
 b.setAttribute('aria-label',b.title);
 b.innerHTML='<img alt="" style="opacity:'+(p.plume25?1:.48)+'" src="'+artCatalog.Hyn4+'">';
 b.onkeydown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();if(p!==c())return;
 if(!p.plume25)return alUse(p,i);
 if(arenaState()||deployed42(p.marketId))return toast('Retire a pena após a batalha.');
 if(!bagPlace(p,p.plume25))return toast('Sem espaço na mochila.');
 delete p.plume25;render()};
 root.append(b)
}
function alStrike(r){
 const k=r.o.oil25;if(k!==7&&k!==13)return;
 effectApply(r,r.x,r.t,{name:alName[k]},{kind:k===7?'Envenenamento':'Queimadura',chance:100,duration:2,durationUnit:k===7?'Turnos próprios':'Rodadas',dotUnit:k===7?'Turnos próprios':'Rodadas',intensity:k===7?'2D4':'1D6',resistance:'Nenhuma'},0);
}
artCatalog.Hyn4="assets/images/hyn25-4.webp";
artCatalog.Hyn5="assets/images/hyn25-5.webp";
artCatalog.Hyn6="assets/images/hyn25-6.webp";
artCatalog.Hyn7="assets/images/hyn25-7.webp";
artCatalog.Hyn8="assets/images/hyn25-8.webp";

artOptions.Materiais=materials25.map((name,i)=>{
 const path='assets/images/25'+String(i).padStart(22,'0')+'.webp';
 if(!localFiles.has(path)) localFiles.set(path,path);
 const art='Espólio · '+name;
 artCatalog[art]=path;
 return art;
});
const matPrices25=[20,100,500,20000,100000];
materials25.forEach((name,i)=>BAG_BASIC_MODELS.push({...newDraft('Materiais'),id:'mat25-'+i,name,art:artOptions.Materiais[i],stackable:true,rarity:RARITIES[alTier[i]]}));
for(const [fresh,days,spoiled,condition] of [['Pão',5,'Pão mofado','Exausto'],['Carne',2,'Carne podre','Envenenado']]){
 const source=BAG_BASIC_MODELS.find(x=>x.name===fresh&&x.category==='Consumíveis');
 const result=newDraft('Consumíveis');result.id='basic-food24-'+days;result.name=result.art=spoiled;
 result.spoiled24=true;result.description='Alimento estragado.';
 Object.assign(result.consumption,{type:'Aplicar condição',condition,amount:{fixed:condition==='Envenenado'?1:0},duration:3,durationUnit:'Turnos próprios',dotUnit:'Turnos próprios'});
 BAG_BASIC_MODELS.push(result);artOptions.Consumíveis.push(spoiled);
 source.perish24={days,afterId:result.id};
}
const generatedDescriptions87=new Map([['Sem proficiência, a CA é mantida e os bônus extras positivos diminuem em 2, até o mínimo de zero.','']]);
for(const x of BAG_BASIC_MODELS){
 if(!x.description||(x.category==='Consumíveis'&&x.consumption?.type!=='Narrativo'))continue;
 const note='';
 generatedDescriptions87.set(x.description,note);
 x.description=note;
}
function tidy87(x){
 if(typeof x.description!=='string'||!x.description)return;
 const text=x.description;
 if(x.category==='Escudos'&&text==='Exige proficiência em escudos.')x.description='';
 if(Array.isArray(x.attacks)&&/^Modelo padrão de nível \d+\. Equipamentos e poderes são cópias independentes dos modelos existentes\. Balanceamento inicial ajustável pelo mestre\.$/.test(text))x.description='';
 if(x.dice&&text==='Ataque do modelo padrão; ajuste conforme a campanha.')x.description='';
 if(!CATEGORIES.includes(x.category)||x.forgeRule)return;
 const base=text.replace(/ Recompensa (?:comum|incomum|raro|épico|lendário) gerada aleatoriamente\.$/,'');
 const i=base.indexOf(' Efeitos adicionais: ');
 const prefix=i<0?base:base.slice(0,i);
 if(generatedDescriptions87.has(prefix))x.description=(generatedDescriptions87.get(prefix)+(i<0?'':base.slice(i))).trim();
 else if(base!==text)x.description=base;
}
// v0.9.35 — A aljava foi mantida SOMENTE como indicador visual da munição
// de arco/besta; ela não é mais um item separado da categoria Utilidades.
// Limpeza idempotente dos dados de teste antigos, inclusive bibliotecas e lojas.
function isDecorativeQuiverV0935(item) {
    return !!item && item.category === 'Utilidades' &&
        String(item.name || '').trim().toLocaleLowerCase('pt-BR') === 'aljava';
}
function purgeDecorativeQuiverV0935(s = state) {
    let removed = 0;
    const scrubSlots = slots => {
        if (!Array.isArray(slots)) return;
        for (let i = 0; i < slots.length; i++) {
            if (isDecorativeQuiverV0935(slots[i])) { slots[i] = null; removed++; }
        }
    };
    if (Array.isArray(s.contentLibraries?.equipment)) {
        const before = s.contentLibraries.equipment.length;
        s.contentLibraries.equipment = s.contentLibraries.equipment.filter(x => !isDecorativeQuiverV0935(x));
        removed += before - s.contentLibraries.equipment.length;
    }
    for (const p of Array.isArray(s.characters) ? s.characters : []) {
        scrubSlots(p.bagSlots);
        scrubSlots(p.equipmentSlots);
    }
    if (s.market && typeof s.market === 'object') {
        for (const n of Array.isArray(s.market.npcs) ? s.market.npcs : []) {
            if (!Array.isArray(n.stock)) continue;
            for (let i = 0; i < n.stock.length; i++) {
                const item = n.stock[i];
                if (!isDecorativeQuiverV0935(item)) continue;
                if (item.id && n.prices) delete n.prices[item.id];
                n.stock[i] = null;
                removed++;
            }
        }
        if (Array.isArray(s.market.listings)) {
            const before = s.market.listings.length;
            s.market.listings = s.market.listings.filter(l => !isDecorativeQuiverV0935(l?.item));
            removed += before - s.market.listings.length;
        }
    }
    return removed;
}
// v0.9.31: as 12 armaduras novas substituem DEFINITIVAMENTE os modelos
// de teste Túnica, Manto, Couro, Escamas e Placas. O catálogo padrão só tem 12.
const RETIRED_ARMOR_NAMES_V0931 = new Set(['Túnica', 'Manto', 'Couro', 'Escamas', 'Placas']);
function isRetiredArmorModelV0931(item) {
    return !!item && item.category === 'Armaduras' &&
        RETIRED_ARMOR_NAMES_V0931.has(String(item.name || '').trim());
}
// Migração da campanha de testes: apaga os cinco modelos obsoletos tanto da
// biblioteca como de inventários, equipamentos e estoques/anúncios ativos.
// Idempotente: poderá rodar em toda inicialização sem criar entradas novas.
function purgeRetiredArmorsV0931(s = state) {
    let removed = 0;
    const scrubSlots = slots => {
        if (!Array.isArray(slots)) return;
        for (let i = 0; i < slots.length; i++) {
            if (isRetiredArmorModelV0931(slots[i])) { slots[i] = null; removed++; }
        }
    };
    if (Array.isArray(s.contentLibraries?.equipment)) {
        const before = s.contentLibraries.equipment.length;
        s.contentLibraries.equipment = s.contentLibraries.equipment.filter(x => !isRetiredArmorModelV0931(x));
        removed += before - s.contentLibraries.equipment.length;
    }
    for (const p of Array.isArray(s.characters) ? s.characters : []) {
        scrubSlots(p.bagSlots);
        scrubSlots(p.equipmentSlots);
    }
    if (s.market && typeof s.market === 'object') {
        for (const n of Array.isArray(s.market.npcs) ? s.market.npcs : []) {
            if (!Array.isArray(n.stock)) continue;
            for (let i = 0; i < n.stock.length; i++) {
                const x = n.stock[i];
                if (!isRetiredArmorModelV0931(x)) continue;
                if (x.id && n.prices) delete n.prices[x.id];
                n.stock[i] = null;
                removed++;
            }
        }
        if (Array.isArray(s.market.listings)) {
            const before = s.market.listings.length;
            s.market.listings = s.market.listings.filter(l => !isRetiredArmorModelV0931(l?.item));
            removed += before - s.market.listings.length;
        }
    }
    return removed;
}
// v0.9.32: escudos antigos de teste são substituídos pelos novos modelos.
const RETIRED_SHIELD_NAMES_V0932 = new Set(['Escudo de madeira', 'Escudo de metal']);
function isRetiredShieldV0932(item) {
    return !!item && item.category === 'Escudos' &&
        RETIRED_SHIELD_NAMES_V0932.has(String(item.name || '').trim());
}
function replaceLegacyShieldsV0932(s = state) {
    let changed = 0;
    const scrubSlots = slots => {
        if (!Array.isArray(slots)) return;
        for (let i = 0; i < slots.length; i++) {
            if (isRetiredShieldV0932(slots[i])) { slots[i] = null; changed++; }
        }
    };
    if (Array.isArray(s.contentLibraries?.equipment)) {
        const before = s.contentLibraries.equipment.length;
        s.contentLibraries.equipment = s.contentLibraries.equipment.filter(x => !isRetiredShieldV0932(x));
        changed += before - s.contentLibraries.equipment.length;
    }
    for (const p of Array.isArray(s.characters) ? s.characters : []) {
        scrubSlots(p.bagSlots);
        scrubSlots(p.equipmentSlots);
    }
    if (s.market && typeof s.market === 'object') {
        for (const merchant of Array.isArray(s.market.npcs) ? s.market.npcs : []) {
            if (!Array.isArray(merchant.stock)) continue;
            for (let i = 0; i < merchant.stock.length; i++) {
                const old = merchant.stock[i];
                if (!isRetiredShieldV0932(old)) continue;
                if (merchant.name === 'Filippa Uffberth' && (merchant.region || 'Padrão') === 'Padrão') {
                    const key = old.name.toLocaleLowerCase('pt-BR') === 'escudo de metal' ? 'Escudo de Ferro' : 'Escudo de Madeira';
                    const template = BAG_BASIC_MODELS.find(x => x.category === 'Escudos' && x.name === key);
                    if (template) {
                        merchant.stock[i] = { ...cloneItem(template), id: old.id || itemId(), quantity: 1 };
                        changed++;
                        continue;
                    }
                }
                if (old.id && merchant.prices) delete merchant.prices[old.id];
                merchant.stock[i] = null;
                changed++;
            }
        }
        if (Array.isArray(s.market.listings)) {
            const before = s.market.listings.length;
            s.market.listings = s.market.listings.filter(l => !isRetiredShieldV0932(l?.item));
            changed += before - s.market.listings.length;
        }
    }
    return changed;
}
// v0.9.33: atualiza acessórios padronizados já existentes nas fichas de teste.
// Preserva acessórios personalizados com bônus/efeitos preexistentes.
function updateAccessoriesV0933(s = state) {
    let changed = 0;
    const visit = item => {
        if (!item || item.category !== 'Acessórios') return;
        const bonus = ACCESSORY_BONUSES_V0933[item.name];
        if (!bonus || (item.bonuses?.length || 0) > 0 || (item.effects?.length || 0) > 0) return;
        if (item.image) return; // manter artes enviadas pelo jogador
        item.bonuses = [{ ...bonus }];
        item.art = item.name; // arte atualizada também nos itens que usavam ícones genéricos
        item.description = item.description?.startsWith('Item comum de aventura.')
            ? `${item.name}. Enquanto equipado: +${bonus.value} em ${bonus.kind}.`
            : item.description;
        changed++;
    };
    for (const p of Array.isArray(s.characters) ? s.characters : []) {
        for (const item of p.bagSlots || []) visit(item);
        for (const item of p.equipmentSlots || []) visit(item);
    }
    for (const item of s.contentLibraries?.equipment || []) visit(item);
    for (const npc of s.market?.npcs || []) for (const item of npc.stock || []) visit(item);
    for (const listing of s.market?.listings || []) visit(listing?.item);
    return changed;
}
// v0.9.34 — normaliza consumíveis de teste e atualiza artes de todas as poções.
function updateConsumablesV0934(s = state) {
    if (s.consumablesV0934Migrated) return 0;
    let changed = 0;
    const defaults = new Map(BAG_BASIC_MODELS.filter(x => x.category === 'Consumíveis').map(x => [x.name, x]));
    const visit = item => {
        if (!item || item.category !== 'Consumíveis') return;
        const oldGreen = item.name === 'Poção verde';
        const key = oldGreen ? 'Poção verde pequena' : item.name;
        const model = defaults.get(key);
        if (!model) return;
        // Artes próprias enviadas manualmente não são substituídas.
        if (!item.image) item.art = model.art;
        if (oldGreen || key === 'Pão' || key === 'Carne' || key.startsWith('Poção verde ')) {
            item.name = key;
            item.consumption = cloneItem(model.consumption);
            item.description = model.description;
        }
        changed++;
    };
    for (const p of Array.isArray(s.characters) ? s.characters : [])
        for (const item of p.bagSlots || []) visit(item);
    for (const item of s.contentLibraries?.equipment || []) visit(item);
    for (const n of s.market?.npcs || []) for (const item of n.stock || []) visit(item);
    for (const listing of s.market?.listings || []) visit(listing?.item);
    s.consumablesV0934Migrated = true;
    return changed + 1; // persistir também a flag da migração
}
// Evita duplicar modelos que já existiam na biblioteca compartilhável.
function bagLibModelKey(x) {
    let name = String(x.name || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    if (x.category === 'Consumíveis' && ['pocao vermelha', 'pocao azul'].includes(name)) name += ' pequena';
    return x.category + ':' + name + (jewelPair23(x)?':'+x.rarity:'');
}
function bagLibEntries(category = bagLibCategory) {
    const entries = [], seen = new Set();
    const add = (item, custom) => {
        if (item.category !== category || forgeRule(item) || isHiddenLegendaryTreasure(item)) return;
        // Itens legados não retornam à seleção nem após importar uma biblioteca.
        if (isRetiredArmorModelV0931(item) || isRetiredShieldV0932(item) || isDecorativeQuiverV0935(item)) return;
        const key = bagLibModelKey(item);
        if (seen.has(key)) return;
        seen.add(key);
        entries.push({ item, custom });
    };
    // Prioridade para o modelo padrão: armas em 1D4 e poções em tamanhos definidos.
    BAG_BASIC_MODELS.forEach(item => add(item, false));
    libList('equipment').forEach(item => add(item, true));
    return entries;
}
function bagLibItemType(item) {
    switch (item.category) {
        case 'Armas': return weaponTypeOf(item);
        case 'Armaduras': return item.armorType || 'Outro';
        case 'Acessórios': return item.accessory || 'Outro';
        case 'Consumíveis': return item.consumption?.type || 'Outro';
        case 'Escudos': return 'Escudo';
        default: return item.category || 'Outro';
    }
}
function bagLibVisibleEntries() {
    const entries = bagLibEntries().filter(({item}) => bagLibCategory !== 'Armas' || !bagLibWeaponType || weaponTypeOf(item) === bagLibWeaponType);
    const compareName = (a, b) => String(a.item.name).localeCompare(String(b.item.name), 'pt-BR', {sensitivity:'base'});
    if (bagLibSort === 'name') entries.sort(compareName);
    else if (bagLibSort === 'type') entries.sort((a,b) => bagLibItemType(a.item).localeCompare(bagLibItemType(b.item), 'pt-BR', {sensitivity:'base'}) || compareName(a,b));
    else if (bagLibSort === 'rarity' || bagLibSort === 'rarity-desc') {
        const factor = bagLibSort === 'rarity-desc' ? -1 : 1;
        entries.sort((a,b) => factor * ((RARITIES.indexOf(a.item.rarity) < 0 ? 99 : RARITIES.indexOf(a.item.rarity)) - (RARITIES.indexOf(b.item.rarity) < 0 ? 99 : RARITIES.indexOf(b.item.rarity))) || compareName(a,b));
    }
    return entries;
}
const BAGLIB_SORT_OPTIONS = [
    ['default', 'Padrão'], ['name', 'Nome (A–Z)'], ['type', 'Tipo (A–Z)'],
    ['rarity', 'Raridade (comum primeiro)'], ['rarity-desc', 'Raridade (lendária primeiro)']
];
let bagQuery22 = '', bagScroll22 = 0;
function bagLibRememberScroll() {
    const grid = itemDialog.querySelector('.baglib-grid');
    if(grid) bagScroll22 = grid.scrollTop;
}
function bagFold22(text){
    return String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function bagCatalog25(slot){
 bagLibSlot=slot;
 bagLibFormMode=null;
 if(itemDialog.open)itemDialog.close();
 const player=c();
 catalog25(t=>{
 if(c()!==player)throw Error('Personagem alterado.');
 const trial=cloneItem(player);
 if(t.template.treasureSack){
   for(let i=0;i<t.q;i++){const x=t.sackSize?chestSackEquipment(chestSack(t.sackSize)):cloneItem(t.template);x.id=itemId();if(!bagPlace(trial,x,slot))throw Error('Mochila sem espaço.')}
 }else{
   const x=libTemplate('equipment',t.template);x.id=itemId();x.quantity=t.q;
   if(!bagPlace(trial,x,slot))throw Error('Mochila sem espaço.');
 }
 player.bagSlots=trial.bagSlots;render();toast('Item adicionado à mochila.');
 },{bag:true,slot});
}
function bagLibOpen(slot = bagLibSlot, category = bagLibCategory) {
 return bagCatalog25(slot);
}
function bagLibPreview(index) {
    const model = bagLibVisibleEntries()[index];
    if (!model) return;
    bagLibChosen = cloneItem(model.item);
    const x = bagLibChosen;
    itemDialog.innerHTML = `<h2>Detalhes do item</h2><button type="button" data-item-close>Fechar</button><div class="baglib-preview"><div class="baglib-preview-img">${imageMarkup(x)}</div><div><h3>${esc(itemName813(x))}</h3><p>${esc(x.category)} · ${esc(x.rarity)}</p></div></div>${x.description?`<p class="baglib-description">${esc(x.description)}</p>`:''}${(()=>{const info=itemDetails({...x,description:''}).split(' · ').slice(2).join(' · ');return info?`<p class="baglib-info">${inscription813(info,x.forgeSpell?.name)}</p>`:''})()}<p id="baglibError" role="alert"></p><div class="baglib-actions"><button type="button" data-baglib-back>← Voltar</button><button type="button" data-baglib-edit>Editar cópia</button><button type="button" data-baglib-add>Adicionar à mochila</button></div>`;
}
function bagLibStartForm(mode) {
    if (mode === 'copy' && !bagLibChosen) return;
    bagLibFormMode = mode;
    const d = mode === 'copy' ? cloneItem(bagLibChosen) : newDraft(bagLibCategory);
    if (mode === 'model' && d.category === 'Armas' && bagLibWeaponType) {
        d.weaponType = bagLibWeaponType;
        if (artCatalog[bagLibWeaponType]) d.art = bagLibWeaponType;
    }
    d.id = itemId();
    d.quantity = 1;
    openItemForm(d, bagLibSlot, false);
    const title = itemDialog.querySelector('h2');
    if (title) title.textContent = mode === 'copy' ? 'Editar cópia · ' + d.category : 'Novo modelo · ' + d.category;
    const submit = itemDialog.querySelector('#itemForm button[type="submit"]');
    if (submit) submit.textContent = mode === 'copy' ? 'Adicionar cópia à mochila' : 'Salvar na biblioteca';
}
function bagLibAdd() {
    if (!bagLibChosen) return;
    const d = libTemplate('equipment', bagLibChosen);
    d.id = itemId();
    d.quantity = 1;
    if (!bagPlace(c(), d, bagLibSlot)) {
        const err = document.querySelector('#baglibError');
        if (err) err.textContent = 'Mochila cheia. Libere espaço antes de adicionar.';
        return;
    }
    itemDialog.close();
    render();
    toast('Item adicionado à mochila.');
}
function categoryMenu(slot = -1) {
    if (!libItemEditing && !marketItemContext) {
        bagLibOpen(slot, CATEGORIES[0]);
        return;
    }
    selectedSlot = slot;
    itemDialog.innerHTML = `<h2>${libItemEditing ? 'Cadastrar modelo' : marketItemContext ? 'Adicionar ao estoque' : 'Adicionar à mochila'}</h2><div class="category-picker">${CATEGORIES.map(k => `<button type="button" data-category="${k}">${k}</button>`).join('')}</div><button type="button" data-item-close>Cancelar</button>`;
    if (!itemDialog.open)
        itemDialog.showModal();
}

function effectRow(e = {}, i) {
    return `<fieldset class="item-effect"><legend>Efeito ${i + 1}</legend>${selectField('Efeito', 'kind', ['Envenenamento', 'Queimadura', 'Roubo de vida', 'Reflexão de dano', 'Contra-ataque', 'Aplicar condição', 'Bônus passivo', 'Personalizado'], e.kind || 'Envenenamento')}${selectField('Gatilho', 'trigger', ['Ao acertar um ataque', 'Ao receber um ataque', 'Ao receber dano', 'Enquanto estiver equipado'], e.trigger || 'Ao acertar um ataque')}<div class="item-cols">${field('Chance (%)', 'chance', e.chance ?? 100, 'number', 'min="1" max="100"')}${field('Duração', 'duration', e.duration ?? 1, 'number', 'min="1"')}${clockSelect('durationUnit', e.durationUnit, 'Contar duração em')}${clockSelect('dotUnit', e.dotUnit, 'Dano periódico a cada')}${field('Intensidade / dados (ex.: 1D4 + 2)', 'intensity', e.intensity || '1D4')}${selectField('Estatística (bônus passivo)', 'bonusKind', BONUS_KINDS, e.bonusKind || 'CA')}${selectField('Condição', 'condition', CONDITION_KINDS, e.condition || 'Envenenado')}</div>${check('Depende de carga mágica', 'charged', e.charged)}${field('Custo de carga', 'cost', e.cost ?? 1, 'number', 'min="1"')}${selectField('Resistência', 'resistance', ['Nenhuma', 'Inicial', 'Inicial e a cada turno', 'Inicial e a cada rodada'], e.resistance || 'Nenhuma')}${selectField('Atributo de resistência', 'resAttr', names, e.resAttr || 'Constituição')}${field('CD', 'dc', e.dc ?? 10, 'number', 'min="0"')}${field('Detalhes', 'details', e.details || '')}<small>Para bônus passivo, use gatilho Enquanto estiver equipado e intensidade inteira. Efeitos personalizados são narrativos.</small><button type="button" data-remove-effect>Remover efeito</button></fieldset>`;
}

function bonusRow(b = {}) {
    return `<div class="bonus-row">${selectField('Estatística', 'kind', BONUS_KINDS, b.kind || 'CA')}${field('Valor', 'value', b.value ?? 1, 'number', 'step="1"')}<button type="button" data-remove-bonus aria-label="Remover bônus">×</button></div>`;
}

function openItemForm(d, slot = -1, editing = false) {
    if (d.category === 'Acessórios')
        d = { ...d, art: accessoryArtKey(d) };
    editDraft = cloneItem(d);
    editImage = d.image || '';
    selectedSlot = slot;
    const k = d.category, weapon = k === 'Armas', armor = k === 'Armaduras', shield = k === 'Escudos', acc = k === 'Acessórios', cons = k === 'Consumíveis', util = k === 'Utilidades', equip = weapon || armor || shield || acc;
    itemDialog.innerHTML = `<h2>${editing ? 'Editar' : 'Adicionar'} · ${k}</h2><form id="itemForm">${weapon ? '<section data-wstep="0">' : ''}<div class="item-cols">${field('Nome', 'name', d.name, 'text', 'required maxlength="120"')}${selectField('Raridade', 'rarity', d.forgeRule?tiers86:RARITIES, d.rarity)}${weapon ? selectField('Tipo da arma', 'weaponType', WEAPON_TYPES, weaponTypeOf(d)) : ''}</div><div class="item-art-selector"><span class="item-art-title">Imagem do item</span><div class="item-art-current"><img id="itemPreview" ${itemArt({...d, image:editImage}) ? `src="${esc(itemArt({...d, image:editImage}))}"` : 'hidden'} alt="Prévia da imagem selecionada"><div class="item-art-choices"><label class="upload-art"><span>Enviar imagem</span><input type="file" accept="image/*" id="itemPhoto"></label><button type="button" data-item-open-arts>Usar arte já existente</button><button type="button" data-item-noart>Sem imagem</button></div></div></div><label>Descrição<textarea name="description" rows="2" maxlength="4000">${esc(d.description)}</textarea></label>${!libItemEditing && (!editing || stackable(d)) ? field('Quantidade', 'quantity', d.quantity, 'number', 'min="1" max="1000000" step="1" required') : ''}${util ? check('Empilhável', 'stackable', d.stackable) : ''}${weapon ? `</section><section data-wstep="1">${check('Possui ataque convencional', 'basicAttack', d.basicAttack !== false)}<div class="item-cols">${selectField('Tipo de ataque', 'attack', ['Físico', 'Distância', 'Mágico'], d.attack)}${selectField('Atributo de ataque', 'attribute', ['Nenhum', ...names], d.attribute)}${selectField('Empunhadura', 'hands', ['1', '2'], String(d.hands))}${field('Bônus de acerto', 'hit', d.hit, 'number', 'step="1"')}</div><h3>Dano base</h3>${diceFields('damage', d.damage)}</section><section data-wstep="2">${check('Permite conjuração de magias', 'spellEnabled', canConjureWith(d))}<div id="spellCapacityField">${field('Capacidade de magias preparadas', 'spellCapacity', d.spellCapacity ?? 1, 'number', 'min="1" max="5" step="1" required')}</div>${check('Usa munição', 'ammoEnabled', d.ammo?.enabled)}<div id="ammoFields" class="item-cols">${field('Nome da munição', 'ammoName', d.ammo?.name || 'Flechas')}${field('Capacidade', 'ammoMax', d.ammo?.max ?? 10, 'number', 'min="1"')}${field('Atual', 'ammoCurrent', d.ammo?.current ?? 10, 'number', 'min="0"')}${field('Consumo por ataque', 'ammoCost', d.ammo?.cost ?? 1, 'number', 'min="1"')}</div>${check('Usa cargas mágicas', 'chargeEnabled', d.charges?.enabled)}<div id="chargeFields"><div class="item-cols">${field('Capacidade', 'chargeMax', d.charges?.max ?? 5, 'number', 'min="1"')}${field('Atual', 'chargeCurrent', d.charges?.current ?? 5, 'number', 'min="0"')}${field('Acerto extra', 'chargeHit', d.charges?.hit ?? 0, 'number')}${field('Consumo', 'chargeCost', d.charges?.cost ?? 1, 'number', 'min="1"')}${selectField('Quando consome', 'chargeTrigger', ['Ao atacar', 'Quando ativa o efeito'], d.charges?.trigger || 'Ao atacar')}${selectField('Ativação', 'chargeActivation', ['Automática', 'Manual'], d.charges?.activation || 'Automática')}</div><h3>Dano adicional com carga</h3>${diceFields('chargeDamage', d.charges?.damage)}</div></section>` : ''}${armor ? selectField('Tipo de proteção', 'armorType', ['Vestimenta', 'Leve', 'Média', 'Pesada'], d.armorType) : ''}${armor || shield ? field('Bônus de CA', 'ca', d.ca, 'number', 'step="1"') : ''}${acc ? selectField('Tipo de acessório', 'accessory', ['Capa', 'Elmo ou chapéu', 'Colar', 'Anel', 'Botas'], d.accessory) : ''}${equip ? `${weapon ? '<section data-wstep="3">' : ''}<h3>Bônus permanentes</h3><div id="bonusRows">${(d.bonuses || []).map(bonusRow).join('')}</div><button type="button" data-add-bonus>+ Adicionar bônus</button>${weapon ? '</section><section data-wstep="4">' : ''}<h3>Efeitos especiais <small id="effectCount"></small></h3><div id="effectRows">${(d.effects || []).map(effectRow).join('')}</div><button type="button" data-add-effect>+ Adicionar efeito</button>${weapon ? '</section>' : ''}` : ''}${cons ? `<h3>Efeito ao consumir</h3>${selectField('Efeito', 'consType', ['Restaurar PV', 'Restaurar PM', 'Remover condição', 'Remover condições', 'Aplicar condição', 'Bônus temporário', 'Narrativo'], d.consumption?.type || 'Restaurar PV')}${diceFields('consAmount', d.consumption?.amount)}${selectField('Condição', 'consCondition', CONDITION_KINDS, d.consumption?.condition || 'Envenenado')}${field('Quantidade de condições negativas removidas', 'consConditionCount', d.consumption?.conditionCount ?? 1, 'number', 'min="1" max="6" step="1"')}<fieldset id="consConditionTargets" class="cons-condition-targets"><legend>Condições que esta poção pode curar</legend><small>Sem seleção: sorteia entre todas as condições negativas. Se marcar uma ou mais, só essas poderão ser curadas.</small><div class="cons-condition-grid">${NEGATIVE_CONDITION_KINDS.map(k => `<label class="item-check"><input type="checkbox" name="consConditionKinds" value="${esc(k)}" ${consumableCleanseFilter(d).includes(k) ? 'checked' : ''}>${esc(k)}</label>`).join('')}</div></fieldset>${selectField('Estatística temporária', 'consBonus', BONUS_KINDS, d.consumption?.bonusKind || 'Força')}${field('Valor do bônus', 'consBonusAmount', d.consumption?.bonusAmount ?? 0, 'number')}${field('Duração', 'consDuration', d.consumption?.duration ?? 1, 'number', 'min="1"')}${clockSelect('consDurationUnit', d.consumption?.durationUnit, 'Contar duração em')}${clockSelect('consDotUnit', d.consumption?.dotUnit, 'Dano periódico a cada')}` : ''}<p id="itemError" role="alert"></p><div class="item-actions"><button type="button" data-item-close>Cancelar</button><button type="submit">${libItemEditing ? 'Salvar modelo' : editing ? 'Salvar' : marketItemContext ? 'Adicionar ao estoque' : 'Adicionar à mochila'}</button></div></form>`;
    if(k==='Materiais')$('itemError').insertAdjacentHTML('beforebegin','<label>Valor em bronze<input name="price25" type="number" min="0" max="1000000000" placeholder="'+(alRaw(d)>=0?alValue[alRaw(d)]*10000:matPrices25[RARITIES.indexOf(d.rarity)])+'" value="'+(Number.isSafeInteger(d.price25)?d.price25:'')+'"></label>');
    if(cons){const form=itemDialog.querySelector('#itemForm');const errorEl=form.querySelector('#itemError');if(errorEl)errorEl.insertAdjacentHTML('beforebegin',perishFields24(d));else form.insertAdjacentHTML('beforeend',perishFields24(d));}
    if (!itemDialog.open)
        itemDialog.showModal();
    const f = $('itemForm');
    if(weapon){
        const syncHands=()=>{
            const locked=f.elements.weaponType.value==='Manopla';
            if(locked)f.elements.hands.value='2';
            f.elements.hands.disabled=locked;
        };
        f.elements.weaponType.addEventListener('change',syncHands);
        syncHands();
    }
    if (acc && !editing)
        f.elements.accessory.addEventListener('change', () => {
            if (editImage || f.dataset.artManual === '1')
                return;
            editDraft.art = accessoryDefault[f.elements.accessory.value] || 'Capa carmesim';
            const prev = f.querySelector('#itemPreview'); if (prev) { prev.src = artCatalog[editDraft.art] || ''; prev.hidden = !prev.src; }
        });
    f.dataset.editing = editing ? '1' : '0';
    updateForm();
    f.addEventListener('change', updateForm);
    f.onsubmit = e => {
        e.preventDefault();
        saveItem(f);
    };
    if (weapon)
        setupWizard(f, ['Identidade', 'Combate', 'Recursos', 'Bônus', 'Efeitos'], 0, true);
    refreshHelp(f);
}

function effectLimit(r) {
    return r === 'Lendário' ? 3 : r === 'Épico' ? 2 : 1;
}

function updateForm() {
    const f = $('itemForm');
    if (!f)
        return;
    if ($('spellCapacityField')) {
        const enabled = f.elements.spellEnabled.checked;
        $('spellCapacityField').hidden = !enabled;
        f.elements.spellCapacity.disabled = !enabled;
    }
    for (const [id, name] of [['ammoFields', 'ammoEnabled'], ['chargeFields', 'chargeEnabled']])
        if ($(id))
            $(id).hidden = !f.elements[name].checked;
    const n = $('effectRows')?.children.length || 0, limit = effectLimit(f.elements.rarity.value);
    if (f.elements.perishEnabled){const on=f.elements.perishEnabled.checked;$('perishFields24').hidden=!on;f.elements.perishDays.disabled=!on;f.elements.perishAfter.disabled=!on;}
    if ($('consConditionTargets')) {
        const multi = f.elements.consType.value === 'Remover condições';
        $('consConditionTargets').hidden = !multi;
        f.elements.consConditionCount.closest('label').hidden = !multi;
        f.elements.consCondition.closest('label').hidden = !['Remover condição', 'Aplicar condição'].includes(f.elements.consType.value);
    }
    if ($('effectCount'))
        $('effectCount').textContent = `${n}/${limit}`;
    const button = f.querySelector('[data-add-effect]');
    if (button)
        button.disabled = n >= limit;
}

function saveItem(f) {
    const p = c(), v = k => f.elements[k]?.value ?? '', n = (k, def = 0) => v(k) === '' ? def : Number(v(k)), is = k => !!f.elements[k]?.checked, readDice = key => Object.fromEntries([...DICE_KINDS, 'fixed'].map(d => [d, n(key + d)]));
    const d = { ...editDraft, name: v('name').trim(), description: v('description').trim(), rarity: v('rarity'), image: editImage, quantity: n('quantity', 1) };
    if(d.category==='Materiais'){d.stackable=true; delete d.price25;if(v('price25')!=='')d.price25=n('price25');}
    if(d.forgeRule){
       d.forgeRule=cloneItem(d.forgeRule);
       const rule=d.forgeRule;
       if(rule.service!=='magic'&&d.rarity!==editDraft.rarity&&rule.value===bonus86(rule.service,editDraft.rarity,rule.kind))
         rule.value=bonus86(rule.service,d.rarity,rule.kind);
       normalize86(d);
    }
    const error = t => {
        $('itemError').textContent = t;
    };
    if (!d.name)
        return error('Informe o nome.');
    if (!Number.isSafeInteger(d.quantity) || d.quantity < 1)
        return error('Quantidade inválida.');
    if (d.category === 'Utilidades')
        d.stackable = is('stackable');
    if (d.category === 'Consumíveis')
        d.consumption = {
            type: v('consType'), amount: readDice('consAmount'), extraEffects:cloneItem(d.consumption?.extraEffects||[]), condition: v('consCondition'), conditionCount: Math.max(1, Math.min(6, Math.trunc(n('consConditionCount', 1)))), conditionKinds: v('consType') === 'Remover condições' ? [...f.querySelectorAll('[name="consConditionKinds"]:checked')].map(el => el.value) : [], bonusKind: v('consBonus'), bonusAmount: n('consBonusAmount'), duration: n('consDuration', 1), durationUnit: clockUnit(v('consDurationUnit')), dotUnit: clockUnit(v('consDotUnit'))
        };
    if(d.category==='Consumíveis'&&!perishSaveRule24(d,editDraft,f))return error('Confira a validade e o consumível de substituição.');
    // Atualiza apenas a descrição automática das poções, sem apagar texto próprio do mestre.
    if (d.category === 'Consumíveis' && d.consumption.type === 'Remover condições' &&
        /^Remove (aleatoriamente )?até \d+ condição\(ões\) negativa\(s\)/.test(d.description)) {
        const chosen = consumableCleanseFilter(d);
        d.description = chosen.length
            ? `Remove até ${consumableCleanseLimit(d)} condição(ões) negativa(s) dentre: ${chosen.join(', ')}.`
            : `Remove aleatoriamente até ${consumableCleanseLimit(d)} condição(ões) negativa(s) do alvo, sem remover concentração.`;
    }
    if (d.category === 'Armas') {
        d.weaponType = WEAPON_TYPES.includes(v('weaponType')) ? v('weaponType') : 'Outro';
        d.basicAttack = is('basicAttack');
        d.attack = v('attack');
        d.spellEnabled = is('spellEnabled');
        if(d.forgeSpell&&canConjureWith(editDraft)&&!d.spellEnabled)return error('Remova a inscrição na forja antes de desativar a conjuração.');
        d.spellCapacity = clamp(Math.trunc(n('spellCapacity', 1)), 1, 5);
        if(d.forgeSpell&&d.spellEnabled){
            d.preparedSpells=[...(d.preparedSpells||[])];
            fixedSlots814(d,p);
        }
        d.attribute = v('attribute');
        d.hands = d.weaponType==='Manopla'?2:n('hands', 1);
        d.hit = n('hit');
        d.damage = readDice('damage');
        d.ammo = { enabled: is('ammoEnabled'), name: v('ammoName'), max: n('ammoMax'), current: n('ammoCurrent'), cost: n('ammoCost') };
        d.charges = {
            enabled: is('chargeEnabled'), max: n('chargeMax'), current: n('chargeCurrent'), cost: n('chargeCost'), hit: n('chargeHit'), damage: readDice('chargeDamage'), trigger: v('chargeTrigger'), activation: v('chargeActivation')
        };
        for (const a of [d.ammo, d.charges])
            if (a.enabled && (a.current > a.max || a.cost > a.max))
                return error('Revise a capacidade e o consumo do recurso.');
    }
    if (d.category === 'Armaduras')
        d.armorType = v('armorType');
    if (['Armaduras', 'Escudos'].includes(d.category))
        d.ca = n('ca');
    if (d.category === 'Acessórios')
        d.accessory = v('accessory');
    d.bonuses = [...f.querySelectorAll('.bonus-row')].map(r => ({ kind: r.querySelector('[name=kind]').value, value: Number(r.querySelector('[name=value]').value) }));
    if(d.forgeRune&&!runeTarget22(d))return error('Remova a runa na Filippa antes de trocar o tipo de acessório.');
    if(d.lap815&&(!first815(d)||!mineral815(d)||mineral815(d)?.[0]!==mineral815(editDraft)?.[0]))
        return error('Mantenha o mineral e um bônus positivo na joia lapidada.');
    d.effects = [...f.querySelectorAll('.item-effect')].map(r => Object.fromEntries([...r.querySelectorAll('input,select')].map(el => [el.name, el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value])));
    if (d.effects.length > effectLimit(d.rarity))
        return error('Remova os efeitos excedentes para essa raridade.');
    if(gear81){
        const {owner,i}=gear81;
        if(owner!==beastDraft)return error('Ficha indisponível.');
        d.arenaGear=is('useGear');
        const list=owner.equipment??=[];
        if(i<0)list.push(d);else list[i]=d;
        gear81=null;itemDialog.close();beastForm();return;
    }
    if (bagLibFormMode === 'model') {
        const msg = libSaveModel('equipment', d, null);
        if (msg) return error(msg);
        const category = bagLibCategory, slot = bagLibSlot;
        if (category === 'Armas') bagLibWeaponType = weaponTypeOf(d);
        bagLibFormMode = null;
        bagLibOpen(slot, category);
        toast('Modelo salvo na biblioteca.');
        return;
    }
    if (bagLibFormMode === 'copy') {
        // Cópia exclusiva da ficha, sem alterar ou criar modelos na biblioteca.
        d.id = itemId();
    }
    if (libItemEditing) {
        const msg = libSaveModel('equipment', d, libItemId);
        if (msg)
            return error(msg);
        itemDialog.close();
        return;
    }
    if (marketItemContext) {
        const { id, i } = marketItemContext;
        if (!stackable(d) && d.quantity !== 1)
            return error('Cadastre uma unidade por espaço.');
        if (!commitMarket(s => {
            const n = marketFind('n:' + id, s);
            if (!n || n.stock[i])
                throw Error('Espaço indisponível.');
            n.stock[i] = cloneItem(d);
        }))
            return error('Não foi possível salvar o produto.');
        marketItemContext = null;
        itemDialog.close();
        merchantOpen(id);
        return;
    }
    const b = bag(p);
    if (f.dataset.editing === '1') {
        const before = b[selectedSlot];
        if (!before)
            return error('Item não encontrado.');
        if (!stackable(d) && d.quantity > 1)
            return error('Divida a pilha antes de desativar o empilhamento.');
        b[selectedSlot] = d;
    }
    else if (!bagPlace(p, d, selectedSlot))
        return error('Mochila cheia. Libere espaços antes de adicionar.');
    perishSweep24();
    itemDialog.close();
    render();
    toast('Item salvo na mochila.');
}

// Sacos são recipientes permanentes. Guardar e retirar transfere valor entre
// carteira e saco; a unidade não é consumida ao esvaziar.
let sackActiveStorage='bag', sackActiveItemId=null;
function sackStorageItem(location,i){
    if(location==='wagon'){
        if(caravanSlotBlocked(i))return null;
        const entry=caravanInit().slots[i];
        return entry?.kind==='item'?entry.item:null;
    }
    return bag(c())[i]||null;
}
function sackInventoryOpen(i){return sackStorageOpen('bag',i);}
function sackStorageOpen(location,i){
    const x=sackStorageItem(location,i);if(!x?.treasureSack)return;
    sackActiveStorage=location;sackActiveItemId=x.id;
    selectedSlot=i;
    const sack=x.treasureSack;
    const size=CHEST_SACK_MAX_GOLD[sack.size]?sack.size:'Pequeno';
    const coins=validMoney(sack.coins)?sack.coins:[0,0,0];
    const artwork=itemArt(x);
    itemDialog.innerHTML=`<div class="item-heading">${artwork?`<img class="item-art" src="${esc(artwork)}" alt="Imagem do saco de moedas">`:''}<h2>${esc(x.name||'Saco de moedas')}</h2></div>
     <p>${esc(size)} · ${esc(moneyText(coins))}</p>
     <p>Carteira: ${esc(moneyText(coinsOf(c())))}</p>
     <form id="sackWalletForm"><div class="sack-wallet-fields">${['Ouro','Prata','Bronze'].map((n,k)=>`<label>${n}<input type="number" name="sackCoin${k}" min="0" max="9007199254740991" step="1" value="0" required></label>`).join('')}</div>
     <p class="sack-wallet-help">Troco automático.</p>
     <div class="sack-wallet-actions"><button type="button" data-sack-wallet="deposit">Guardar no saco</button><button type="button" data-sack-wallet="withdraw">Retirar do saco</button></div></form>
     <div class="sack-wallet-actions"><button type="button" data-sack-delete-bag class="sack-wallet-delete">Excluir saco</button><button type="button" data-item-close>Fechar</button></div>`;
    if(!itemDialog.open)itemDialog.showModal();
}
async function sackWalletTransfer(mode){
    if(mode!=='deposit'&&mode!=='withdraw')return false;
    const p=c(),i=selectedSlot,location=sackActiveStorage,x=sackStorageItem(location,i),f=itemDialog.querySelector('#sackWalletForm');
    if(!x?.treasureSack||x.id!==sackActiveItemId||!f)return false;
    const sack=x.treasureSack,size=sack.size;
    if(!Object.hasOwn(CHEST_SACK_MAX_GOLD,size)||!validMoney(sack.coins)){toast('Saco de moedas inválido.');return false;}
    const amounts=[0,1,2].map(k=>Number(f.elements['sackCoin'+k].value));
    if(!validMoney(amounts)||amounts.every(v=>v===0)){toast('Informe uma quantidade positiva de moedas.');return false;}
    const transfer=coinTotal(amounts),wallet=coinTotal(coinsOf(p)),held=coinTotal(sack.coins);
    if(mode==='deposit'&&wallet<transfer){toast('A carteira não tem moedas suficientes.');return false;}
    if(mode==='withdraw'&&held<transfer){toast('O saco não tem moedas suficientes.');return false;}
    const oldWallet=cloneItem(p.coins),oldCoins=cloneItem(sack.coins);
    try{
        p.coins=coinSplit(mode==='deposit'?wallet-transfer:wallet+transfer);
        const next=mode==='deposit'?sack.coins.map((n,k)=>n+amounts[k]):coinSplit(held-transfer);
        if(!validMoney(next))throw Error('Limite numérico de moedas excedido.');
        sack.coins=next;
        // Um saco vazio continua no inventário: apenas Excluir pode removê-lo.
        await Store.flush();itemDialog.close();render();sackStorageOpen(location,i);
        toast(mode==='deposit'?'Moedas guardadas no saco.':'Moedas retiradas do saco.');return true;
    }catch(err){p.coins=oldWallet;sack.coins=oldCoins;toast('Não foi possível salvar a transferência.');return false;}
}
async function sackInventoryDelete(){
    const p=c(),i=selectedSlot,location=sackActiveStorage,x=sackStorageItem(location,i);
    if(!x?.treasureSack||x.id!==sackActiveItemId)return;
    const coins=x.treasureSack.coins;
    const message='Excluir definitivamente “'+x.name+'”'+(validMoney(coins)&&coinTotal(coins)>0n?' e todas as moedas guardadas nele':'')+'? Esta ação não poderá ser desfeita.';
    if(await openSiteDialog({title:'Excluir saco de moedas?',message,confirm:true,danger:true})!==true)return;
    if(sackStorageItem(location,i)!==x){toast('O saco mudou de posição. Abra-o novamente.');return;}
    if(location==='wagon')caravanInit().slots[i]=null;
    else bag(p)[i]=null;
    try{await Store.flush();itemDialog.close();render();toast('Saco excluído.');}
    catch(err){
        if(location==='wagon')caravanInit().slots[i]={kind:'item',item:x};
        else bag(p)[i]=x;
        toast('Não foi possível excluir o saco.');
    }
}
function itemMenu(i) {
    const x = bag()[i];
    if (!x)
        return;
    selectedSlot = i;
    if(x.treasureSack){sackInventoryOpen(i);return;}
    itemDialog.innerHTML = `<div class="item-heading">${imageMarkup(x)}<h2 style="color:${RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0]}">${esc(itemName813(x))}</h2></div><p>${inscription813(itemDetails(x),x.forgeSpell?.name)}</p>${stackable(x) ? `<p>Quantidade: ${x.quantity}</p><button type="button" data-item-op="add">Adicionar unidades</button><button type="button" data-item-op="remove">Remover unidades</button>` : ''}${x.treasureSack ? '<button type="button" data-item-op="openSack">Abrir saco e guardar moedas</button>' : x.category === 'Consumíveis' ? '<button type="button" data-item-op="consume">Usar / consumir</button>' : ''}${possibleSlots(x).length ? '<button type="button" data-item-op="equip">Equipar</button>' : ''}${x.category === 'Armas' ? '<button type="button" data-prepare-bag="' + i + '">Preparar arma</button>' : ''}${x.alchemy25?(alSlot(x.alchemy25)>=0?'<p>Oficina de '+(alSlot(x.alchemy25)===3?'Massamune':'Filippa')+'</p>':'<button type="button" data-item-op="alUse">'+(x.alchemy25===4?'Equipar pena':'Usar')+'</button>'):''}<button type="button" data-item-op="move">Mover / unir pilha</button><button type="button" data-item-op="edit">Editar</button>${x.legendaryKey||x.uniqueArtifact?'':'<button type="button" data-item-op="duplicate">Duplicar item</button>'}${travelAllowed(3)?'<button type="button" data-item-op="deal25">Negociar com jogador</button>':''}<button type="button" data-item-op="discard">Descartar</button><button type="button" data-item-close>Fechar</button>`;
    itemDialog.showModal();
}
itemDialog.addEventListener('submit', e => {if(e.target.id==='sackWalletForm')e.preventDefault();});
itemDialog.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b)
        return;
    const d = b.dataset;
    if('sackWallet' in d){e.preventDefault();await sackWalletTransfer(d.sackWallet);return;}
    if('sackDeleteBag' in d){await sackInventoryDelete();return;}
    if ('itemClose' in d) {
        itemDialog.close();
        return;
    }
    if (d.baglibTab) { bagLibOpen(bagLibSlot, d.baglibTab); return; }
    if ('baglibSelect' in d) { bagLibRememberScroll(); bagLibPreview(Number(d.baglibSelect)); return; }
    if ('baglibNew' in d) { bagLibRememberScroll(); bagLibStartForm('model'); return; }
    if ('baglibBack' in d) { bagLibOpen(bagLibSlot, bagLibCategory); return; }
    if ('baglibEdit' in d) { bagLibStartForm('copy'); return; }
    if ('baglibAdd' in d) { bagLibAdd(); return; }

    if (d.category) {
        if(bagLibFormMode==='model')bagLibCategory=d.category;
        openItemForm(newDraft(d.category), selectedSlot);
        if(bagLibFormMode==='model'){itemDialog.querySelector('h2').textContent='Novo modelo · '+d.category;itemDialog.querySelector('#itemForm button[type=submit]').textContent='Salvar na biblioteca';}
        return;
    }
    if ('itemOpenArts' in d) {
        const f = $('itemForm'), category = editDraft?.category;
        if (!f || !category) return;
        const artNames = (artCatalog[editDraft.art] && !artOptions[category].includes(editDraft.art) ? [editDraft.art, ...artOptions[category]] : artOptions[category]);
        openExistingArtPicker('Escolher imagem do item', artNames.map(name => ({name,src:artCatalog[name]})), name => {
            if (!$('itemForm')) return;
            $('itemForm').dataset.artManual = '1';
            editDraft.art = name;
            editImage = '';
            const preview = $('itemPreview');
            if (preview) { preview.src = artCatalog[name] || ''; preview.hidden = !preview.src; }
        });
        return;
    }
    if ('itemNoart' in d) {
        if ($('itemForm')) $('itemForm').dataset.artManual = '1';
        editDraft.art = '__none';
        editImage = '';
        const preview = $('itemPreview');
        if (preview) { preview.removeAttribute('src'); preview.hidden = true; }
        return;
    }
    if ('addBonus' in d) {
        $('bonusRows').insertAdjacentHTML('beforeend', bonusRow());
        return;
    }
    if ('removeBonus' in d) {
        b.closest('.bonus-row').remove();
        return;
    }
    if ('addEffect' in d) {
        if ($('effectRows').children.length < effectLimit($('itemForm').elements.rarity.value))
            $('effectRows').insertAdjacentHTML('beforeend', effectRow({}, $('effectRows').children.length));
        updateForm();
        return;
    }
    if ('removeEffect' in d) {
        b.closest('.item-effect').remove();
        updateForm();
        return;
    }
    if (d.equipDest !== undefined) {
        itemDialog.close();
        commitEquipment(c(), equipPlan(c(), selectedSlot, +d.equipDest));
        return;
    }
    if (d.unequip !== undefined) {
        itemDialog.close();
        commitEquipment(c(), unequipPlan(c(), +d.unequip));
        return;
    }
    if (!d.itemOp)
        return;
    const p = c(), i = selectedSlot, x = bag(p)[i];
    if (!x)
        return;
    itemDialog.close();
    if(d.itemOp==='alUse')return alUse(p,i);if(d.itemOp==='deal25'&&travelAllowed(3)){
        pair25=[];marketView='deal';tab=3;renderTab();
        const deal=$('marketTrade');if(deal?.classList.contains('dealCompact'))setDealOffer25(deal,'a',i,1);
        return;
    }
    if (d.itemOp === 'openSack') {sackInventoryOpen(i);return;}
    if (d.itemOp === 'consume') {
        consumeItem(p, i);
        return;
    }
    if (d.itemOp === 'equip') {
        chooseEquip(i);
        return;
    }
    if (d.itemOp === 'edit') {
        openItemForm(x, i, true);
        return;
    }
    if (d.itemOp === 'move') {
        moving = { p, i };
        toast('Escolha o espaço de destino.');
        return;
    }
    if (d.itemOp === 'duplicate') {
        if(x.treasureSack||x.legendaryKey||x.uniqueArtifact){toast('Sacos de moedas e armas lendárias únicas não podem ser duplicados.');return;}
        const copy = { ...cloneItem(x), id: itemId() };
        if (!bagPlace(p, copy))
            return toast('Mochila cheia.');
    }
    else if (d.itemOp === 'discard') {
        if (await openSiteDialog({ title: 'Tem certeza?', message: 'Descartar ' + x.name + '?', confirm: true, danger: true }) !== true)
            return;
        bag(p)[i] = null;
    }
    else {
        const amount = await openSiteDialog({ title: d.itemOp === 'add' ? 'Adicionar unidades' : 'Remover unidades', message: x.name, value: 1 });
        if (typeof amount !== 'number' || amount <= 0)
            return;
        const q = Math.floor(amount);
        if (d.itemOp === 'add') {
            if(perishDays24(x)){const copy={...cloneItem(x),id:itemId(),quantity:q};delete copy.expires24;if(!bagPlace(p,copy))return toast('Mochila cheia para o novo lote.');}
            else x.quantity = Math.min(Number.MAX_SAFE_INTEGER, x.quantity + q);
        }
        else {
            x.quantity -= q;
            if (x.quantity <= 0)
                bag(p)[i] = null;
        }
    }
    render();
});
itemDialog.addEventListener('change', e => {
    if (e.target.id !== 'itemPhoto')
        return;
    const f = e.target.files[0];
    if (!f)
        return;
    const current = editDraft;
    const reader = new FileReader();
    reader.onload = () => {
        const im = new Image();
        im.onload = () => {
            if (editDraft !== current || !$('itemPreview'))
                return;
            const cv = document.createElement('canvas'), scale = Math.min(1, 256 / Math.max(im.width, im.height));
            cv.width = Math.max(1, Math.round(im.width * scale));
            cv.height = Math.max(1, Math.round(im.height * scale));
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            editImage = cv.toDataURL('image/webp', .82);
            $('itemPreview').src = editImage;
            $('itemPreview').hidden = false;
        };
        im.src = reader.result;
    };
    reader.readAsDataURL(f);
});
onGearSurface('click', e => {
    const el = e.target.closest('[data-gear],[data-bag],[data-bag-add],[data-bag-organize]');
    if (!el || !state.characters[state.active])
        return;
    if(handleGear24(e,el))return;
    if ('gear' in el.dataset) {
        const j = +el.dataset.gear;
        if (moving) {
            const m = moving;
            moving = null;
            if (m.p === c())
                commitEquipment(c(), equipPlan(c(), m.i, j));
        }
        return;
    }
    if ('bagAdd' in el.dataset) {
        categoryMenu();
        return;
    }
    if ('bagOrganize' in el.dataset) {
        organizeBag(c());
        render();
        return;
    }
    const i = Number(el.dataset.bag);
    if (tab === 3 && bag()[i]) {
        moving = null;
        const item = bag()[i];
        const seller = market().npcs.find(n => n.id === marketNpc);
        const sale = seller
            ? `<button type="button" data-mk="sell-item" data-id="${esc(seller.id)}" data-item-id="${esc(item.id)}" data-i="${i}">Vender a ${esc(seller.name)}</button>`
            : '<p>Escolha uma loja com comerciante para vender.</p>';
        mkOpen(`<h2>Vender item</h2>${mkItem(item)}<div class="market-tools">${sale}</div>${mkBack}`);
        return;
    }
    if (moving) {
        const m = moving;
        moving = null;
        if (m.p === c() && moveBag(c(), m.i, i))
            render();
        else
            toast('Destino inválido.');
        return;
    }
    if (bag()[i])
        itemMenu(i);
    else if (i < Rules.capacity(c()))
        categoryMenu(i);
});
// v0.9.36 — consumo rápido pela foto: a rolagem é feita em memória, sem modal.
// Este atalho não substitui o uso tradicional nem as ações de consumíveis na Arena.
// Efeitos secundários das poções encontradas nos baús.
// Regeneração fora da Arena aplica o total imediatamente; bônus temporários
// ficam guardados para os turnos da próxima batalha, sem se tornar permanentes.
function chestPotionApplyOutside(p, item) {
    const extras = item?.consumption?.extraEffects;
    if (!Array.isArray(extras) || !extras.length) return '';
    const details=[];
    p.restState ??= {conditions:[],cooldowns:{}};
    for (const e of extras) {
        const duration=Math.max(1,Math.min(5,Math.floor(number(e.duration)||1)));
        const amount=Math.max(0,Math.min(10,Math.floor(number(e.amount)||0)));
        if (e.kind === 'regen' && (e.resource === 'PV' || e.resource === 'PM')) {
            const k=e.resource === 'PV' ? 'hp':'mp';
            const max=k==='hp' ? Rules.maxHP(p):Rules.maxMP(p);
            const gain=Math.min(max-p[k],amount*duration);
            if (gain>0) {p[k]+=gain; details.push(`regeneração +${gain} ${e.resource}`);}
        } else if (e.kind==='cleanse') {
            const remove=consumableCureTargets({consumption:{type:'Remover condições',conditionCount:e.count||1}},p.restState.conditions||[]);
            if(remove.length) {p.restState.conditions=p.restState.conditions.filter(v=>!remove.includes(conditionKindOf(v)));details.push(`remove ${remove.length} condição(ões) adicionais`);}
        } else if (e.kind==='buff' && BONUS_KINDS.includes(e.bonusKind) && amount>0) {
            const old=Array.isArray(p.restState.potionBuffs)?p.restState.potionBuffs:[];
            p.restState.potionBuffs=old.filter(b=>!(b.potionBonus && b.kind===e.bonusKind)).concat([{key:'potion:prep:'+e.bonusKind,source:p.marketId,power:'potion:preparado',kind:e.bonusKind,amount,
                remaining:duration,durationUnit:'Turnos próprios',roundApplied:0,tick:false,potionBonus:true}]);
            details.push(`${e.bonusKind} +${amount} reservado para a próxima batalha`);
        }
    }
    return details.join('; ');
}
// Compartilhado pela mochila e pela Arena. Recuperação configurada tem
// precedência; pão/carne legados sem configuração continuam consumíveis.
function usableConsumableEffect(item){
    if(!usableConsumableItem(item))return null;
    const explicit=item.consumption;
    if(explicit?.type && explicit.type!=='Narrativo')return explicit;
    const label=String(item.art||item.name||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const food=label==='pao'?1:label==='carne'?5:0;
    return food?{type:'Restaurar PV',amount:{fixed:food}}:explicit||null;
}
function food212(item){
    if(item?.category!=='Consumíveis')return false;
    return [item.name,item.art].some(v=>/^(pão|pao|carne|pão mofado|carne podre)$/i.test(String(v||'').trim()));
}
function usableConsumableItem(item){
    return item?.category === 'Consumíveis' && Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) > 0;
}
function validPortraitCondition25(x){
    const effect=usableConsumableEffect(x);
    return effect?.type==='Aplicar condição' && CONDITION_KINDS.includes(effect.condition) && effect.condition!=='Controlado';
}
function quickConsumableEligible(p, i) {
    if (!p || !Number.isInteger(i) || pendingPotion || $('diceDialog').open)
        return false;
    if (deployed42(p.marketId)||arenaState()?.participants?.some(v => v.kind === 'player' && v.playerId === p.marketId))
        return false;
    const x = bag(p)[i];
    return (!!x?.alchemy25&&alSlot(x.alchemy25)<0) || usableConsumableItem(x) &&
        (['Restaurar PV', 'Restaurar PM', 'Remover condições', 'Remover condição'].includes(usableConsumableEffect(x)?.type) || validPortraitCondition25(x));
}

function quickRollConsumable(amount = {}) {
    const dice = DICE_KINDS.map(sides => ({ sides, count: Math.max(0, Math.floor(number(amount[sides]))) }));
    if (dice.reduce((total, v) => total + v.count, 0) > 40)
        return null; // mesmo limite de segurança da mesa de dados
    let total = number(amount.fixed);
    for (const { sides, count } of dice)
        for (let n = 0; n < count; n++)
            total += Math.floor(Math.random() * sides) + 1;
    return Math.max(0, Math.floor(total));
}

let quickEffectTimer = 0;
function quickPotionFeedback(color, amount, label) {
    const portrait = document.querySelector('#characterSheet .hero .portrait');
    if (!portrait)
        return;
    clearTimeout(quickEffectTimer);
    portrait.querySelectorAll('.potion-quick-flash,.potion-quick-result').forEach(el => el.remove());
    const flash = document.createElement('div');
    flash.className = 'potion-quick-flash';
    flash.style.setProperty('--potion-quick-color', color);
    const text = document.createElement('div');
    text.className = 'potion-quick-result';
    text.style.setProperty('--potion-quick-color', color);
    const value = document.createElement('strong');
    value.textContent = '+' + amount;
    const small = document.createElement('span');
    small.textContent = label;
    text.append(value, small);
    portrait.append(flash, text);
    quickEffectTimer = setTimeout(() => {
        flash.remove();
        text.remove();
    }, 1550);
}

function quickConsumeAtPortrait(p, i) {if(bag(p)[i]?.alchemy25)return alUse(p,i);
    perishSweep24();i=perishOldest24(p,i);
    if (p !== c() || !quickConsumableEligible(p, i))
        return false;
    const x = bag(p)[i];
    const effect=usableConsumableEffect(x),type=effect.type;
    if(type==='Aplicar condição'){
        perishCondition24(p,i,x);
        return true;
    }
    let gained = 0, kind = '', label = '', sound = 'heal', color = '#ff4e5f', curedNames = [];
    if (type === 'Restaurar PV' || type === 'Restaurar PM') {
        const key = type === 'Restaurar PV' ? 'hp' : 'mp';
        const max = key === 'hp' ? Rules.maxHP(p) : Rules.maxMP(p);
        const missing = Math.max(0, max - p[key]);
        if (!missing) {
            toast(`O personagem já está com ${key === 'hp' ? 'PV' : 'PM'} completos.`);
            return false;
        }
        const rolled = quickRollConsumable(effect.amount || {});
        if (rolled === null) {
            toast('Esta poção excede o limite de 40 dados.');
            return false;
        }
        gained = Math.min(missing, rolled);
        if (!gained) {
            toast('O consumível não recuperou pontos.');
            return false;
        }
        p[key] += gained;
        kind = key;
        label = key === 'hp' ? 'PV' : 'PM';
        sound = key === 'hp' ? 'heal' : 'mana';
        color = key === 'hp' ? '#ff4556' : '#3a9eff';
    } else {
        const stored = p.restState?.conditions || [];
        const cured = consumableCureTargets(x, stored);
        curedNames = cured;
        if (!cured.length && !(x.consumption?.extraEffects||[]).length) {
            toast('O personagem não possui condições negativas que essa poção possa remover.');
            return false;
        }
        p.restState ??= { conditions: [], cooldowns: {} };
        p.restState.conditions = stored.filter(v => !cured.includes(conditionKindOf(v)));
        gained = cured.length;
        kind = 'cleanse';
        label = gained === 1 ? 'condição curada' : 'condições curadas';
        sound = 'cleanse';
        color = '#42db83';
    }
    const extraInfo=chestPotionApplyOutside(p,x);
    x.quantity--;
    if (!x.quantity)
        bag(p)[i] = null;
    render();
    playResourceSound(sound);
    quickPotionFeedback(color, gained, label);
    toast((curedNames.length ? `${x.name}: removidas ${curedNames.join(', ')} · 1 unidade utilizada.` : `${x.name}: +${gained} ${label} · 1 unidade utilizada.`)+(extraInfo?' Efeito extra: '+extraInfo+'.':''));
    return true;
}

// ==============================================================================
// ARRASTAR E SOLTAR ITENS
// ==============================================================================
let dragged = null, pendingDrag = null, suppressDragClickUntil = 0, returnTile = null;
const dragContent = $('content');
function gearTargets(selector) { return [...dragContent.querySelectorAll(selector), ...$('heroEquipment').querySelectorAll(selector)]; }
function onGearSurface(type, handler, options) { for (const root of [$('content'), $('heroEquipment')]) root.addEventListener(type, handler, options); }
function dragPlan(p, d, el) {
    if (d.kind === 'bag' && el.dataset.gear !== undefined)
        return equipPlan(p, d.i, +el.dataset.gear);
    if (d.kind === 'gear' && el.dataset.bag !== undefined)
        return unequipPlan(p, d.i, +el.dataset.bag);
    return null;
}

function validDrop(d, el) {
    if (!el || d.p !== c() || !el.isConnected || el.hasAttribute('data-locked-kind'))
        return false;
    if(d.kind==='bag'&&el.dataset.gear!==undefined&&bag(d.p)[d.i]?.alchemy25)return false;
    if (el.matches('#characterSheet .hero .portrait'))
        return d.kind === 'bag' && quickConsumableEligible(d.p, d.i);
    if (el.hasAttribute('data-market-drop'))
        return !el.disabled && d.kind === 'bag' && !!bag(d.p)[d.i] && market().listings.filter(x => x.owner === marketKey(d.p) && x.slot < 9).length < 9;
    if (d.kind === 'spell')
        return el.dataset.spellSlot !== undefined && !el.disabled && canPrepareSpell(d.p, d.i, +el.dataset.spellSlot);
    if (el.hasAttribute('data-weapon-empty')) {
        return d.kind === 'bag' && !el.disabled && bag(d.p)[d.i]?.category === 'Armas' && preparedTotal(d.p) < preparedCapacity('weapon', d.p) && !!(activeWeapon(d.p) || equipPlan(d.p, d.i, 3));
    }
    if (d.kind === 'bag' && el.dataset.bag !== undefined) {
        const j = +el.dataset.bag, cap = Rules.capacity(d.p), bs = bag(d.p);
        return j !== d.i && j >= 0 && j < cap && !!bs[d.i] && !(d.i >= cap && bs[j] && !canMerge(bs[d.i], bs[j], true));
    }
    return !!dragPlan(d.p, d, el);
}

function dragTarget(e) {
    return document.elementFromPoint(e.clientX, e.clientY)?.closest('#characterSheet .hero .portrait,#content [data-bag],#content [data-gear],#heroEquipment [data-gear],#content [data-weapon-empty], #content [data-spell-slot],#content [data-market-drop]') || null;
}

function clearDragMarks() {
    gearTargets('.drop-valid,.drop-target').forEach(el => el.classList.remove('drop-valid', 'drop-target'));
    document.querySelector('#characterSheet .hero .portrait')?.classList.remove('drop-valid', 'drop-target');
}

function dragTileCleanup() {
    if (returnTile) {
        returnTile.remove();
        returnTile = null;
    }
    gearTargets('.drag-source').forEach(el => el.classList.remove('drag-source'));
}

function beginItemDrag(d, e) {
    clearTap24();
    dragTileCleanup();
    dragged = d;
    pendingDrag = null;
    hideInspect();
    moving = null;
    const rect = d.el.getBoundingClientRect(), tile = d.el.cloneNode(true);
    tile.removeAttribute('id');
    tile.removeAttribute('data-bag');
    tile.removeAttribute('data-gear');
    tile.removeAttribute('data-tip');
    tile.removeAttribute('aria-label');
    tile.removeAttribute('draggable');
    tile.setAttribute('aria-hidden', 'true');
    tile.tabIndex = -1;
    tile.classList.remove('gear-ghost', 'gear-incompatible', 'locked', 'drop-valid', 'drop-target', 'drop-rejected');
    tile.classList.add('item-drag-tile');
    tile.style.width = rect.width + 'px';
    tile.style.height = rect.height + 'px';
    tile.style.left = e.clientX + 'px';
    tile.style.top = e.clientY + 'px';
    d.tile = tile;
    document.body.append(tile);
    document.body.classList.add('item-dragging');
    d.el.classList.add('drag-source');
    try {
        d.el.setPointerCapture(d.pointerId);
    }
    catch {
    }
    gearTargets('[data-bag],[data-gear],[data-weapon-empty],[data-spell-slot],[data-market-drop]').forEach(el => {
        if (validDrop(d, el))
            el.classList.add('drop-valid');
    });
    const portrait = document.querySelector('#characterSheet .hero .portrait');
    if (validDrop(d, portrait))
        portrait.classList.add('drop-valid');
}

function clearPendingDrag() {
    clearTimeout(pendingDrag?.holdTimer);
    pendingDrag = null;
}

function waitForSpellDrag(d) {
    // Keep taps and swipes native. Only a stationary hold can start a touch drag.
    d.spellTouch = true;
    d.holdTimer = setTimeout(() => {
        if (pendingDrag !== d) return;
        if (!d.el.isConnected || d.p !== c() || tab !== 1 || spellView !== 'mine' ||
            dragged || document.querySelector('dialog[open]') ||
            !Array.from(gearTargets('[data-spell-slot]')).some(slot => validDrop(d,slot))) {
            clearPendingDrag();
            return;
        }
        beginItemDrag(d, {clientX:d.x,clientY:d.y});
    }, 360);
}

function updateItemDrag(e) {
    let d = dragged || pendingDrag;
    if (!d || d.pointerId !== e.pointerId)
        return;
    if (!dragged) {
        const distance = Math.hypot(e.clientX - d.x, e.clientY - d.y);
        if (d.spellTouch) {
            if (distance >= 8) clearPendingDrag();
            return;
        }
        if (distance < 5)
            return;
        if (!d.el.isConnected || d.p !== c()) {
            pendingDrag = null;
            return;
        }
        beginItemDrag(d, e);
    }
    e.preventDefault();
    d.tile.style.left = e.clientX + 'px';
    d.tile.style.top = e.clientY + 'px';
    gearTargets('.drop-target').forEach(el => el.classList.remove('drop-target'));
    document.querySelector('#characterSheet .hero .portrait')?.classList.remove('drop-target');
    const el = dragTarget(e);
    if (el?.classList.contains('drop-valid'))
        el.classList.add('drop-target');
}

function endItemDrag(e, cancel = false) {
    if (pendingDrag && (!e || e.pointerId === pendingDrag.pointerId))
        clearPendingDrag();
    const d = dragged;
    if (!d || (e && e.pointerId !== d.pointerId))
        return;
    dragged = null;
    suppressDragClickUntil = performance.now() + 350;
    document.body.classList.remove('item-dragging');
    clearDragMarks();
    try {
        if (d.el.hasPointerCapture(d.pointerId))
            d.el.releasePointerCapture(d.pointerId);
    }
    catch {
    }
    const el = !cancel && e ? dragTarget(e) : null;
    const same = el === d.el;
    let ok = false;
    if (validDrop(d, el)) {
        if (el.matches('#characterSheet .hero .portrait')) {
            ok = quickConsumeAtPortrait(d.p, d.i);
        }
        else if (d.kind === 'spell')
            ok = prepareSpell(d.p, d.i, +el.dataset.spellSlot);
        else if (el.hasAttribute('data-weapon-empty'))
            ok = prepareFromBag(d.p, d.i);
        else if (d.kind === 'bag' && el.dataset.bag !== undefined) {
            ok = moveBag(d.p, d.i, +el.dataset.bag);
            if (ok)
                render();
        }
        else
            ok = d.kind==='bag'&&bag(d.p)[d.i]?.alchemy25?alUse(d.p,d.i):commitEquipment(d.p, dragPlan(d.p, d, el));
    }
    if (ok) {
        d.tile.remove();
        d.el.classList.remove('drag-source');
        return;
    }
    if (!d.el.isConnected) {
        d.tile.remove();
        return;
    }
    const rect = d.el.getBoundingClientRect();
    returnTile = d.tile;
    d.tile.classList.add('returning');
    d.tile.style.left = (rect.left + rect.width / 2) + 'px';
    d.tile.style.top = (rect.top + rect.height / 2) + 'px';
    setTimeout(() => {
        d.tile.remove();
        if (returnTile === d.tile) {
            returnTile = null;
            d.el.classList.remove('drag-source');
            if (!cancel && !same && d.el.isConnected) {
                d.el.classList.remove('drop-rejected');
                void d.el.offsetWidth;
                d.el.classList.add('drop-rejected');
                setTimeout(() => d.el.classList.remove('drop-rejected'), 320);
            }
        }
    }, 180);
}
onGearSurface('pointerdown', e => {
    if(tab===4)return; // O arraste da carroça controla esta tela, preservando o clique normal.
    if (e.button !== 0 || !e.isPrimary || dragged || !state.characters[state.active])
        return;
    const el = e.target.closest('[data-bag],[data-gear],[data-spell-id]');
    if (!el || !el.classList.contains('occupied'))
        return;
    if (el.dataset.spellId) {
        if (spellView !== 'mine') return;
        pendingDrag = { p: c(), i: el.dataset.spellId, kind: 'spell', el, pointerId: e.pointerId, x: e.clientX, y: e.clientY };
        if (e.pointerType === 'touch') waitForSpellDrag(pendingDrag);
        return;
    }
    const kind = el.dataset.bag !== undefined ? 'bag' : 'gear';
    let i = +el.dataset[kind];
    if (kind === 'gear' && i === 5 && weaponTwoHand(equipment(c())[3]))
        i = 3;
    if (!(kind === 'bag' ? bag()[i] : equipment(c())[i]))
        return;
    pendingDrag = { p: c(), i, kind, el, pointerId: e.pointerId, x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && !e.isPrimary && (pendingDrag?.spellTouch || dragged?.spellTouch))
        endItemDrag(null, true);
}, true);
window.addEventListener('pointermove', updateItemDrag, { passive: false });
window.addEventListener('pointerup', e => endItemDrag(e));
window.addEventListener('pointercancel', e => endItemDrag(e, true));
window.addEventListener('blur', () => endItemDrag(null, true));
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (dragged || pendingDrag)) {
        e.preventDefault();
        endItemDrag(null, true);
    }
});
onGearSurface('click', e => {
    if (e.detail !== 0 && performance.now() < suppressDragClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
    }
}, true);
onGearSurface('dragstart', e => { if (tab !== 4) e.preventDefault(); });
// Inspection card mounted outside inventory stacking contexts.
// ==============================================================================
// INSPEÇÃO DE ITENS
// ==============================================================================
const inspect = document.createElement('aside');
inspect.className = 'item-inspect';
inspect.hidden = true;
document.body.append(inspect);
let inspected = null;
function hideInspect() {
    inspect.hidden = true;
    inspected = null;
}

function inspectItem(el) {
    if (dragged || document.querySelector('dialog[open]') || !state.characters[state.active])
        return;
    const p = c(), i = +(el.dataset.gear ?? el.dataset.bag), eq = el.dataset.gear !== undefined, ghost = eq && i === 5 && weaponTwoHand(equipment(p)[3]), x = el.dataset.marketList !== undefined ? market().listings.find(l => l.id === el.dataset.marketList)?.item : el.dataset.marketStock !== undefined ? market().npcs.find(n => n.id === marketNpc)?.stock[+el.dataset.marketStock] : eq ? equipment(p)[ghost ? 3 : i] : bag(p)[i];
    if (!x) {
        hideInspect();
        return;
    }
    const ammo = ghost && x.attack === 'Distância' && x.ammo?.enabled;
    const color = RAR_COLORS[RARITIES.indexOf(x.rarity)] || RAR_COLORS[0];
    const rows = [];
    if(el.dataset.marketStock!==undefined){
 const price=market().npcs.find(n=>n.id===marketNpc)?.prices?.[x.id]?.sell||marketShelfPrice(x);
 rows.push('Preço: '+moneyText(price));
 }
 if (!ammo&&forgeInfo(x)) rows.push(forgeInfo(x));
 if(!ammo&&prepSummary25(x))rows.push(...enhancement25(x).map(([,name,effect])=>name+': '+effect));
    if (ammo)
        rows.push('Munição: ' + x.ammo.name, `${x.ammo.current} / ${x.ammo.max}`);
    else {
        if (x.category === 'Armas') {
            rows.push(`${family21(x)} · ${x.attack} · ${x.attribute} · ${weaponTwoHand(x)?2:1} mão(s)`, `Acerto: ${sign(x.hit || 0)}`, weaponDamage25(x));
            if (x.ammo?.enabled)
                rows.push(`${x.ammo.name}: ${x.ammo.current}/${x.ammo.max}`);
            if (x.charges?.enabled)
                rows.push(`Cargas: ${x.charges.current}/${x.charges.max}`, `Dano adicional: ${diceText(x.charges.damage)}`);
        }
        if (x.category === 'Armaduras')
            rows.push(x.armorType);
        if (['Armaduras', 'Escudos'].includes(x.category))
            rows.push('CA ' + sign(x.ca || 0));

        if (x.category === 'Consumíveis')
            rows.push(`${x.consumption?.type || 'Narrativo'} · ${diceText(x.consumption?.amount)}`);
        if(perishText24(x))rows.push(perishText24(x));
        if(perishSpoiled24(x))rows.push('Estragado · Sem valor comercial');
        if(x.category==='Consumíveis'&&x.consumption?.type==='Aplicar condição')rows.push(x.consumption.condition);
        if (stackable(x))
            rows.push('Quantidade: ' + x.quantity);
        for (const b of bonuses815(x))
            rows.push(`${b.kind}: ${sign(b.value)}`);
        for (const eff of x.effects || [])
            rows.push(`${eff.kind} · ${eff.chance ?? 100}%`);
    }
    inspect.style.setProperty('--item-rarity', color);
    inspect.innerHTML = `<div class="inspect-art">${ammo ? `<img src="${artCatalog.Aljava}" alt="Aljava">` : imageMarkup(x)}</div><div class="inspect-details"><h3 class="inspectTitle25">${esc(ammo ? 'Aljava' : x.name)}${ammo?'':smithTag25(x)}</h3><small style="color:var(--item-rarity)">${esc(x.forgeRule?x.rarity:x.rarity + ' · ' + x.category)}</small>${rows.map(t => `<p>${inscription813(t,x.forgeSpell?.name)}</p>`).join('')}${!ammo && (x.legendaryKey || x.uniqueArtifact || x.description) && !(eq && !compatible(p,x) && [...generatedDescriptions87.values()].includes(x.description)) ? `<p class="inspect-desc">${esc(x.legendaryKey || x.uniqueArtifact ? 'Arma lendária única' : x.description)}</p>` : ''}</div>`;
    inspected = el;
    inspect.hidden = false;
    const r = el.getBoundingClientRect(), w = inspect.offsetWidth, h = inspect.offsetHeight;
    let left = r.right + 10;
    if (left + w > innerWidth - 8)
        left = r.left - w - 10;
    left = clamp(left, 8, Math.max(8, innerWidth - w - 8));
    inspect.style.left = left + 'px';
    inspect.style.top = clamp(r.top + (r.height - h) / 2, 8, Math.max(8, innerHeight - h - 8)) + 'px';
}
onGearSurface('pointerover', e => {
    if (e.pointerType === 'touch')
        return;
    const el = e.target.closest('.slot.occupied');
    if (el && el !== inspected)
        inspectItem(el);
});
onGearSurface('pointerout', e => {
    if (inspected && !inspected.contains(e.relatedTarget))
        hideInspect();
});
onGearSurface('focusin', e => {
    const el = e.target.closest('.slot.occupied');
    if (el)
        inspectItem(el);
});
onGearSurface('focusout', hideInspect);
onGearSurface('click', hideInspect, true);
onGearSurface('dragstart', hideInspect, true);
window.addEventListener('scroll', hideInspect, true);
window.addEventListener('resize', hideInspect);
const inspectObserver = new MutationObserver(() => { if (inspected && !inspected.isConnected) hideInspect(); });
for (const root of [$('content'), $('heroEquipment')]) inspectObserver.observe(root, {childList:true,subtree:true});
// Restore potions using the approved dice renderer; one consumption per roll.
// ==============================================================================
// CONSUMÍVEIS E ARMAS PREPARADAS
// ==============================================================================
let pendingPotion = null;
async function consumeItem(p, i) {
    if (deployed42(p.marketId)||arenaState()?.participants.some(x => x.kind === 'player' && x.playerId === p.marketId))
        return toast('Use os consumíveis pela Arena durante o encontro.');
    perishSweep24();i=perishOldest24(p,i);
    const x = bag(p)[i];
    if (!x || x.category !== 'Consumíveis' || x.quantity < 1 || pendingPotion)
        return;
    const type = x.consumption?.type || 'Narrativo';
    if(type==='Aplicar condição')return perishCondition24(p,i,x);
    if (type === 'Narrativo') {
        x.quantity--;
        if (x.quantity === 0)
            bag(p)[i] = null;
        render();
        toast(x.name + ' consumido.');
        return;
    }
    if (type === 'Remover condições' || type === 'Remover condição') {
        const list = p.restState?.conditions || [];
        const removed = consumableCureTargets(x, list);
        if (!removed.length && !(x.consumption?.extraEffects||[]).length)
            return toast('O personagem não possui condições elegíveis para essa poção.');
        p.restState ??= { conditions: [], cooldowns: {} };
        p.restState.conditions = list.filter(v => !removed.includes(conditionKindOf(v)));
        const extraInfo=chestPotionApplyOutside(p,x);
        x.quantity--;
        if (!x.quantity) bag(p)[i] = null;
        render();
        playResourceSound('cleanse');
        toast(`${x.name}: ${removed.length} condição(ões) removida(s): ${removed.join(', ')}.`+(extraInfo?' Efeito extra: '+extraInfo+'.':''));
        return;
    }
    if (!['Restaurar PV', 'Restaurar PM'].includes(type)) {
        toast('Este efeito será integrado ao sistema de condições e combate.');
        return;
    }
    const full=type==='Restaurar PV'?p.hp>=Rules.maxHP(p):p.mp>=Rules.maxMP(p);
    if(full&&!(x.consumption?.extraEffects||[]).length)return toast(type==='Restaurar PV'?'PV completos.':'PM completos.');
    // Recuperações fixas não devem abrir rolagem ou herdar dados anteriores.
    const fixedAmount = Number(x.consumption?.amount?.fixed || 0);
    if (!DICE_KINDS.some(k => Number(x.consumption?.amount?.[k]) > 0)) {
        const k = type === 'Restaurar PV' ? 'hp' : 'mp';
        const gain = Math.min(Math.max(0, fixedAmount), Math.max(0, (k === 'hp' ? Rules.maxHP(p) : Rules.maxMP(p)) - p[k]));
        p[k] += gain;
        const extraInfo=chestPotionApplyOutside(p,x);
        x.quantity--;
        if (!x.quantity) bag(p)[i] = null;
        render();
        playResourceSound(k === 'hp' ? 'heal' : 'mana');
        toast(`${x.name}: +${gain} ${k === 'hp' ? 'PV' : 'PM'}.`+(extraInfo?' Efeito extra: '+extraInfo+'.':''));
        return;
    }
    const d = x.consumption.amount || {}, counts = DICE_KINDS.map(k => [k, Math.max(0, Math.floor(number(d[k])))]), count = counts.reduce((a, v) => a + v[1], 0);
    if (count > 40) {
        toast('A mesa suporta até 40 dados por rolagem. Ajuste a receita.');
        return;
    }
    if ($('diceDialog').open)
        return;
    openRoll();
    $('diceTitle').textContent = x.name;
    $('dicePick').hidden = true;
    $('diceClear').hidden = true;
    $('diceRoll').hidden = true;
    pendingPotion = { p, i, id: x.id, name: x.name, type, fixed: number(d.fixed) };
    for (const [k, n] of counts)
        for (let j = 0; j < n; j++)
            appendDie(k);
    if (!count) {
        $('diceStage').textContent = 'Recuperação de valor fixo';
        finishPotion();
    }
}

function finishPotion() {
    const roll = pendingPotion;
    if (!roll)
        return;
    pendingPotion = null;
    const { p, i, id, type, fixed } = roll, x = bag(p)[i];
    if (!x || x.id !== id || x.quantity < 1)
        return;
    const k = type === 'Restaurar PV' ? 'hp' : 'mp', label = k === 'hp' ? 'PV' : 'PM', total = Math.max(0, tableDice.reduce((a, it) => a + it.n, 0) + fixed), max = k === 'hp' ? Rules.maxHP(p) : Rules.maxMP(p), gain = Math.min(total, Math.max(0, max - p[k]));
    p[k] += gain;
    const extraInfo=chestPotionApplyOutside(p,x);
    x.quantity--;
    if (!x.quantity)
        bag(p)[i] = null;
    render();
    if ($('diceDialog').open) {
        const sum = $('diceSummary');
        sum.textContent = tableDice.map(it => `D${it.d}: ${it.n}`).join(' + ') + (fixed ? ` ${sign(fixed)} fixo` : '');
        const result = document.createElement('strong');
        result.className = 'roll-total';
        result.textContent = `+${gain} ${label}`;
        sum.append(result);
        const hint = document.createElement('small');
        hint.textContent = `Recuperação rolada: ${total} · ${x.quantity} restante(s)`;
        sum.append(hint);
    }
    playResourceSound(k === 'hp' ? 'heal' : 'mana');
    toast(`${roll.name}: +${gain} ${label}`+(extraInfo?' · '+extraInfo:''));
}

// Armas preparadas: a mão principal é a arma ativa; reservas nunca concedem bônus.
function reserves(p = c()) {
    if (!Array.isArray(p.preparedWeapons))
        p.preparedWeapons = [];
    return p.preparedWeapons;
}

function activeWeapon(p = c()) {
    const w = equipment(p)[3];
    return w?.category === 'Armas' ? w : null;
}

// Uma arma de uma mão já equipada no slot auxiliar participa da lista de
// preparadas SEM sair do equipamento, criar cópia ou ativar bônus passivos.
// Escudos jamais são elegíveis, mesmo ocupando o mesmo slot.
function offhandWeapon(p = c()) {
    const es = equipment(p), x = es[5];
    return x?.category === 'Armas' && !weaponTwoHand(x) && !weaponTwoHand(es[3]) ? x : null;
}

function preparedTotal(p = c()) {
    return reserves(p).length + (activeWeapon(p) ? 1 : 0) + (offhandWeapon(p) ? 1 : 0);
}

function chargeReady(w) {
    return !!(w?.charges?.enabled && number(w.charges.current) >= Math.max(1, number(w.charges.cost)) && (w.charges.activation === 'Automática' || w.chargeArmed));
}

function preparedWeaponList(p) {
    const limit = preparedCapacity('weapon', p), a = activeWeapon(p), aux = offhandWeapon(p), r = reserves(p), items = [...(a ? [{ x: a, k: 'active' }] : []), ...(aux ? [{ x: aux, k: 'offhand' }] : []), ...r.map((x, i) => ({ x, k: String(i) }))];
    return `<div class="prepared-list">${Array.from({ length: Math.max(5, items.length) }, (_, i) => {
        const it = items[i], locked = i >= limit && it?.k !== 'offhand';
        if (!it)
            return `<button type="button" class="prepared-row ${locked ? 'locked' : ''}" data-weapon-empty ${locked ? `data-locked-kind="weapon" data-locked-index="${i}" aria-disabled="true"` : ''}><img src="${gearArt[3]}" alt=""><div>${locked ? 'Bloqueado' : '+ Preparar arma'}<small>${locked ? 'Indisponível' : 'Clique ou arraste da mochila'}</small></div></button>`;
        const { x, k } = it;
        return `<button type="button" class="prepared-row prepared-weapon ${k === 'active' ? 'weapon-active' : ''} ${locked ? 'weapon-overflow' : ''}" data-prepared-weapon="${k}" aria-label="${esc(x.name+' · '+(k==='active'?'Ativa':k==='offhand'?'Mão auxiliar':locked?'Acima do limite':'Preparada'))}" title="${esc([k==='active'?'Ativa':k==='offhand'?'Mão auxiliar':locked?'Acima do limite':'Preparada',x.ammo?.enabled?x.ammo.name+' '+x.ammo.current+'/'+x.ammo.max:'',x.charges?.enabled?'Cargas '+x.charges.current+'/'+x.charges.max:''].filter(Boolean).join(' · '))}">${itemArt(x)?`<img class="item-art" alt="" src="${esc(itemArt(x))}">`:''}<div><span>${esc(x.name)}</span></div></button>`;
    }).join('')}</div><small>${items.length} / ${limit} preparados</small>${items.length > limit ? '<p class="weapon-overflow-note">Limite excedido: devolva reservas à mochila ou libere a mão auxiliar.</p>' : ''}`;
}

function prepareFromBag(p, i) {
    const x = bag(p)[i];
    if (x?.category !== 'Armas')
        return false;
    if (preparedTotal(p) >= preparedCapacity('weapon', p)) {
        toast('Limite de armas preparadas atingido.');
        return false;
    }
    if (!activeWeapon(p)) {
        const plan = equipPlan(p, i, 3);
        if (!plan) {
            toast('Não há espaço para a troca de equipamentos.');
            return false;
        }
        return commitEquipment(p, plan);
    }
    bag(p)[i] = null;
    reserves(p).push(x);
    render();
    return true;
}

function choosePrepared() {
    if (preparedTotal() >= preparedCapacity('weapon', c()))
        return toast('Limite de armas preparadas atingido.');
    const opts = bag().map((x, i) => x?.category === 'Armas' ? `<button type="button" data-prepare-bag="${i}">${esc(x.name)}</button>` : '').join('');
    itemDialog.innerHTML = '<h2>Preparar arma da mochila</h2>' + (opts || '<p>Nenhuma arma na mochila.</p>') + '<button type="button" data-item-close>Cancelar</button>';
    itemDialog.showModal();
}

function switchPrepared(p, i) {
    // A arma auxiliar já está equipada: trocar as mãos, não copiar para reservas.
    // O escudo não passa neste teste e continua no slot defensivo.
    if (i === 'offhand') {
        const aux = offhandWeapon(p);
        if (!aux)
            return false;
        const es = equipment(p).slice(), main = activeWeapon(p);
        es[3] = aux;
        es[5] = main && !weaponTwoHand(main) ? main : null;
        p.equipmentSlots = es;
        render();
        return true;
    }
    if (!Number.isInteger(i) || i < 0)
        return false;
    const r = reserves(p), x = r[i], a = activeWeapon(p);
    if (!x || x.category !== 'Armas' || i + (a ? 1 : 0) + (offhandWeapon(p) ? 1 : 0) >= preparedCapacity('weapon', p))
        return false;
    const es = equipment(p).slice(), rs = r.slice(), trial = { ...p, bagSlots: bag(p).slice(), equipmentSlots: es, preparedWeapons: rs };
    rs.splice(i, 1);
    if (a)
        rs.splice(i, 0, a);
    es[3] = x;
    if (weaponTwoHand(x) && es[5]) {
        const old = es[5];
        es[5] = null;
        if (!bagPlace(trial, old)) {
            toast('Libere espaço na mochila para a mão auxiliar.');
            return false;
        }
    }
    p.bagSlots = trial.bagSlots;
    p.equipmentSlots = es;
    p.preparedWeapons = rs;
    render();
    return true;
}

function returnPrepared(p, i) {
    const x = reserves(p)[i];
    if (!x)
        return false;
    if (!bagPlace(p, x)) {
        toast('Mochila cheia.');
        return false;
    }
    reserves(p).splice(i, 1);
    render();
    return true;
}

function weaponResourceButtons(x, k) {
    return `${x.ammo?.enabled ? `<button type="button" data-weapon-resource="ammo" data-weapon-key="${k}">${esc(x.ammo.name)}: ${x.ammo.current}/${x.ammo.max} · Ajustar</button>` : ''}${x.charges?.enabled ? `<button type="button" data-weapon-resource="charges" data-weapon-key="${k}">Cargas: ${x.charges.current}/${x.charges.max} · Ajustar</button>${x.charges.activation === 'Manual' && k === 'active' ? `<button type="button" data-weapon-arm="${k}">${x.chargeArmed ? 'Desativar' : 'Ativar'} carga no próximo ataque</button>` : ''}` : ''}`;
}

function weaponByKey(k, p = c()) {
    return k === 'active' ? activeWeapon(p) : k === 'offhand' ? offhandWeapon(p) : reserves(p)[Number(k)];
}

function smithTag25(x){
 const n=x?.category==='Armas'?forgeLevel(x):0;
 return n?`<span class="smithTag25" aria-label="Afiação +${n}">+${n}</span>`:'';
}
function weaponDamage25(x){
 const n=forgeLevel(x);
 return 'Dano: '+diceText(x.damage)+(n?' + '+n:'');
}
function preparedFacts25(x){
 const rows=[x.rarity+' · '+family21(x)+' · '+(weaponTwoHand(x)?'2 mãos':'1 mão')];
 if(x.basicAttack!==false)rows.push(x.attack+' · '+x.attribute+' · Acerto '+sign(x.hit||0),weaponDamage25(x));
 if(canConjureWith(x))rows.push('Conjuração · '+clamp(Math.trunc(number(x.spellCapacity??1)),1,5)+' espaço(s)');
 if(x.ammo?.enabled)rows.push(x.ammo.name+': '+x.ammo.current+'/'+x.ammo.max);
 if(x.charges?.enabled)rows.push('Cargas: '+x.charges.current+'/'+x.charges.max+' · Dano adicional: '+diceText(x.charges.damage));
 const bonuses=bonuses815(x).map(b=>b.kind+' '+sign(b.value));
 if(bonuses.length)rows.push(bonuses.join(' · '));
 for(const e of x.effects||[])rows.push(x.legendaryKey?(e.condition||e.kind)+' · '+e.chance+'% ao acertar'+(e.intensity==='1'?'':' · '+e.intensity):e.kind);
 return '<div class="preparedFacts25">'+rows.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
}
function preparedMenu(k) {
    const x = weaponByKey(k);
    if (!x)
        return;
    const i = Number(k), aux = k === 'offhand', locked = !aux && k !== 'active' && i + (activeWeapon() ? 1 : 0) + (offhandWeapon() ? 1 : 0) >= preparedCapacity('weapon', c());
    itemDialog.innerHTML = `<div class="item-heading preparedHeading25">${itemArt(x)?`<img class="item-art" src="${esc(itemArt(x))}" alt="">`:''}<h2>${esc(x.name)}</h2>${smithTag25(x)}</div>${preparedFacts25(x)}${k === 'active' ? '<p>Arma ativa</p>' : `<button type="button" data-activate-weapon="${k}" ${locked ? 'disabled' : ''}>Tornar ativa</button>`}${weaponResourceButtons(x, k)}${k === 'active' ? '<button type="button" data-unequip="3">Devolver à mochila</button>' : aux ? '<button type="button" data-unequip="5">Desequipar da mão auxiliar</button>' : `<button type="button" data-return-weapon="${k}">Devolver à mochila</button>`}<button type="button" data-item-close>Fechar</button>`;
    itemDialog.showModal();
}
$('content').addEventListener('click', e => {
    const b = e.target.closest('[data-prepared-weapon],[data-weapon-empty]');
    if (!b || !state.characters[state.active])
        return;
    if (b.hasAttribute('data-weapon-empty'))
        choosePrepared();
    else
        preparedMenu(b.dataset.preparedWeapon);
});
itemDialog.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b)
        return;
    const d = b.dataset, p = c();
    if (d.prepareBag !== undefined) {
        itemDialog.close();
        prepareFromBag(p, +d.prepareBag);
    }
    else if (d.activateWeapon !== undefined) {
        itemDialog.close();
        switchPrepared(p, d.activateWeapon === 'offhand' ? 'offhand' : +d.activateWeapon);
    }
    else if (d.returnWeapon !== undefined) {
        itemDialog.close();
        returnPrepared(p, +d.returnWeapon);
    }
    else if (d.weaponResource) {
        const x = weaponByKey(d.weaponKey, p), r = x?.[d.weaponResource];
        if (!r)
            return;
        itemDialog.close();
        const val = await openSiteDialog({ title: d.weaponResource === 'ammo' ? r.name : 'Cargas mágicas', message: 'Quantidade atual (máximo ' + r.max + ')', value: r.current });
        if (typeof val === 'number') {
            r.current = clamp(Math.floor(val), 0, number(r.max));
            if (!r.current && d.weaponResource === 'charges')
                x.chargeArmed = false;
            render();
        }
    }
    else if (d.weaponArm !== undefined) {
        const x = weaponByKey(d.weaponArm, p);
        if (!x)
            return;
        itemDialog.close();
        if (number(x.charges.current) < Math.max(1, number(x.charges.cost)))
            return toast('Cargas insuficientes.');
        x.chargeArmed = !x.chargeArmed;
        render();
        toast(x.chargeArmed ? 'Carga preparada para o próximo ataque.' : 'Carga desativada.');
    }
});
// Habilidades: modelos imutáveis, cópias independentes por ficha e perfis de evolução.

