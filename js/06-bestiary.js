

// ==============================================================================
// BESTIÁRIO
// ==============================================================================
const BEAST_ART = {
    "Goblin": "assets/images/0d2bfbc1ebd57cec921429ca.webp", "Esqueleto": "assets/images/4a1764fb7730ec1764f5eaaa.webp", "Troll": "assets/images/1a8e33337cb326327978a9f9.webp", "Guarda": "assets/images/41e8adeb91f4cbb28ecdbff1.webp", "Lobo": "assets/images/f97ae16e086467a148fed11b.webp", "Aranha gigante": "assets/images/74d8dc5674a50c841ca7df14.webp", "Golem": "assets/images/422082fef19e52244a5cc68a.webp", "Dragão": "assets/images/4210e66a0ca88a219f72140c.webp", "Rato gigante": "assets/images/54d7fc3767217d97c3d09bff.webp", "Zumbi": "assets/images/962d3a432d420147308739d3.webp", "Fantasma": "assets/images/380c5ab3bf9015fc31c6b6ce.webp", "Orc": "assets/images/350ab360f0ec953e6bdf2058.webp", "Ogro": "assets/images/7c532ae5b5a79e53325a1880.webp", "Minotauro": "assets/images/3833c3d63647f7bca2f9d48c.webp", "Harpia": "assets/images/c4264d95d8ff8928b9ab2555.webp", "Lobisomem": "assets/images/16f53ff3efbd0840ee02d286.webp", "Vampiro": "assets/images/86532895e25b17fd98ab0851.webp", "Demônio": "assets/images/308deb49f158604dacfe997d.webp", "Geleia": "assets/images/f269053fd5268f6dac073d49.webp", "Serpente": "assets/images/669f0bd651c23fdd959144a8.webp", "Grifo": "assets/images/1b5685174bf2bbc6b501d33d.webp", "Elemental de fogo": "assets/images/42f09c101ad52467a2390626.webp", "Bandido": "assets/images/e4c00532824b63cd9cbc2305.webp", "Necromante": "assets/images/a58b8061927bebe34f4e2e3c.webp"
};
const beastDialog = document.createElement('dialog');
beastDialog.id = 'beastDialog';
document.body.append(beastDialog);
let beastDraft = null, beastSearch = '', beastAttackDraft = null, beastAttackIndex = -1;
function bestiary() {
    if (!Array.isArray(state.bestiary))
        state.bestiary = [];
    return state.bestiary;
}

function beastImage(x) {
    return x.image || BEAST_ART[x.art] || (x.npcRole?racePortrait('Humano'):BEAST_ART.Goblin);
}

function blankBeast(art = 'Goblin') {
    return {
        id: itemId(), name: '', art, image: '', description: '', level: 1, hp: 10, mp: 0, ca: 10, attrs: [10, 10, 10, 10, 10, 10], initiative: 0, movement: 9, attacks: [], learnedSkills: [], learnedSpells: [], equipment: []
    };
}


// v0.9.41: modelos originais calculados em memória, nunca inseridos automaticamente
// no save do mestre. Os itens e poderes são cópias dos catálogos existentes.
const BEAST_PRESET_DATA = [
 // nome, arte, nível, PV, PM, CA, atributo principal, ataques, itens, magias, habilidades
 ['Rato Gigante','Rato gigante',1,12,0,11,12,[['Mordida',1,4]],[],[],[]],
 ['Lobo','Lobo',2,19,0,12,14,[['Mordida',2,6],['Garras',2,4]],[],[],[]],
 ['Goblin','Goblin',2,16,0,12,12,[['Adaga',2,4]],['Adaga','Poção vermelha pequena'],[],['Ataque Furtivo']],
 ['Esqueleto','Esqueleto',3,25,0,12,14,[['Espada',3,6]],['Espada'],[],[]],
 ['Bandido','Bandido',3,29,0,12,13,[['Adaga',3,6]],['Adaga','Poção vermelha pequena'],[],['Ataque Furtivo']],
 ['Zumbi','Zumbi',3,35,0,10,15,[['Golpe brutal',2,6]],[],[],[]],
 ['Guarda','Guarda',4,47,0,15,15,[['Espada',4,8]],['Espada','Escudo de Ferro','Gibão de Couro'],[],['Postura Defensiva']],
 ['Aranha Gigante','Aranha gigante',5,49,0,13,16,[['Mordida venenosa',5,8]],[],[],['Golpe Venenoso']],
 ['Orc','Orc',5,59,0,13,18,[['Machado',5,8]],['Machado','Couro Reforçado'],[],['Golpe Poderoso']],
 ['Serpente','Serpente',6,54,0,14,16,[['Mordida venenosa',6,8]],[],[],['Golpe Venenoso']],
 ['Geleia','Geleia',6,72,0,11,17,[['Toque corrosivo',5,10]],[],['Gota Ácida'],[]],
 ['Harpia','Harpia',6,62,8,14,16,[['Garras',6,8]],[],['Rajada de Vento'],['Esquiva']],
 ['Troll','Troll',7,105,0,13,20,[['Garras',7,10]],[],[],['Segundo Fôlego']],
 ['Ogro','Ogro',8,118,0,12,21,[['Clava',8,12]],['Maça'],[],['Golpe Brutal']],
 ['Minotauro','Minotauro',9,132,0,15,22,[['Machado pesado',9,12],['Investida',9,10]],['Machado'],[],['Golpe Poderoso']],
 ['Grifo','Grifo',9,115,0,16,19,[['Garras',9,10],['Bicada',9,8]],[],[],['Ataque Giratório']],
 ['Fantasma','Fantasma',10,104,35,17,17,[['Toque espectral',10,10]],[],['Dardo Sombrio','Véu Ilusório'],[]],
 ['Lobisomem','Lobisomem',11,150,0,16,21,[['Garras',11,12],['Mordida',10,10]],[],[],['Segundo Fôlego']],
 ['Golem','Golem',12,205,0,19,24,[['Punho de pedra',12,12]],[],[],['Resistência Selvagem']],
 ['Elemental de Fogo','Elemental de fogo',13,190,65,18,21,[['Toque flamejante',13,12]],[],['Chama Fugaz','Faísca Elétrica'],[]],
 ['Necromante','Necromante',14,168,95,17,18,[['Cajado',12,8]],['Cajado','Poção azul média','Poção vermelha média'],['Dardo Sombrio','Míssil Arcano'],[]],
 ['Vampiro','Vampiro',15,230,85,19,23,[['Mordida',15,12]],[],['Dardo Sombrio','Véu Ilusório'],['Segundo Fôlego']],
 ['Demônio','Demônio',17,310,110,21,25,[['Garras infernais',17,12],['Golpe demoníaco',16,12]],[],['Chama Fugaz','Dardo Sombrio'],['Golpe Brutal']],
 ['Dragão','Dragão',20,520,180,25,30,[['Garras dracônicas',20,12],['Mordida colossal',20,20],['Sopro de fogo',21,20]],[],['Chama Fugaz','Míssil Arcano','Escudo Protetor'],['Resistência Selvagem']]
];
function beastPresetAttack(name, bonus, sides, level) {
    return {
        id: itemId(), name, description: '',
        hitBonus: bonus, type: /sopro|espectral|flamejante|corrosivo/i.test(name) ? 'Mágico' : 'Físico',
        target: 'Inimigos', maxTargets: /sopro/i.test(name) ? 3 : 1,
        cost: /sopro/i.test(name) ? 10 : 0, cooldown: /sopro/i.test(name) ? 3 : 0,
        cooldownUnit: 'Turnos', requiresHit: true,
        dice: { [sides]: Math.max(1, Math.min(4, Math.ceil(level / 7))) }, effects: []
    };
}
function beastPresetEquipment(name) {
    // Não criar modelos de equipamentos novos ou modificar os itens originais.
    const exact = BAG_BASIC_MODELS.find(x => x.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'));
    const fallback = BAG_BASIC_MODELS.find(x => x.name.toLocaleLowerCase('pt-BR').startsWith(name.toLocaleLowerCase('pt-BR')));
    return exact || fallback || null;
}
// v1.0.1 — Progressão exclusivamente dos monstros; não altera SPELL_LIBRARY.
// Dados ofensivos são definidos por nível, com PM proporcional à potência.
function beastSpellTier(level) {
    const n = Math.max(1, Math.min(20, Math.trunc(Number(level) || 1)));
    if (n >= 20) return { dice: {10: 6}, cost: 18 };
    if (n >= 17) return { dice: {8: 5}, cost: 14 };
    if (n >= 14) return { dice: {8: 4}, cost: 11 };
    if (n >= 13) return { dice: {6: 4}, cost: 9 };
    if (n >= 10) return { dice: {6: 3}, cost: 7 };
    if (n >= 5) return { dice: {6: 2}, cost: 4 };
    return { dice: {4: 1}, cost: 1 };
}
function beastTuneSpell(spell, level) {
    const x = cloneItem(spell);
    const tier = beastSpellTier(level);
    const phases = [x.base, ...(Array.isArray(x.progress) ? x.progress : [])].filter(Boolean);
    for (const phase of phases) {
        const damage = (phase.effects || []).filter(e => e.kind === 'Dano independente');
        if (damage.length) {
            // Cada magia ofensiva conserva seus alvos e efeitos, ajustando só dano e PM.
            for (const effect of damage) effect.dice = { ...skillDice(), ...tier.dice };
            phase.costType = 'PM';
            phase.cost = tier.cost;
        } else if (phase.costType === 'PM') {
            // Base estável: evoluir repetidas vezes não acumula custos antigos.
            // Magias sem dano conservam sua natureza e efeitos originais.
            if (!Number.isFinite(phase.beastBaseCost))
                phase.beastBaseCost = Math.max(1, Math.trunc(Number(phase.cost) || 1));
            phase.cost = Math.min(12, phase.beastBaseCost + Math.ceil(level / 4));
        }
    }
    return x;
}
// v1.0.2 — Balanceamento independente de habilidades das criaturas.
// Não modifica SKILL_LIBRARY ou as habilidades dos jogadores.
function beastSkillTier(level) {
    const n = Math.max(1, Math.min(20, Math.trunc(Number(level) || 1)));
    if (n >= 20) return { damage: { 8: 4 }, heal: { 8: 4 }, cost: 15, bonus: 5 };
    if (n >= 17) return { damage: { 8: 4 }, heal: { 8: 3 }, cost: 12, bonus: 4 };
    if (n >= 14) return { damage: { 6: 4 }, heal: { 8: 3 }, cost: 10, bonus: 4 };
    if (n >= 10) return { damage: { 6: 3 }, heal: { 6: 3 }, cost: 7, bonus: 3 };
    if (n >= 5) return { damage: { 4: 2 }, heal: { 6: 2 }, cost: 4, bonus: 2 };
    return { damage: { 4: 1 }, heal: { 6: 1 }, cost: 2, bonus: 1 };
}
function beastTuneSkill(skill, level) {
    const result = cloneItem(skill);
    const tier = beastSkillTier(level);
    for (const phase of [result.base, ...(result.progress || [])].filter(Boolean)) {
        const effects = phase.effects || [];
        let power = false;
        for (const effect of effects) {
            if (['Dano adicional à arma', 'Dano independente'].includes(effect.kind)) {
                // Habilidades de múltiplos ataques podem ter dano extra zero intencional.
                const hasDamage = Object.entries(effect.dice || {}).some(([key, value]) => key !== 'fixed' && Number(value) > 0) || Number(effect.dice?.fixed) > 0;
                if (hasDamage) {
                    effect.dice = { ...skillDice(), ...tier.damage };
                    power = true;
                }
            } else if (['Restaurar PV', 'Restaurar PM'].includes(effect.kind)) {
                effect.dice = { ...skillDice(), ...tier.heal };
                power = true;
            } else if (effect.kind === 'Bônus de atributo/estatística') {
                // Preserva bônus negativos criados intencionalmente pelo mestre.
                if (Number(effect.amount) > 0) effect.amount = tier.bonus;
                power = true;
            }
            // Condições, chances, alvos, recargas e durações mantidos.
        }
        if (phase.costType === 'PM') {
            // Respeita o custo zero de habilidades originalmente gratuitas.
            if (Number(phase.cost) > 0) phase.cost = power ? tier.cost : Math.max(1, Math.ceil(tier.cost / 2));
        } else if (phase.costType === 'PV' && Number(phase.cost) > 0) {
            // Não converte consumo de PV em PM.
            phase.cost = Math.max(1, Math.ceil(tier.cost / 2));
        }
    }
    return result;
}
function beastRequiredPM(beast) {
    const powers = [...(beast.learnedSkills || []), ...(beast.learnedSpells || [])];
    const spellCosts = powers.flatMap(power => [power.base, ...(power.progress || [])].filter(Boolean))
        .filter(phase => phase.costType === 'PM').map(phase => Math.max(0, Number(phase.cost) || 0));
    const attackCosts = (beast.attacks || []).map(a => Math.max(0, Number(a.cost) || 0));
    return Math.max(0, ...spellCosts, ...attackCosts);
}
const ranks213={'Frágil':[.6,.8],Comum:[1,1],Elite:[1.5,1.2],Chefe:[2.5,1.4],'Chefe supremo':[4,1.6]};
const rank213=x=>Object.hasOwn(ranks213,x.rank213)?x.rank213:'Comum';
const compareBeasts213=(a,b)=>number(a.level)-number(b.level)||String(a.name).localeCompare(b.name,'pt-BR');
function tunePreset213(b,i){
 const rank=['Frágil','Comum','Frágil','Comum','Comum','Comum','Comum','Comum','Comum','Comum','Comum','Comum','Elite','Elite','Elite','Elite','Comum','Elite','Elite','Elite','Elite','Chefe','Chefe','Chefe supremo'][i];
 b.rank213=b.appliedRank213=rank;
 // Os perfis originais já incorporam a dificuldade de cada criatura.
 const hits=[ [4],[6,4],[4],[6],[6],[6],[8],[8],[8],[8],[10],[8],[6],[8],[10,8],[8,6],[8],[10,8],[12],[12],[8],[10],[12,10],[12,12,20] ][i];
 b.ca=[11,12,12,12,12,10,15,13,13,14,11,14,15,15,18,18,19,19,22,21,21,24,26,30][i];
 b.attacks.forEach((a,j)=>a.dice={[hits[j]]:b.level<7?1:b.level<15?2:3});
 const effect=(j,condition,chance,die=0,turns=1)=>{
   b.attacks[j].effects.push(skillEffect('Aplicar condição',{target:'Um inimigo',trigger:'Ao acertar ataque',condition,chance,turns,dice:{...skillDice(),...(die?{[die]:1}:{})},durationUnit:'Turnos próprios',dotUnit:'Turnos próprios'}));
 };
 switch(b.name){
  case 'Aranha Gigante':effect(0,'Envenenado',25,4,2);break;
  case 'Serpente':effect(0,'Envenenado',30,4,2);break;
  case 'Geleia':effect(0,'Exausto',25);break;
  case 'Ogro':effect(0,'Atordoado',15);break;
  case 'Minotauro':effect(1,'Caído',25);b.attacks[1].cooldown=2;break;
  case 'Fantasma':effect(0,'Amedrontado',35,0,2);break;
  case 'Lobisomem':effect(1,'Exausto',30);break;
  case 'Elemental de Fogo':effect(0,'Queimando',30,6,2);break;
  case 'Necromante':effect(0,'Cego',30);break;
  case 'Vampiro':b.attacks[0].drain213=true;break;
  case 'Demônio':effect(0,'Queimando',25,6,2);effect(1,'Amedrontado',35);break;
  case 'Dragão':b.attacks[1].dice.fixed=6;break;
 }
 return b;
}
function beastBalanceToLevel(x,target,fromLevel){
 const level=clamp(Math.trunc(Number(target)||1),1,20),source=clamp(Math.trunc(Number(fromLevel)||1),1,20);
 const before=JSON.stringify(x),rank=rank213(x);
 const previous=Object.hasOwn(ranks213,x.appliedRank213)?x.appliedRank213:'Comum';
 const ratio=(r,k,base)=>ranks213[r][k]/ranks213[base][k];
 // Cada valor manual novo passa a ser sua própria referência, sem arredondar ajustes anteriores.
 if(!x.scale213||typeof x.scale213!=='object'||Array.isArray(x.scale213))x.scale213={};
 const anchors=x.scale213;
 function scale(key,v,fn){
   let ref=anchors[key];
   if(!ref||ref.last!==v||!Number.isFinite(ref.value)||!Object.hasOwn(ranks213,ref.rank)||!Number.isFinite(ref.level))
      ref=anchors[key]={level:source,rank:previous,value:v};
   ref.last=fn(ref.value,level-ref.level,ref.rank,ref.level);
   return ref.last;
 }
 const hpAt=n=>10+5*n+Math.floor(n*n/12);
 x.hp=scale('hp',x.hp,(v,d,r,n)=>Math.max(1,Math.round(v*hpAt(level)/hpAt(n)*ratio(rank,0,r))));
 x.ca=scale('ca',x.ca,(v,d)=>Math.max(1,v+d));
 x.initiative=scale('ini',x.initiative,(v,d)=>v+Math.round(d/4));
 x.attrs=x.attrs.map((a,i)=>scale('a'+i,a,(v,d)=>Math.max(1,v+Math.round(d/3))));
 for(const a of x.attacks||[]){
   const key='attack:'+(a.id||x.attacks.indexOf(a))+':';
   a.hitBonus=scale(key+'hit',number(a.hitBonus),(v,d)=>v+d);
   const dice=a.dice||{};
   const shape=()=>JSON.stringify([...DICE_KINDS,'fixed'].map(k=>number(dice[k])));
   let base=anchors[key+'dice'];
   if(!base||base.last!==shape()||!Object.hasOwn(ranks213,base.rank)||!Number.isFinite(base.level)||!base.dice)
     base=anchors[key+'dice']={dice:{...dice},level:source,rank:previous};
   const mult=(level+4)/(base.level+4)*ratio(rank,1,base.rank);
   const src=base.dice;
   if(mult===1)a.dice={...src};
   else{
     let left=40,expected=number(src.fixed)*mult,rolled=0;
     const fresh={};
     for(const d of DICE_KINDS)if(src[d]>0){
       expected+=src[d]*(d+1)/2*mult;
       const count=Math.min(left,Math.floor(src[d]*mult));
       if(count){fresh[d]=count;rolled+=count*(d+1)/2;left-=count}
     }
     if(!rolled&&expected>0&&DICE_KINDS.some(d=>src[d]>0)){
       const side=[...DICE_KINDS].sort((a,b)=>b-a).find(d=>(d+1)/2<=expected+.5);
       if(side){fresh[side]=1;rolled=(side+1)/2}
     }
     const fixed=Math.round(expected-rolled);
     if(fixed||!rolled)fresh.fixed=fixed;
     a.dice=fresh;
   }
   base.last=JSON.stringify([...DICE_KINDS,'fixed'].map(k=>number(a.dice[k])));
   if(a.cost>0)a.cost=scale(key+'cost',a.cost,(v,d,r,n)=>Math.max(1,Math.round(v*(level+3)/(n+3))));
 }
 x.learnedSpells=(x.learnedSpells||[]).map(v=>beastTuneSpell(v,level));
 x.learnedSkills=(x.learnedSkills||[]).map(v=>beastTuneSkill(v,level));
 const need=beastRequiredPM(x);
 x.mp=scale('mp',number(x.mp),(v,d,r,n)=>d===0?v:Math.max(need*2,need||v||x.npcRole?level*3:0,Math.round(v*(level+3)/(n+3))));
 x.level=x.balanceLevel=level;
 x.appliedRank213=rank;
 return before!==JSON.stringify(x);
}

function beastStandardModels() {
    return BEAST_PRESET_DATA.map(([name, art, level, hp, mp, ca, main, attacks, items, magics, abilities], idx) => {
        const beast = blankBeast(art);
        beast.id = 'beast-standard-' + (idx + 1);
        beast.name = name;
        beast.description = '';
        beast.level = level; beast.balanceLevel = level; beast.hp = hp; beast.mp = mp; beast.ca = ca;
        beast.attrs = [main, Math.max(8, main-2), Math.max(10, main-1), Math.max(8, main-5), Math.max(8, main-4), Math.max(8, main-5)];
        beast.initiative = Math.floor((beast.attrs[1]-10)/2);
        beast.movement = ['Dragão','Grifo','Harpia'].includes(name) ? 18 : 9;
        beast.attacks = attacks.map(([n,b,d]) => beastPresetAttack(n,b,d,level));
        beast.equipment = items.map(beastPresetEquipment).filter(Boolean).map(x => cloneItem(x));
        beast.learnedSpells = magics.map(n => SPELL_LIBRARY.find(x => x.name === n)).filter(Boolean).map(x => beastTuneSpell(x, level));
        if (beast.learnedSpells.length && beast.mp === 0) beast.mp = Math.max(12, level * 3);
        beast.learnedSkills = abilities.map(n => SKILL_LIBRARY.find(x => x.name === n)).filter(Boolean).map(x => beastTuneSkill(x, level));
        const neededPM = beastRequiredPM(beast);
        if (neededPM > 0) beast.mp = Math.max(beast.mp, neededPM * 2, level * 3);
        beast.loot25=rules25(beast);return tunePreset213(beast,idx);
    });
}

function beastOpen() {
    // O Bestiário já faz parte da Biblioteca; a mesma tela gerencia todos os cadastros.
    beastDraft = null;
    libraryOpen('bestiary');
}

function beastCardFace(x) {
    return `<span class="beast-card-art"><img src="${esc(beastImage(x))}" alt="" loading="lazy"><span class="beast-card-shield beast-ca"><small>CA</small><b>${esc(x.ca)}</b></span><span class="beast-card-shield beast-level"><small>NV.</small><b>${esc(x.level)}</b></span></span><strong class="beast-card-name">${esc(x.name)}</strong><span class="beast-card-resources"><span class="beast-card-hp"><small>PV</small><b>${esc(x.hp)}</b></span><span class="beast-card-mp"><small>PM</small><b>${esc(x.mp)}</b></span></span>`;
}

function beastListTiles() {
    return bestiary().slice().sort(compareBeasts213).filter(x => x.name.toLocaleLowerCase('pt-BR').includes(beastSearch.toLocaleLowerCase('pt-BR'))).map(x => `<button type="button" class="beast-tile" data-beast-edit="${esc(x.id)}">${beastCardFace(x)}</button>`).join('') || '<p>Nenhuma criatura cadastrada.</p>';
}

function beastList() {
    beastDialog.innerHTML = `<h2>Bestiário <small>(${bestiary().length})</small></h2><div class="beast-top"><button data-beast-new>+ Criar criatura</button><button data-beast-library>Biblioteca / JSON</button><input id="beastSearch" placeholder="Pesquisar criatura" value="${esc(beastSearch)}"></div><div class="beast-grid" id="beastTiles">${beastListTiles()}</div><div class="beast-bottom"><button data-beast-close>Fechar</button></div>`;
}

function beastRead() {
    let f = $('beastForm');
    if (!f)
        return;
    const v = k => f.elements[k].value, n = k => Number(v(k));
    if(f.elements.family32)beastDraft.family32=v('family32');
    if(f.elements.rank213)beastDraft.rank213=v('rank213');
    Object.assign(beastDraft, {
        name: v('name').trim(), description: v('description'), level: n('level'), hp: n('hp'), mp: n('mp'), ca: n('ca'), initiative: n('initiative'), movement: n('movement'), attrs: names.map((_, i) => n('a' + i))
    });
}

function beastForm() {
    const x = beastDraft;
    beastDialog.innerHTML = `<form id="beastForm"><h2>${bestiary().some(b => b.id === x.id) ? 'Editar' : 'Cadastrar'} criatura</h2><div class="beast-heading"><img id="beastPreview" src="${beastImage(x)}" alt="Retrato"><div>${field('Nome', 'name', x.name, 'text', 'required maxlength="120"')}<button type="button" data-beast-art>Usar arte já existente</button><label>Enviar imagem<input id="beastUpload" type="file" accept="image/*"></label></div></div><div class="beast-fields">${[['Nível', 'level', 1], ['PV máximo', 'hp', 1], ['PM máximo', 'mp', 0], ['CA', 'ca', 0], ['Iniciativa (bônus)', 'initiative', null], ['Deslocamento (m)', 'movement', 0]].map(([l, k, m]) => field(l, k, x[k], 'number', `required step="1" ${m === null ? '' : 'min="' + m + '"'}`)).join('')}</div><div class="beast-balance-tools"><button type="button" data-beast-balance>Balancear para este nível</button><small>Ajusta os atributos e poderes desta ficha ao nível escolhido.</small></div><h3>Atributos</h3><div class="beast-fields">${names.map((n, i) => field(n, 'a' + i, x.attrs[i], 'number', 'required min="1" step="1"')).join('')}</div><label>Descrição<textarea name="description" rows="2">${esc(x.description)}</textarea></label>${`<section class="beast-section"><div class="beast-top"><h3>Equipamentos e consumíveis (${(x.equipment || []).length})</h3><button type="button" data-beast-equipment-add>+ Adicionar modelo</button></div>${(x.equipment || []).map((a,i) => `<div class="beast-entry"><span>${esc(a.name)} · ${esc(a.category)}${a.arenaGear?' · <b>Arena</b>':''}${a.category==='Armas'&&a.basicAttack!==false?' · '+esc(diceText(a.damage)):['Armaduras','Escudos'].includes(a.category)?' · CA '+sign(number(a.ca)):''}</span><button type="button" data-beast-gear-edit="${i}">Editar</button><button type="button" data-beast-equipment-remove="${i}">Remover</button></div>`).join('') || '<small>Nenhum cadastrado.</small>'}</section>`}${[['Ataques', 'attacks', 'attack'], ['Habilidades', 'learnedSkills', 'skill'], ['Magias', 'learnedSpells', 'spell']].map(([label, key, kind]) => `<section class="beast-section"><div class="beast-top"><h3>${label} (${x[key].length})</h3><button type="button" data-beast-add="${kind}">+ Adicionar</button></div>${x[key].map((a, i) => `<div class="beast-entry ${kind !== 'attack' ? 'beast-power-entry' : ''}" ${kind !== 'attack' ? `data-beast-preview-kind="${kind}" data-index="${i}"` : ''}><span>${esc(a.name)}${kind === 'attack' ? ` · ${sign(a.hitBonus)} acerto · ${esc(diceText(a.dice))} dano` : ''}</span><button type="button" data-beast-action="${kind}" data-index="${i}">Editar</button><button type="button" data-beast-remove="${kind}" data-index="${i}">Remover</button></div>`).join('') || '<small>Nenhum cadastrado.</small>'}</section>`).join('')}<p id="beastError" role="alert"></p><div class="beast-bottom"><button type="submit">Salvar criatura</button>${bestiary().some(b => b.id === x.id) ? '<button type="button" data-beast-duplicate>Duplicar</button><button type="button" data-beast-delete>Excluir</button>' : ''}<button type="button" data-beast-back>Cancelar</button></div></form>`;
    if(beastDialog.dataset.npcEditor)npcEditorSetup(x);
    else {
      lootEditor25(x);
      const group=$('beastForm').querySelector('.beast-heading>div')
      const field=document.createElement('label')
      field.innerHTML='Categoria<select name="family32"><option value="">Automática pela arte</option>'+families32.map(v=>'<option '+(x.family32===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
      group.querySelector('button').before(field)
      field.insertAdjacentHTML('afterend',skillSelect('Dificuldade','rank213',Object.keys(ranks213),rank213(x)))
    }
}


function beastPreviewLines(kind, x) {
    return kind === 'skill' ? skillDescription(x) : kind === 'spell' ? spellDetails(x) : [];
}

function beastHidePreview() {
    beastDialog.querySelector('.beast-expanded-preview')?.remove();
}

function beastPreviewRecord(tile) {
    const kind = tile?.dataset.beastPreviewKind, i = Number(tile?.dataset.index);
    if (!kind || !Number.isFinite(i) || !beastDraft)
        return null;
    const list = beastDraft[kind === 'skill' ? 'learnedSkills' : 'learnedSpells'];
    const x = list?.[i];
    return x ? { kind, x } : null;
}

function beastShowPreview(tile) {
    const rec = beastPreviewRecord(tile);
    if (!rec || !beastDialog.open)
        return beastHidePreview();
    const { kind, x } = rec;
    beastHidePreview();
    const art = kind === 'skill' ? skillImage(x) : spellImage(x), lines = beastPreviewLines(kind, x).filter(Boolean);
    const preview = document.createElement('div');
    preview.className = 'beast-expanded-preview';
    preview.setAttribute('role', 'tooltip');
    preview.innerHTML = `<div class="beast-preview-head">${art ? `<img src="${esc(art)}" alt="">` : ''}<strong>${esc(x.name || '')}</strong></div>${x.description ? `<p class="beast-preview-description">${esc(x.description)}</p>` : ''}${lines.map(t => `<p>${esc(String(t))}</p>`).join('')}`;
    beastDialog.append(preview);
    const r = tile.getBoundingClientRect(), w = preview.offsetWidth, h = preview.offsetHeight;
    const left = r.right + w + 12 <= innerWidth - 10 ? r.right + 12 : r.left - w - 12;
    preview.style.left = Math.max(8, Math.min(innerWidth - w - 8, left)) + 'px';
    preview.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top)) + 'px';
}

function beastAttackForm() {
    let a = beastAttackDraft;
    beastDialog.innerHTML = `<form id="beastAttackForm"><h2>Configurar ataque</h2>${field('Nome', 'name', a.name, 'text', 'required maxlength="120"')}<div class="beast-fields">${field('Bônus de acerto (D20 + bônus)', 'hitBonus', a.hitBonus, 'number', 'required step="1"')}${selectField('Tipo', 'type', ['Físico', 'Distância', 'Mágico'], a.type)}${selectField('Alvos permitidos', 'target', ['Inimigos', 'Aliados', 'Qualquer personagem', 'Próprio conjurador'], a.target)}${field('Máximo de alvos', 'maxTargets', a.maxTargets, 'number', 'required min="1" step="1"')}${field('Custo de PM', 'cost', a.cost, 'number', 'required min="0" step="1"')}${field('Recarga (0 = nenhuma)', 'cooldown', a.cooldown, 'number', 'required min="0" step="1"')}${clockSelect('cooldownUnit', a.cooldownUnit, 'Contar recarga em')}${check('Exige teste de acerto', 'requiresHit', a.requiresHit)}${check('Roubo de vida', 'drain213', !!a.drain213)}</div><h3>Dano</h3><div class="dice-fields">${[...DICE_KINDS, 'fixed'].map(k => field(k === 'fixed' ? 'Fixo' : 'D' + k, 'd' + k, a.dice[k] || 0, 'number', k === 'fixed' ? 'required step="1"' : 'required min="0" max="40" step="1"')).join('')}</div><label>Descrição<textarea name="description" rows="2">${esc(a.description)}</textarea></label><h3>Efeitos adicionais</h3>${a.effects.map((e, i) => skillEffectForm(e, i).replace('data-skill-effect-remove', 'data-beast-effect-remove')).join('')}<button type="button" data-beast-effect-add>+ Adicionar efeito</button><p id="beastError" role="alert"></p><div class="beast-bottom"><button type="submit">Salvar ataque</button><button type="button" data-beast-attack-back>Cancelar</button></div></form>`;
}

function beastReadAttack() {
    const f = $('beastAttackForm');
    if (!f)
        return;
    let a = beastAttackDraft, g = k => [...f.querySelectorAll(`[name="${k}"]`)].find(el => !el.closest('.skill-effect')), v = k => g(k).value, n = k => Number(v(k));
    Object.assign(a, {
        name: v('name').trim(), description: v('description'), hitBonus: n('hitBonus'), type: v('type'), target: v('target'), maxTargets: n('maxTargets'), cost: n('cost'), cooldown: n('cooldown'), cooldownUnit: clockUnit(v('cooldownUnit')), requiresHit: g('requiresHit').checked, drain213:g('drain213').checked, dice: Object.fromEntries([...DICE_KINDS, 'fixed'].map(k => [k, n('d' + k)]))
    });
    a.effects = [...f.querySelectorAll('.skill-effect')].map(el => {
        const g = k => el.querySelector(`[name="${k}"]`), v = k => g(k).value, n = k => Number(v(k));
        return {
            kind: v('kind'), target: v('target'), trigger: v('trigger'), attr: v('attr'), requiresHit: g('requiresHit').checked, dice: Object.fromEntries([...DICE_KINDS, 'fixed'].map(k => [k, n('d' + k)])), bonusKind: v('bonusKind'), amount: n('amount'), condition: v('condition'), chance: n('chance'), resistance: v('resistance'), resAttr: v('resAttr'), dc: n('dc'), turns: n('turns'), durationUnit: clockUnit(v('durationUnit')), dotUnit: clockUnit(v('dotUnit')), details: v('details')
        };
    });
}

function choose81(title,groups,done,blank=false){
 const dlg=restDialogMake('choose81'), tabs=Object.keys(groups);
 let active=tabs[0];
 dlg.innerHTML=`<div class="gallery-heading"><h2>${esc(title)}</h2><button type="button" aria-label="Fechar" data-exit>×</button></div>
 <div class="gallery-tabs">${tabs.map((t,i)=>`<button type="button" data-gallery-tab="${i}">${esc(t)}</button>`).join('')}</div>
 <div class="tools">${groups.Humanos?`<select aria-label="Raça"><option value="">Todas as raças</option>${Object.keys(races).map(t=>`<option>${esc(t)}</option>`).join('')}</select>`:''}<input aria-label="Pesquisar" type="search" placeholder="Pesquisar">${blank?'<button type="button" data-zero>+ Criar do zero</button>':''}</div><div class="gallery"></div>`;
 const input=dlg.querySelector('input'),box=dlg.querySelector('.gallery');
 const key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function draw(){
  dlg.querySelectorAll('[data-gallery-tab]').forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i]===active)));
  if(filter)filter.hidden=active!=="Humanos";
  box.innerHTML=groups[active].map(({name,src},i)=>(!filter||filter.hidden||!filter.value||name.startsWith(filter.value+" · "))&&key(name).includes(key(input.value.trim()))?`<button type="button" data-pick="${i}"><span class="gallery-photo">${src?`<img width="120" height="120" alt="" loading="lazy" src="${esc(src)}">`:'✦'}</span><span class="gallery-label">${esc(name)}</span></button>`:'').join('')||'<p>Nenhum resultado.</p>';
  box.scrollTop=0;
 }
 input.oninput=draw;
 const filter=dlg.querySelector('select');
 if(filter)filter.onchange=draw;
 dlg.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if('galleryTab' in b.dataset){active=tabs[+b.dataset.galleryTab];input.value='';draw();return}
   dlg.close();
   if('pick' in b.dataset)done(groups[active][+b.dataset.pick]);
   if('zero' in b.dataset)done(null);
 };
 dlg.onclose=()=>{if(!dlg.open){dlg.onclick=null;dlg.innerHTML=''}};
 draw();dlg.showModal();
}
function portrait81(){
 const people=[];
 Object.keys(races).forEach((race,i)=>['Macho','Fêmea'].forEach((sex,j)=>{
   const name=race+' · '+sex;
   people.push({name,src:'assets/images/npc_'+(2*i+j)+'.webp'});
 }));
 Object.keys(races).forEach(race=>[raceArt,raceArtFemale].forEach((set,i)=>{
   if(set[race])people.push({name:race+' · '+(i?'Fêmea':'Macho')+' II',src:set[race]});
 }));
 const labels=['Cavalariço','Herborista','Camponês','Cavaleira','Capitão','Mercador','Asceta','Sacerdotisa','Nobre','Sábia','Bardo','Viajante','Ancião','Curandeira','Ferreiro','Guerreira','Chefe','Padeira','Mineiro','Artesã','Sacerdote','Matriarca','Cozinheiro','Ourives','Âmbar','Pérola','Esmeralda','Safira','Mensageiro','Fazendeira','Estalajadeira','Musicista','Diplomata','Estudiosa','Inventor','Dançarina'];
 labels.forEach((label,i)=>{
  const race=Object.keys(races)[i<24?Math.floor(i/6):4+Math.floor((i-24)/4)];
  people.push({name:race+' · '+label,src:'assets/images/npc_'+(16+i)+'.webp'});
 });
 choose81('Retrato do NPC',{Humanos:people,Criaturas:Object.entries(BEAST_ART).map(([name,src])=>({name,src}))},item=>{
   beastDraft.image=item.src;beastDraft.art='';
   $('beastPreview').src=item.src;
 });
}
function powerPicker81(k,done){
 const skill=k==='skills', rows=list=>list.map(x=>({name:x.name,src:skill?skillImage(x):spellImage(x),x}));
 choose81(skill?'Adicionar habilidade':'Adicionar magia',{'Padrão':rows(skill?SKILL_LIBRARY:SPELL_LIBRARY),'Meus modelos':rows(libList(k))},item=>{
   if(!item)return done(null);
   const copy=libTemplate(k,item.x);copy.id=itemId();done(copy);
 },true);
}
let gear81=null;
itemDialog.addEventListener('close',()=>{if(!itemDialog.open)gear81=null});
function editGear81(x,i=-1){
 const d={...newDraft(x.category),...cloneItem(x)};
 if(i<0)d.id=itemId();
 gear81={owner:beastDraft,i};
 openItemForm(d,-1,true);
 if(CATEGORIES.slice(0,4).includes(d.category)){
   const label=document.createElement('label');label.className='gear-use';
   label.innerHTML='<input type="checkbox" name="useGear"> Usar na Arena';
   label.firstChild.checked=i<0||!!x.arenaGear;
   $('itemForm').prepend(label);
 }
}
function pickGear81(){
 const groups=Object.fromEntries(CATEGORIES.map(k=>[k,[]]));
 for(const x of [...BAG_BASIC_MODELS,...libList('equipment')]){
   if(CATEGORIES.includes(x.category)&&!isHiddenLegendaryTreasure(x)&&!isDecorativeQuiverV0935(x))
    groups[x.category].push({name:x.name,src:itemArt(x),x});
 }
 choose81('Equipamentos e consumíveis',groups,item=>editGear81(item.x));
}
function equipped81(x){
 return x?.kind==='beast'?(x.beast?.equipment||[]).filter(w=>w.arenaGear&&CATEGORIES.slice(0,4).includes(w.category)):[];
}
function gearBonus81(x,k){
 const gear=equipped81(x);
 return bestRune212(gear,k).value+gear.reduce((n,w)=>n+(k==='CA'&&['Armaduras','Escudos'].includes(w.category)?number(w.ca):0)
  +(w.effects||[]).reduce((a,e)=>a+(e.kind==='Bônus passivo'&&e.trigger==='Enquanto estiver equipado'&&e.bonusKind===k&&(!e.charged||w.charges?.enabled&&number(w.charges.current)>=Math.max(1,number(e.cost)))&&Number.isInteger(Number(e.intensity))?number(e.intensity):0),0)
  +bonuses815(w).reduce((a,b)=>a+(b.kind===k?number(b.value):0),0),0);
}
function attacks81(x){
 return equipped81(x).filter(w=>w.category==='Armas'&&w.basicAttack!==false).map((w,i)=>{
  const charged=chargeReady(w);
  return {key:'gear-'+i,name:itemName813(w),dice:w.damage,weapon:w,target:'Inimigos',requiresHit:true,cost:0,
   hit:number(w.hit)+powerAttr(x,w.attribute||'Força')+powerBonus(x,'Acerto')+(charged?number(w.charges.hit):0),
   fixed:forgeLevel(w)+powerBonus(x,'Dano'),blocked:!!(w.ammo?.enabled&&number(w.ammo.current)<Math.max(1,number(w.ammo.cost))),charged,extraDamage:charged?w.charges.damage:null};
 });
}

function beastAction(kind,i=-1,template){
    if(i<0&&kind!=='attack'&&template===undefined)return powerPicker81(kind==='skill'?'skills':'spells',copy=>beastAction(kind,-1,copy));
    beastRead();
    const k = ({ attack: 'attacks', skill: 'learnedSkills', spell: 'learnedSpells' })[kind], a = beastDraft[k][i];
    if (kind === 'attack') {
        beastAttackIndex = i;
        beastAttackDraft = a ? cloneItem(a) : { id: itemId(), name: '', description: '', hitBonus: 0, type: 'Físico', target: 'Inimigos', maxTargets: 1, cost: 0, cooldown: 0, requiresHit: true, dice: skillDice(), effects: [] };
        beastAttackForm();
        return;
    }
    if (kind === 'skill') {
        delete skillDialog.dataset.libraryOwner;skillDialog.dataset.detail = '';
        openSkillForm(a || template || skillBlank(), a?.id || null);
        skillOwner = beastDraft;
    }
    else {
        spellDialog.dataset.detail = '';
        openSpellForm(a || template || spellBlank(), a?.id || null);
        spellOwner = beastDraft;
    }
}
for (const dlg of [skillDialog, spellDialog])
    dlg.addEventListener('close', () => {
        if (beastDialog.open && beastDraft && $('beastForm'))
            beastForm();
    });

beastDialog.addEventListener('pointerover', e => {
    const tile = e.target.closest('.beast-power-entry');
    if (tile && !tile.contains(e.relatedTarget))
        beastShowPreview(tile);
});
beastDialog.addEventListener('pointerout', e => {
    const tile = e.target.closest('.beast-power-entry');
    if (tile && !tile.contains(e.relatedTarget))
        beastHidePreview();
});
beastDialog.addEventListener('focusin', e => {
    const tile = e.target.closest('.beast-power-entry');
    if (tile)
        beastShowPreview(tile);
});
beastDialog.addEventListener('focusout', e => {
    if (e.target.closest('.beast-power-entry'))
        beastHidePreview();
});
beastDialog.addEventListener('scroll', beastHidePreview, true);
beastDialog.addEventListener('close', beastHidePreview);

beastDialog.addEventListener('input', e => {
    if (e.target.id === 'beastSearch') {
        beastSearch = e.target.value;
        $('beastTiles').innerHTML = beastListTiles();
    }
});
beastDialog.addEventListener('change', e => {
    if (e.target.name === 'kind' && $('beastAttackForm')) {
        beastReadAttack();
        beastAttackForm();
        return;
    }
    if (e.target.id !== 'beastUpload')
        return;
    if(beastDialog.dataset.npcEditor){
        const file=e.target.files[0],draft=beastDraft,form=$('beastForm');
        if(!file||!form)return;
        const url=URL.createObjectURL(file);
        form.inert=true;
        compactPortrait(url).then(src=>{
            if(beastDraft!==draft||!form.isConnected)return;
            draft.image=src;
            $('beastPreview').src=src;
        }).catch(()=>{if(form.isConnected)$('beastError').textContent='Não foi possível abrir esta foto.';})
        .finally(()=>{form.inert=false;URL.revokeObjectURL(url);});
        return;
    }
    let f = e.target.files[0], d = beastDraft;
    if (!f)
        return;
    const reader = new FileReader();
    reader.onload = () => {
        const im = new Image();
        im.onload = () => {
            if (d !== beastDraft || !$('beastPreview'))
                return;
            const cv = document.createElement('canvas'), s = Math.min(1, 256 / Math.max(im.width, im.height));
            cv.width = Math.max(1, Math.round(im.width * s));
            cv.height = Math.max(1, Math.round(im.height * s));
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            d.image = cv.toDataURL('image/webp', .8);
            $('beastPreview').src = d.image;
        };
        im.src = reader.result;
    };
    reader.readAsDataURL(f);
});
beastDialog.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b)
        return;
    const d = b.dataset, has = k => k in d;
    if (has('beastLibrary')) {
        beastDialog.close();
        libraryOpen('bestiary');
        return;
    }
    if (has('beastClose')) {
        beastDialog.close();
        return;
    }
    if (has('beastNew')) {
        beastDraft = blankBeast();
        beastForm();
        return;
    }
    if (d.beastEdit) {
        beastDraft = cloneItem(bestiary().find(x => x.id === d.beastEdit));
        beastForm();
        return;
    }
    if (has('beastBack')) {
        if(beastDialog.dataset.npcEditor){beastDialog.close();return;}
        if (beastDialog.dataset.libraryOwner === '1')
            beastDialog.close();
        else
            beastOpen();
        return;
    }
    if (has('beastBalance')) {
        const raw = Number($('beastForm')?.elements.level.value);
        if (!Number.isSafeInteger(raw) || raw < 1 || raw > 20) {
            $('beastError').textContent = 'Escolha um nível entre 1 e 20.';
            return;
        }
        const old = Math.max(1, Math.min(20, Math.trunc(Number(beastDraft.balanceLevel ?? beastDraft.level) || 1)));
        beastRead();
        if (!beastBalanceToLevel(beastDraft, raw, old)) {
            $('beastError').textContent = 'Ficha já ajustada.';
            return;
        }
        beastForm();
        toast('Nível '+raw+' · '+rank213(beastDraft));
        return;
    }
    if (has('beastArt')) {
        if(beastDialog.dataset.npcEditor)return portrait81();
        openExistingArtPicker('Escolher arte da criatura', Object.entries(BEAST_ART).map(([name,src])=>({name,src})), name => {
            if (!$('beastForm')) return;
            beastDraft.art = name;
            beastDraft.image = '';
            const preview = $('beastPreview');
            if (preview) preview.src = beastImage(beastDraft);
            const nameField = $('beastForm').elements.name;
            if (!nameField.value.trim()) nameField.value = name;
        });
        return;
    }
    if(has('beastEquipmentAdd')) {beastRead();return pickGear81()}
    if(has('beastGearEdit')) {beastRead();const i=Number(d.beastGearEdit);return editGear81(beastDraft.equipment[i],i)}
    if (has('beastEquipmentRemove')) {
        beastRead();
        (beastDraft.equipment ??= []).splice(Number(d.beastEquipmentRemove), 1);
        beastForm();
        return;
    }
    if (d.beastAdd || d.beastAction) {
        beastAction(d.beastAdd || d.beastAction, d.beastAction ? +d.index : -1);
        return;
    }
    if (d.beastRemove) {
        beastRead();
        beastDraft[({ attack: 'attacks', skill: 'learnedSkills', spell: 'learnedSpells' })[d.beastRemove]].splice(+d.index, 1);
        beastForm();
        return;
    }
    if (has('beastEffectAdd') || has('beastEffectRemove')) {
        beastReadAttack();
        if (has('beastEffectAdd'))
            beastAttackDraft.effects.push(skillEffect());
        else
            beastAttackDraft.effects.splice(+d.beastEffectRemove, 1);
        beastAttackForm();
        return;
    }
    if (has('beastAttackBack')) {
        beastForm();
        return;
    }
    if (has('beastDuplicate')) {
        beastRead();
        let x = cloneItem(beastDraft);
        x.id = itemId();
        x.name += ' (cópia)';
        beastDraft = x;
        beastForm();
        return;
    }
    if (has('beastDelete')) {
        const id = beastDraft.id;
        if (market().npcs.some(n => guardRoster(n).some(g => g.b.id === id)))
            return toast('Remova esta criatura dos guardas dos comerciantes antes de excluí-la.');
        if (await openSiteDialog({ title: 'Tem certeza?', message: 'Excluir ' + beastDraft.name + ' do Bestiário?', confirm: true, danger: true }) === true) {
            if (beastDialog.dataset.libraryOwner === '1') {
                if (arenaState()?.participants?.some(p => p.beastId === id)) {
                    $('beastError').textContent = 'Criatura vinculada a uma batalha.';
                    return;
                }
                if (libCommit('bestiary', bestiary().filter(x => x.id !== id)))
                    beastDialog.close();
            }
            else {
                state.bestiary = bestiary().filter(x => x.id !== id);
                persist();
                beastOpen();
            }
        }
        return;
    }
});
beastDialog.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'beastAttackForm') {
        beastReadAttack();
        let a = beastAttackDraft;
        if (!a.name || [a, ...a.effects].some(q => DICE_KINDS.reduce((n, k) => n + (q.dice[k] || 0), 0) > 40)) {
            $('beastError').textContent = 'Informe um nome e use no máximo 40 dados por efeito.';
            return;
        }
        if (beastAttackIndex < 0)
            beastDraft.attacks.push(cloneItem(a));
        else
            beastDraft.attacks[beastAttackIndex] = cloneItem(a);
        beastForm();
        return;
    }
    if (e.target.id !== 'beastForm')
        return;
    beastRead();
    let x = beastDraft;
    if (!beastDialog.dataset.npcEditor && rank213(x)!==(x.appliedRank213||'Comum') && x.level>=1&&x.level<=20)
        beastBalanceToLevel(x,x.level,x.balanceLevel||x.level);
    if (!x.name) {
        $('beastError').textContent = 'Informe o nome da criatura.';
        return;
    }
    if(beastDialog.dataset.npcEditor){void npcSave(x);return;}
    if (beastDialog.dataset.libraryOwner === '1') {
        const msg = libSaveModel('bestiary', x, bestiary().some(z => z.id === x.id) ? x.id : null);
        if (msg) {
            $('beastError').textContent = msg;
            return;
        }
        beastDialog.close();
        return;
    }
    const list = bestiary(), i = list.findIndex(z => z.id === x.id);
    if (i < 0)
        list.push(cloneItem(x));
    else
        list[i] = cloneItem(x);
    persist();
    beastOpen();
    toast('Criatura salva.');
});
// Arena — estrutura de encontros e turnos (v0.8.2).



