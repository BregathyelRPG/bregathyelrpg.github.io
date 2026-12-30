

// Bregathyel 1.0.9 — Baús, sacos independentes e recompensas variadas.
'use strict';
const TREASURE_ASSETS = Object.freeze({"abraco_da_floresta": "assets/images/9557af5c66ed4943a85c857e.png", "bau_1": "assets/images/01d70f241902da866f0c8777.png", "bau_2": "assets/images/f0d4fcd87f506c4636afba6b.png", "bau_3": "assets/images/5797f3f4f605e547eefd5c79.png", "bau_4": "assets/images/652c1e6e182e0b8c38a8e925.png", "bau_5": "assets/images/9dc4941962b02c3c27ec8625.png", "bau_6": "assets/images/bea0adcaad8f23d14a851dc9.png", "bau_7": "assets/images/9d45854fab7ea27ca8986b29.png", "bau_8": "assets/images/fcf52dc574edbc1d6945b3e5.png", "bau_9": "assets/images/39b9c684b995fea8ab5324e8.png", "cajado_do_eclipse": "assets/images/1dbc423cd1eaa6029a5147a0.png", "coracao_da_tempestade": "assets/images/5e7d4ac46596739423778d22.png", "furia_dos_ancestrais": "assets/images/8d526bf30636637f67b7d974.png", "juramento_eterno": "assets/images/dff5c1f8df1ff58e66debceb.png", "luz_da_redencao": "assets/images/9c2da38b8b39a008427fccc2.png", "matadora_de_dragoes": "assets/images/6273acc606b75d7624c37488.png", "olho_do_infinito": "assets/images/19d9568b46d3bfc5fba1cf31.png", "pacto_do_abismo": "assets/images/76fa0519754ee16a7e5b0689.png", "punhos_do_trovao": "assets/images/3dc8ea3f1bf094151b27295c.png", "saco_grande": "assets/images/v108_saco_grande_inteiro.png", "saco_medio": "assets/images/v108_saco_medio_inteiro.png", "saco_pequeno": "assets/images/v108_saco_pequeno_inteiro.png", "ultima_cancao": "assets/images/c646a74d426f5fd1c1501e10.png", "ultimo_sussurro": "assets/images/9d3a75723af3c07ef0cc77ae.png"});
const LEGENDARY_DATA = [
  ['Matadora de Dragões','matadora_de_dragoes','Espada','Guerreiro',2,'Físico','Força'],
  ['Olho do Infinito','olho_do_infinito','Arco','Arqueiro',2,'Distância','Destreza'],
  ['Cajado do Eclipse','cajado_do_eclipse','Cajado','Mago',2,'Mágico','Inteligência'],
  ['Último Sussurro','ultimo_sussurro','Adaga','Ladino',1,'Físico','Destreza'],
  ['Luz da Redenção','luz_da_redencao','Maça','Clérigo',1,'Físico','Sabedoria'],
  ['Juramento Eterno','juramento_eterno','Espada','Paladino',1,'Físico','Força'],
  ['Fúria dos Ancestrais','furia_dos_ancestrais','Machado','Bárbaro',2,'Físico','Força'],
  ['Abraço da Floresta','abraco_da_floresta','Foice','Druida',2,'Mágico','Sabedoria'],
  ['Última Canção','ultima_cancao','Espada','Bardo',1,'Físico','Destreza'],
  ['Punhos do Trovão','punhos_do_trovao','Manopla','Monge',2,'Físico','Destreza'],
  ['Coração da Tempestade','coracao_da_tempestade','Varinha','Feiticeiro',1,'Mágico','Carisma'],
  ['Pacto do Abismo','pacto_do_abismo','Foice','Bruxo',2,'Mágico','Carisma']
];
const relicTraits21={
 matadora_de_dragoes:['Dano',3],
 olho_do_infinito:['Acerto',3],
 cajado_do_eclipse:['PM máximos',8],
 ultimo_sussurro:['Envenenamento',30,'1D6','Envenenado'],
 luz_da_redencao:['Roubo de vida',35,'1D6'],
 juramento_eterno:['CA',2],
 furia_dos_ancestrais:['Força',4],
 abraco_da_floresta:['PV máximos',10],
 ultima_cancao:['Carisma',4],
 punhos_do_trovao:['Aplicar condição',15,'1','Atordoado'],
 coracao_da_tempestade:['Queimadura',30,'1D8','Queimando'],
 pacto_do_abismo:['Roubo de vida',25,'1D12']
};
function relic21(w){
 weaponRoll21(w,true);
 const [kind,value,intensity,condition]=relicTraits21[w.legendaryKey];
 if(!intensity)w.bonuses=[{kind,value}];
 else {
   w.effects=[{kind,trigger:'Ao acertar um ataque',chance:value,intensity,condition,duration:1,durationUnit:'Turnos próprios',dotUnit:'Turnos próprios',resistance:'Nenhuma',charged:false,details:''}];
   w.description=(condition||kind)+' · '+value+'% ao acertar'+(intensity==='1'?'':' · '+intensity);
 }
 return w;
}
const LEGENDARY_MODELS = LEGENDARY_DATA.map(([name,slug,type,classe,hands,attack,attribute])=>{
    const a=newDraft('Armas');
    Object.assign(a,{ id:'legendary-'+slug,name,rarity:'Lendário',weaponType:type,art:type,
      image:TREASURE_ASSETS[slug],description:'Arma lendária única',
      attack,attribute,hands,basicAttack:true,spellEnabled:attack==='Mágico',spellCapacity:1,
      legendaryKey:slug,uniqueArtifact:true});
    return relic21(a);
});
// Arsenal lendário secreto: NUNCA registrar em artCatalog ou BAG_BASIC_MODELS.
// Apenas o sorteio de baús consulta LEGENDARY_MODELS.
function isHiddenLegendaryTreasure(item){
  return !!item && (!!item.legendaryKey || !!item.uniqueArtifact || LEGENDARY_DATA.some(([name])=>item.name===name && item.rarity==='Lendário'));
}
const CHEST_PRESETS = [
 {name:'Baú Pequeno 1',rarity:'Comum',capacity:6,size:'Pequeno',guarantee:[],maxRarity:'Comum'},
 {name:'Baú Pequeno 2',rarity:'Comum',capacity:8,size:'Pequeno',guarantee:[],maxRarity:'Comum'},
 {name:'Baú Pequeno 3',rarity:'Incomum',capacity:9,size:'Pequeno',guarantee:['Incomum'],maxRarity:'Incomum'},
 {name:'Baú Médio 1',rarity:'Incomum',capacity:10,size:'Médio',guarantee:['Incomum'],maxRarity:'Incomum'},
 {name:'Baú Médio 2',rarity:'Raro',capacity:12,size:'Médio',guarantee:['Raro','Raro'],maxRarity:'Raro'},
 {name:'Baú Médio 3',rarity:'Raro',capacity:14,size:'Médio',guarantee:['Raro','Raro'],maxRarity:'Raro'},
 {name:'Baú Grande 1',rarity:'Épico',capacity:16,size:'Grande',guarantee:['Épico','Raro','Raro'],maxRarity:'Épico'},
 {name:'Baú Grande 2',rarity:'Épico',capacity:18,size:'Grande',guarantee:['Épico','Raro','Raro'],maxRarity:'Épico'},
 {name:'Baú Grande 3',rarity:'Lendário',capacity:24,size:'Grande',guarantee:['Lendário','Épico','Raro','Raro','Raro'],maxRarity:'Lendário',legendChance:0.03}
].map((p,i)=>({...p,id:'chest-default-'+(i+1),image:TREASURE_ASSETS['bau_'+(i+1)],contents:[],sourcePreset:i+1}));
const CHEST_SIZE_ART={Pequeno:TREASURE_ASSETS.saco_pequeno,Médio:TREASURE_ASSETS.saco_medio,Grande:TREASURE_ASSETS.saco_grande};
// Bregathyel v1.0.9: nomes procedurais e encantamentos combatíveis com o motor de efeitos.
// Os temas abaixo são sorteados com peso igual; nenhuma condição é privilegiada.
const CHEST_NAME_TITLES=[
 'das Sete Luas','do Último Juramento','da Aurora Velada','do Rei Errante',
 'da Lua Partida','da Última Vigília','do Caminho Esquecido','da Rosa de Ferro',
 'dos Ecos Antigos','da Coroa Perdida','do Guardião Errante','da Torre Silenciosa',
 'do Vale Esquecido','da Noite Serena','das Três Estrelas','do Lobo Branco',
 'do Coração Valente','da Fortaleza Velada','da Rosa dos Ventos','do Alvorecer',
 'do Horizonte Sem Fim','do Viajante','da Promessa Antiga','da Muralha de Prata',
 'do Sétimo Reino','da Queda dos Reis','dos Navegantes','da Canção Esquecida',
 'das Marés Distantes','do Vigia Noturno','do Caminho de Pedra','do Peregrino',
 'das Montanhas Ocultas','da Bruma Azul','da Torre do Norte','do Reino Distante'
];
const CHEST_PLAIN_TITLES=[
 'de Ferro', 'de Carvalho', 'de Aço', 'de Bronze', 'do Batedor', 'do Caçador',
 'da Patrulha', 'do Sentinela', 'do Mercador', 'do Viajante', 'de Aço Escuro',
 'da Fronteira', 'do Artesão', 'do Explorador', 'da Fortaleza', 'de Pedra',
 'de Cinza', 'do Vigia', 'do Ferreiro', 'do Peregrino', 'do Vale', 'do Planalto'
];
const CHEST_UNCOMMON_TITLES=[
 'da Trilha Secreta', 'do Lobo Solitário', 'da Lua Crescente', 'do Falcão',
 'do Bosque Antigo', 'da Vigília', 'dos Viajantes', 'da Sentinela',
 'do Vale Nebuloso', 'das Duas Torres', 'do Amanhecer', 'da Águia Cinzenta',
 'dos Quatro Ventos', 'da Fortaleza Antiga', 'do Rio de Prata', 'da Caçada',
 'do Corvo Branco', 'dos Guardiões', 'do Farol', 'da Alvorada',
 'do Cedro Vermelho', 'da Ponte Esquecida', 'do Norte', 'do Escudeiro'
];
// Apenas efeitos que já existem no editor e na Arena. Os mais fortes têm
// chances menores e não recebem bônus desproporcionais nas armas raras.
const CHEST_MAGIC_THEMES=[
 {id:'chamas',kind:'Queimadura',condition:'Queimando',names:['das Brasas Eternas','da Chama Oculta','do Sol Vermelho','da Fogueira Ancestral','do Fogo Errante','da Forja Ardente','da Fênix Cinzenta','da Brasa Carmesim','do Incêndio Silencioso','da Aurora Flamejante']},
 {id:'peconha',kind:'Envenenamento',condition:'Envenenado',names:['da Serpente Velada','do Espinho Negro','da Víbora Silenciosa','dos Jardins Proibidos','do Escorpião Lunar','da Rosa Venenosa','da Presa Verde','da Cicuta Antiga','da Mamba Sombria','das Raízes Tóxicas']},
 {id:'temor',kind:'Aplicar condição',condition:'Amedrontado',names:['do Pavor Noturno','do Grito Esquecido','do Abismo Silencioso','das Vozes Distantes','do Sussurro Antigo','dos Pesadelos','do Corvo Fúnebre','da Lua Sombria','do Guardião Sem Rosto','da Noite Sem Estrelas']},
 {id:'cegueira',kind:'Aplicar condição',condition:'Cego',names:['do Eclipse Velado','da Neblina Prateada','da Luz Enganosa','das Sombras Dançantes','do Olhar Velado','da Bruma do Norte','do Véu da Lua','do Sol Apagado','das Mil Sombras','da Cortina Estelar']},
 {id:'imobilizacao',kind:'Aplicar condição',condition:'Imobilizado',names:['das Raízes Ancestrais','das Correntes Invisíveis','do Laço Silvestre','da Prisão de Jade','da Hera Eterna','do Carvalho Guardião','da Pedra Imóvel','das Vinhas Antigas','do Círculo de Espinhos','do Abraço da Terra']},
 {id:'queda',kind:'Aplicar condição',condition:'Caído',names:['do Trovão Surdo','do Colosso Caído','da Terra Partida','da Montanha Viva','do Martelo Celeste','da Onda de Choque','do Tremor Antigo','do Punho de Pedra','do Impacto do Norte','do Eco da Montanha']},
 {id:'fadiga',kind:'Aplicar condição',condition:'Exausto',names:['do Peso dos Anos','do Inverno Longo','da Ampulheta Rachada','da Névoa Pesada','do Crepúsculo Eterno','do Cansaço dos Reis','da Última Hora','da Tempestade Cinzenta','do Sono Profundo','das Eras Perdidas']},
 {id:'vampirismo',kind:'Roubo de vida',names:['da Lua Rubra','do Coração Carmesim','do Selo de Sangue','da Rosa Escarlate','da Maré Rubra','do Pacto Antigo','do Beijo da Noite','da Sede Eterna','do Eco Vital','do Crepúsculo Vermelho']},
 {id:'replica',kind:'Contra-ataque',trigger:'Ao receber um ataque',names:['do Duelo Perfeito','da Última Resposta','da Guarda Resoluta','do Vingador','da Resposta Relâmpago','da Honra de Ferro','do Contra-Golpe','do Espadachim Paciente','do Guardião Vigilante','da Réplica Silenciosa']},
 {id:'reflexao',kind:'Reflexão de dano',trigger:'Ao receber dano',names:['do Espelho de Prata','da Lua Espelhada','do Reflexo Antigo','da Armadura Viva','do Julgamento','do Retorno Celeste','do Escudo Invisível','do Espelho Partido','da Vingança Silenciosa','do Eco de Ferro']},
 {id:'precisao',kind:'Bônus passivo',bonusKind:'Acerto',names:['do Olho de Águia','da Mira Certeira','do Fio Preciso','do Vigia Implacável','da Mão Firme','do Olhar do Falcão','do Alvo Distante','do Mestre de Armas','do Caçador Silencioso','das Sete Miradas']},
 {id:'furia',kind:'Bônus passivo',bonusKind:'Dano',names:['da Fúria Contida','do Golpe Selvagem','da Força da Tempestade','do Rugido de Ferro','do Desafio Antigo','do Punho de Guerra','da Vitória Ardente','do Guerreiro Incansável','do Ímpeto Escarlate','do Trovão de Aço']},
 {id:'agilidade',kind:'Bônus passivo',bonusKind:'Iniciativa',names:['dos Ventos Ligeiros','do Primeiro Passo','do Vento do Norte','da Dança das Folhas','do Reflexo Veloz','da Corrida das Estrelas','do Passo de Névoa','do Falcão Rápido','da Brisa Cortante','da Primeira Luz']},
 {id:'proteção',kind:'Bônus passivo',bonusKind:'CA',names:['da Guarda Celeste','do Juramento de Ferro','da Vigília Eterna','do Guardião de Pedra','da Promessa de Aço','do Bastião Antigo','do Escudo Invisível','da Fortaleza de Prata','do Sentinela Real','do Refúgio Eterno']},
 {id:'vitalidade',kind:'Bônus passivo',bonusKind:'PV máximos',names:['do Coração de Carvalho','da Vida Tenaz','do Sangue da Terra','da Seiva Antiga','do Espírito Indomável','da Vontade de Ferro','do Fôlego dos Antigos','da Raiz Profunda','do Juramento Vital','do Coração de Pedra']}
];
const CHEST_WEAPON_NOUNS={
 Espada:['Espada','Lâmina','Espada Longa'],Arco:['Arco','Arco Longo'],Cajado:['Cajado','Bastão'],
 Grimório:['Grimório','Tomo'],Machado:['Machado','Machado de Guerra'],Martelo:['Martelo','Martelo de Guerra'],
 Adaga:['Adaga','Punhal'],Besta:['Besta','Besta de Caça'],Lança:['Lança','Lança Longa'],
 Maça:['Maça','Maça de Guerra'],Varinha:['Varinha','Bastão Arcano'],Cimitarra:['Cimitarra','Lâmina Curva'],
 Foice:['Foice','Foice de Guerra'],Katana:['Katana','Lâmina Oriental'],Manopla:['Manopla','Punho de Ferro'],
 Chicote:['Chicote','Látego'],Outro:['Arma']
};
// Evita repetir nomes entre recompensas criadas recentemente, inclusive entre baús.
const chestRecentGeneratedNames=[];
function chestDistinctName(build,existing=[]){
 const blocked=new Set([...existing,...chestRecentGeneratedNames].map(n=>String(n).toLocaleLowerCase('pt-BR')));
 let selected='';
 for(let i=0;i<60;i++){
  const name=build();
  if(!selected)selected=name;
  if(!blocked.has(name.toLocaleLowerCase('pt-BR'))){selected=name;break;}
 }
 chestRecentGeneratedNames.push(selected);
 if(chestRecentGeneratedNames.length>140)chestRecentGeneratedNames.splice(0,chestRecentGeneratedNames.length-140);
 return selected;
}
function chestWeaponName(source,rarity,theme=null,existing=[]){
 const noun=chestPick(CHEST_WEAPON_NOUNS[weaponTypeOf(source)]||CHEST_WEAPON_NOUNS.Outro);
 const titles=theme?theme.names:rarity==='Comum'?CHEST_PLAIN_TITLES:rarity==='Incomum'?CHEST_UNCOMMON_TITLES:CHEST_NAME_TITLES;
 // Tema principal + epíteto ocasional resulta em milhares de combinações, sem perder legibilidade.
 return chestDistinctName(()=>noun+' '+chestPick(titles)+(['Épico','Lendário'].includes(rarity)&&Math.random()<.24?', '+chestPick(['Herança dos Reis','Legado dos Antigos','Relíquia da Aurora','Juramento Esquecido','Eco dos Heróis']):''),existing);
}
function chestGeneratedWeaponEffect(theme,rarity){
 const epic=rarity==='Épico'||rarity==='Lendário';
 const passive=theme.kind==='Bônus passivo', dot=['Queimadura','Envenenamento'].includes(theme.kind),
 condition=theme.kind==='Aplicar condição', reactive=['Reflexão de dano','Contra-ataque'].includes(theme.kind);
 const e={kind:theme.kind,trigger:theme.trigger||(passive?'Enquanto estiver equipado':'Ao acertar um ataque'),
   chance:passive?100:epic?(condition?19:reactive?20:25):(condition?11:reactive?12:16),
   duration:1,durationUnit:'Turnos próprios',dotUnit:'Turnos próprios',
   intensity:passive?String(theme.bonusKind==='PV máximos'?(epic?4:2):(epic?2:1)):(epic?'1D6':'1D4'),
   bonusKind:theme.bonusKind||'CA',condition:theme.condition||undefined,
   charged:false,resistance:'Nenhuma',details:'Encantamento '+rarity.toLocaleLowerCase('pt-BR')+' — '+theme.id+'.'};
 if(condition && ['Cego','Imobilizado','Exausto'].includes(theme.condition))e.chance=epic?14:8;
 if(theme.kind==='Roubo de vida')e.chance=epic?17:10;
 if(passive)e.details='Bônus de '+theme.bonusKind+' enquanto a arma estiver equipada.';
 return e;
}

// Cada tamanho mantém uma progressão própria: uma poção grande comum nunca
// recupera menos que sua receita original. Valores definidos em dados de jogo.
const CHEST_POTION_DICE={
 Comum:{Pequena:healingDice212.pequena,Média:healingDice212.média,Grande:healingDice212.grande},
 Incomum:{Pequena:{4:2},Média:{6:3},Grande:{8:4}},
 Raro:{Pequena:{6:2},Média:{8:3},Grande:{8:5}},
 'Épico':{Pequena:{8:3},Média:{8:4},Grande:{8:6}},
 'Lendário':{Pequena:{10:4},Média:{10:5},Grande:{10:6}}
};
function chestPotionSize(item){
 const s=[item?.name,item?.art].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/\b(grande|superior)\b/.test(s))return 'Grande';
 if(/\b(media|medio)\b/.test(s))return 'Média';
 if(/\bpequena?\b/.test(s))return 'Pequena';
 // Receitas personalizadas sem tamanho declarado são tratadas como médias.
 return 'Média';
}
function chestPotionExtras(item,rarity){
 if(!['Raro','Épico','Lendário'].includes(rarity))return [];
 const level=rarity==='Lendário'?3:rarity==='Épico'?2:1;
 if(level===1&&Math.random()>=.55)return [];
 const kinds=['regen','bonus','guard'];
 if(item.consumption?.type!=='Remover condições')kinds.push('cleanse');
 const extras=[];
 const count=level===3?2:1;
 for(let i=0;i<count&&kinds.length;i++){
   const kind=kinds.splice(chestRand(kinds.length),1)[0];
   if(kind==='regen')extras.push({kind:'regen',resource:item.consumption?.type==='Restaurar PM'?'PM':'PV',amount:level,duration:level+1});
   if(kind==='bonus')extras.push({kind:'buff',bonusKind:chestPick(['Força','Destreza','Constituição','Inteligência','Sabedoria','Carisma']),amount:level===3?2:1,duration:level+1});
   if(kind==='guard')extras.push({kind:'buff',bonusKind:'CA',amount:level===3?2:1,duration:level+1});
   if(kind==='cleanse')extras.push({kind:'cleanse',count:level===3?2:1});
 }
 return extras;
}
function chestPotionEffectText(e){
 if(e.kind==='regen')return `Regeneração: +${e.amount} ${e.resource} por turno próprio durante ${e.duration} turnos (fora da Arena, recuperação imediata)`;
 if(e.kind==='cleanse')return `Remove até ${e.count} condição(ões) negativa(s) adicional(is)`;
 if(e.kind==='buff')return `${e.bonusKind==='CA'?'Proteção temporária':'Bônus temporário'}: ${e.bonusKind} +${e.amount} por ${e.duration} turnos próprios (mantido até a próxima batalha se usado fora da Arena)`;
 return '';
}

const chestRand=n=>Math.floor(Math.random()*n), chestPick=a=>a[chestRand(a.length)];
function chestList(){state.contentLibraries??={};return state.contentLibraries.chests??=[];}
function chestSackList(){state.contentLibraries??={};return state.contentLibraries.coinSacks??=[];}
function chestPendingList(){return Array.isArray(state.pendingCaravanChests)?state.pendingCaravanChests:[];}
// Os modelos padrão são consultados sem copiá-los para Equipamentos.
function chestEquipmentCatalog(){
 const entries=[...BAG_BASIC_MODELS.map(x=>({key:'basic:'+x.id,item:x,origin:'Padrão'})),...libList('equipment').map(x=>({key:'custom:'+x.id,item:x,origin:'Criado'}))];
 return entries.filter(x=>(chestEligibleEquipment(x.item)||x.item.perish24&&!perishSpoiled24(x.item))&&!forgeRule(x.item)).sort((a,b)=>a.item.name.localeCompare(b.item.name,'pt-BR')).concat(chestMaterials89());
}
function chestMaterials89(){
 const entries=[],seen=new Set();
 for(const [origin,list] of [['Criado',forgeModels()],['Padrão',forgeStandard86()],['Equipamento',libList('equipment').filter(forgeRule)]]){
   for(const item of list){
     if(!forgeRule(item)||!tiers86.includes(item.rarity))continue;
     const key=modelNameKey(item.name)+'|'+item.rarity;
     if(seen.has(key))continue;
     seen.add(key);entries.push({key:'forge:'+origin+':'+item.id,item,origin:'Forja · '+origin});
   }
 }
 return entries;
}
// A ficha recebe um saco físico; abrir o saco depois credita as moedas à carteira.
function chestSackEquipment(source){
 const s=cloneItem(source);return {id:itemId(),name:s.name||'Saco de moedas',category:'Utilidades',rarity:'Comum',quantity:1,stackable:false,art:'__none',image:CHEST_SIZE_ART[s.size]||CHEST_SIZE_ART.Pequeno,
 description:'Saco '+s.size.toLocaleLowerCase('pt-BR')+' contendo '+s.coins.map((v,i)=>v+' '+['ouro','prata','bronze'][i]).join(', ')+'. Abra pela mochila para recolher as moedas.',
 treasureSack:{size:s.size,coins:s.coins.slice()}};
}

function chestDefaultCopy(p){const a=cloneItem(p);a.id=itemId();a.contents=[];return a;}
// Identifica cópias legítimas dos nove modelos, mesmo após receberem outro id
// ao serem salvas na biblioteca. Uma arte sozinha NÃO identifica as regras.
function chestPresetRules(chest){
 const pos=Number(chest?.sourcePreset),preset=Number.isInteger(pos)?CHEST_PRESETS[pos-1]:null;
 return preset && chest.rarity===preset.rarity && chest.size===preset.size &&
   Number(chest.capacity)===preset.capacity ? preset : null;
}
function chestApplyPresetRules(chest,preset){
 if(!chest||!preset)return;
 chest.size=preset.size;chest.rarity=preset.rarity;chest.capacity=preset.capacity;
 chest.sourcePreset=preset.sourcePreset;chest.guarantee=preset.guarantee.slice();
 chest.maxRarity=preset.maxRarity;chest.legendChance=preset.legendChance||0;
 chest.image=preset.image;
}
function chestNew(){return {id:itemId(),name:'',size:'Pequeno',rarity:'Comum',capacity:1,image:CHEST_PRESETS[0].image,contents:[],guarantee:[],sourcePreset:0,security:chestSecurityDefaults()};}
// 100 bronzes = 1 prata; 100 pratas = 1 ouro (regra já usada no Bregathyel).
const CHEST_SACK_MAX_GOLD=Object.freeze({Pequeno:20,Médio:80,Grande:120}); // limites exclusivos da geração aleatória
const SACK_PRESETS25=Object.freeze(['Pequeno','Médio','Grande'].map((size,i)=>Object.freeze({
 id:'sack-default-'+(i+1),type:'sack',size,name:'Saco '+size.toLocaleLowerCase('pt-BR')+' de moedas',image:CHEST_SIZE_ART[size]
})));
function chestSackModel25(preset){
 return {...chestSackEquipment({...preset,coins:[0,0,0]}),id:preset.id};
}
function chestSack(size){
 const min=({Pequeno:1,Médio:15,Grande:40})[size]||1;
 const max=CHEST_SACK_MAX_GOLD[size]||20;
 // Sorteia o VALOR total em bronze, nunca acima do teto em equivalentes de ouro.
 // A decomposição sempre permite misturar ouro, prata e bronze.
 const low=size==='Pequeno'&&chestRand(10)===0?1:min*10000;
 const high=low===1?9999:max*10000;
 const total=low+chestRand(high-low+1);
 const gold=Math.floor(total/10000),silver=Math.floor((total%10000)/100),bronze=total%100;
 return {...SACK_PRESETS25.find(p=>p.size===size)||SACK_PRESETS25[0],id:itemId(),coins:[gold,silver,bronze]};
}
function chestCoinValue(coins){return coins[0]*10000+coins[1]*100+coins[2];}
// Alimentos ficam fora tanto da geração quanto do seletor manual de recompensas.
function chestEligibleEquipment(x){
 if(!x||!CATEGORIES.includes(x.category)||isHiddenLegendaryTreasure(x)||isDecorativeQuiverV0935(x)||perishSpoiled24(x))return false;
 const n=String(x.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
 return !( (['Consumíveis','Utilidades'].includes(x.category)&&/\b(pao|carne|racao|alimento|comida|queijo|bife|fruta|maca|peixe|sopa|bolo)\b/.test(n))
    );
}

// A edição manual também aceita objetos de história. O sorteio exige uso mecânico.
function chestRandomSource(x,rarity){
 if(x?.category==='Materiais'||x?.alchemy25)return false;
 if(forgeRule(x)){
   if(!tiers86.includes(rarity)||x.rarity!==rarity)return false;
   const f=x.forgeRule;
   return gemRule815(f)||f.service==='smith'||(f.service==='armor'&&!!f.kind&&Number(f.value)>0)||
      (f.service==='magic'&&f.spell?.type==='Ofensiva'&&f.spell.base?.effects?.some(e=>e.kind==='Dano independente'));
 }
 if(!chestEligibleEquipment(x)||x.rarity==='Lendário'||!RARITIES.includes(x.rarity))return false;
 const magic=['Raro','Épico','Lendário'].includes(rarity);
 switch(x.category){
   case 'Utilidades':return false;
   case 'Consumíveis': {
     const c=x.consumption;
     if(c?.type==='Bônus temporário')return !!c.bonusKind && Number(c.bonusAmount)>0;
     if(c?.type==='Aplicar condição')return !!c.condition;
     return ['Restaurar PV','Restaurar PM','Remover condição','Remover condições'].includes(c?.type);
   }
   case 'Armas':return x.basicAttack!==false || !!x.spellEnabled;
   case 'Acessórios':return magic || (x.bonuses||[]).some(b=>b.kind && Number(b.value)>0);
   case 'Armaduras':case 'Escudos':return magic || Number(x.ca)>0;
   default:return false;
 }
}
function chestLootSources(rarity){
 const custom=libList('equipment');
 const basic=BAG_BASIC_MODELS;
 const pool=[...basic,...custom].filter(x=>!forgeRule(x)&&chestRandomSource(x,rarity));
 if(tiers86.includes(rarity))pool.push(...chestMaterials89().map(entry=>entry.item).filter(x=>chestRandomSource(x,rarity)));
 return pool;
}
const chestReservedLegendKeys=new Set();
function chestForbidLegendKeys(excluding){
 const preTaken=new Set(chestReservedLegendKeys);
 for(const t of state.arena?.pool25?.items||[])if(t.model&&t.model.id!==excluding?.id)for(const drop of t.model.contents||[])if(drop.item?.legendaryKey)preTaken.add(drop.item.legendaryKey);
 const taken=new Set([...(state.legendaryTreasuresFound||[]),...preTaken]);
 // A carroça contém baús fechados e também armas já retiradas desses baús.
 const stored=(state.caravan?.slots||[]).filter(Boolean);
 const wagonChests=stored.filter(s=>s.kind==='chest'&&s.chest).map(s=>s.chest);
 for(const chest of [...chestList(),...chestPendingList(),...wagonChests])if(chest.id!==excluding?.id)for(const drop of chest.contents||[])if(drop.item?.legendaryKey)taken.add(drop.item.legendaryKey);
 for(const slot of stored)if(slot.kind==='item'&&slot.item?.legendaryKey)taken.add(slot.item.legendaryKey);
 for(const p of state.characters||[]){for(const list of [p.bagSlots||[],p.equipmentSlots||[],p.preparedWeapons||[]])for(const item of list)if(item?.legendaryKey)taken.add(item.legendaryKey);}
 for(const org of state.realm?.orgs||[])for(const lot of org.warehouse39?.slots||[])if(lot?.item.legendaryKey)taken.add(lot.item.legendaryKey);
 for(const listing of state.market?.listings||[])if(listing.item?.legendaryKey)taken.add(listing.item.legendaryKey);
 for(const seller of state.market?.npcs||[])for(const item of seller.stock||[])if(item?.legendaryKey)taken.add(item.legendaryKey);
 return taken;
}
// Registra os artefatos somente após a recompensa ser efetivamente salva.
// Assim, excluir ou vender uma arma não permite encontrá-la outra vez na campanha.
function chestRememberLegendaries(chests){
 const keys=new Set(state.legendaryTreasuresFound||[]);
 for(const chest of chests)for(const d of chest?.contents||[])if(d.item?.legendaryKey)keys.add(d.item.legendaryKey);
 state.legendaryTreasuresFound=[...keys];
}
function chestLegend(excluding){
 const taken=chestForbidLegendKeys(excluding),possible=LEGENDARY_MODELS.filter(x=>!taken.has(x.legendaryKey));
 return possible.length?cloneItem(chestPick(possible)):null;
}
function chestCreateEnhanced(source,rarity,existingNames=[]){
 const x=cloneItem(source);x.id=itemId();x.quantity=1;x.rarity=rarity;
 const magic=['Raro','Épico','Lendário'].includes(rarity);
 if(x.category==='Armas'){
   weaponRoll21(x);
   // Não herdar poderes de um item-fonte de raridade diferente.
   x.effects=[];x.bonuses=[];
   let mainTheme=null;
   if(magic){
     const numberOfEffects=rarity==='Lendário'?2:rarity==='Épico'&&Math.random()<.45?2:1;
     const available=CHEST_MAGIC_THEMES.slice();
     for(let i=0;i<numberOfEffects;i++){
       const index=chestRand(available.length),theme=available.splice(index,1)[0];
       if(i===0)mainTheme=theme;
       x.effects.push(chestGeneratedWeaponEffect(theme,rarity));
     }
   }
   x.name=chestWeaponName(x,rarity,mainTheme,existingNames);
 }else if(['Armaduras','Escudos'].includes(x.category)){
   x.bonuses=[];x.effects=[];
   if(magic){
     const extra=rarity==='Lendário'?3:rarity==='Épico'?2:1;
     x.ca=Math.min(8,Math.max(0,Number(x.ca||0))+extra);
     if(rarity==='Lendário')x.bonuses=[{kind:'Constituição',value:1}];
     x.name=chestDistinctName(()=>source.name+' '+chestPick(CHEST_NAME_TITLES),existingNames);
   }
 }else if(x.category==='Acessórios'){
   x.effects=[];
   if(jewelPair23(source)&&BAG_BASIC_MODELS.includes(source))return jewelBalance23(x,rarity);
   if(['Anel','Colar'].includes(x.accessory)){x.rarity=source.rarity;return x;}
   if(magic){
     const attribute=chestPick(['Constituição','Inteligência','Sabedoria','Força','Destreza','Carisma']);
     x.bonuses=[{kind:attribute,value:rarity==='Lendário'?2:rarity==='Épico'?2:1}];
     if(rarity==='Lendário')x.bonuses.push({kind:chestPick(['PV máximos','PM máximos','Iniciativa','CA']),value:1});
     x.name=chestDistinctName(()=>source.name+' '+chestPick(CHEST_NAME_TITLES),existingNames);
   }
 }else if(x.category==='Consumíveis'){
   x.consumption=cloneItem(x.consumption||{});
   const t=x.consumption.type;
   if(['Restaurar PV','Restaurar PM'].includes(t)){
     x.consumption.amount=cloneItem(CHEST_POTION_DICE[rarity][chestPotionSize(source)]);
     if(/^Poção (vermelha|azul) /i.test(source.art||source.name))x.description='Recupera '+diceText(x.consumption.amount)+(t==='Restaurar PV'?' PV.':' PM.');
   }else if(['Remover condições','Remover condição'].includes(t)){
     // Poções verdes mantêm seu efeito, mas podem remover mais condições.
     x.consumption.type='Remover condições';
     x.consumption.conditionCount=Math.min(6,Math.max(1,Number(source.consumption?.conditionCount)||1)+RARITIES.indexOf(rarity));
     // Atualizar a descrição original: não exibir 'remove 1' numa poção rara que remove 3.
     x.description=`Remove aleatoriamente até ${x.consumption.conditionCount} condição(ões) negativa(s) do alvo, sem remover concentração.`;
   }
   // Só gerar bônus efetivos em poções com recuperação ou purificação.
   x.consumption.extraEffects=['Restaurar PV','Restaurar PM','Remover condições'].includes(x.consumption.type)?chestPotionExtras(x,rarity):[];
   if(magic){
     x.name=chestDistinctName(()=>source.name+' '+chestPick(['da Aurora','do Fôlego Antigo','das Três Luas','do Alquimista','do Bosque Antigo','do Sol Poente','da Fonte Prateada','da Noite Serena','do Curandeiro','dos Viajantes']),existingNames);
   }
   const extraText=x.consumption.extraEffects.map(chestPotionEffectText).filter(Boolean);
   if(extraText.length)x.description=(x.description||'')+' Efeitos adicionais: '+extraText.join('; ')+'.';

 }

 return x;
}
const CHEST_GROUPS25={mixed:'Variados',treasure:'Tesouros',material:'Materiais',supply:'Suprimentos'};
function chestGroup25(x){
 if(x?.treasureSack||['Armas','Armaduras','Escudos','Acessórios'].includes(x?.category))return 'treasure';
 if(x?.category==='Materiais'||forgeRule(x))return 'material';
 return 'supply';
}
function chestChoices25(rarity,group){
 const sources=chestLootSources(rarity);
 // Only fresh provisions, never spoiled food or narrative-only items.
 if(group==='supply'&&rarity==='Comum')sources.push(...BAG_BASIC_MODELS.filter(x=>x.perish24&&!perishSpoiled24(x)));
 return sources.filter(x=>(!group||group==='mixed'||chestGroup25(x)===group)&&RARITIES.indexOf(x.rarity)<=RARITIES.indexOf(rarity)&&(!["Anel","Colar"].includes(x.accessory)||BAG_BASIC_MODELS.includes(x)||x.rarity===rarity));
}
function chestRollItem(rarity,existingNames=[],group=null,cached=null){
 const candidates=cached||chestChoices25(rarity,group);
 if(!candidates.length)throw Error('Não há equipamentos na biblioteca ou modelos padrão disponíveis.');
 const fresh=candidates.filter(x=>!forgeRule(x)||!existingNames.includes(x.name));
 const x=chestPick(fresh.length?fresh:candidates);
 if(forgeRule(x))return {id:itemId(),type:'item',item:{...libTemplate('equipment',x),id:itemId()}};
 if(x.category==='Materiais')return {id:itemId(),type:'item',item:{...cloneItem(x),id:itemId(),quantity:1}};
 const item=x.perish24?{...libTemplate("equipment",x),id:itemId()}:chestCreateEnhanced(x,rarity,existingNames);
 if(!jewelPair23(item)&&existingNames.includes(item.name)){const base=item.name;item.name=chestDistinctName(()=>base+' '+chestPick(CHEST_PLAIN_TITLES),existingNames);}
 return {id:itemId(),type:'item',item};
}
// Todas as gerações de baús lendários, padrão ou personalizados, têm
// a mesma chance de conceder UMA das 12 armas únicas ainda disponíveis.
// A chance é sorteada uma única vez por baú, independentemente da capacidade.
const CHEST_UNIQUE_CHANCE=0.05;
function chestRandomize(chest){
 const standard=chestPresetRules(chest);
 const guarantees=standard?standard.guarantee:chest.guarantee;
 const isLegendary=chest.rarity==='Lendário';
 // O sorteio da única não depende do tamanho, da arte, de sourcePreset ou
 // de configurações antigas de legendChance salvas em baús personalizados.
 const group=Object.hasOwn(CHEST_GROUPS25,chest.lootCategory25)?chest.lootCategory25:'mixed';
 const unique=isLegendary && ['mixed','treasure'].includes(group) && Math.random()<CHEST_UNIQUE_CHANCE?chestLegend(chest):null;
 // Reservar espaço para a única ANTES de preencher as recompensas normais:
 // baús de capacidade 1 também podem encontrar uma única. Se houver espaço,
 // a garantia de pelo menos uma lendária normal continua valendo.
 const regularSlots=Math.max(0,chest.capacity-(unique?1:0));
 const needed=Array.isArray(guarantees)?guarantees.slice(0,regularSlots):[];
 if(standard&&regularSlots>0&&chest.rarity!=='Comum'&&!needed.includes(chest.rarity))needed.unshift(chest.rarity);
 if(isLegendary && regularSlots>0){
   if(!needed.includes('Lendário'))needed.unshift('Lendário');
   if(needed.length>regularSlots)needed.length=regularSlots;
 }
 const drops=[];
 const usedNames=()=>drops.filter(d=>d.type==='item').map(d=>d.item.name);
 // A mistura usa uma rotação embaralhada: não pode virar um baú só de materiais.
 const cycle=['treasure','material','supply'];
 for(let i=cycle.length-1;i>0;i--){const j=chestRand(i+1);[cycle[i],cycle[j]]=[cycle[j],cycle[i]]}
 let turn=0;const pools=new Map();
 function roll(rarity,guaranteed){
   let type=group==='mixed'?cycle[turn++%cycle.length]:group;
   if(type==='treasure'&&!guaranteed&&Math.random()<.23)return chestSack(chest.size);
   const key=rarity+'|'+type;if(!pools.has(key))pools.set(key,chestChoices25(rarity,type));
   return chestRollItem(rarity,usedNames(),type,pools.get(key));
 }
 for(const rarity of needed)drops.push(roll(rarity,true));
 if(unique)drops.push({id:itemId(),type:'item',item:unique});
 const choices=isLegendary?['Raro','Épico','Lendário']:
   RARITIES.slice(0,Math.min(4,RARITIES.indexOf(chest.rarity))+1);
 while(drops.length<chest.capacity)drops.push(roll(chestPick(choices),false));
 // As armas únicas nunca são escolhidas pelo mestre nem copiadas dos modelos.
 // chestLegend respeita o registro permanente de únicas já encontradas.
 chest.contents=drops.sort(()=>Math.random()-.5);
 return chest;
}
function chestArt(chest){return safeArt(chest.image)||CHEST_PRESETS[(chest.sourcePreset||1)-1]?.image||CHEST_PRESETS[0].image;}
function chestDropArt(drop){return drop.type==='sack'?CHEST_SIZE_ART[drop.size]:itemArt(drop.item);}
function chestDropUnique(drop){return drop?.type==='item'&&isHiddenLegendaryTreasure(drop.item);}
function chestDropName(drop){return drop.type==='sack'?drop.name+(drop.coins?' · '+drop.coins.map((n,i)=>n+' '+['ouro','prata','bronze'][i]).join(', '):''):itemName813(drop.item)||'Item';}
function chestDropMarkup(drop,index){return `<div class="chest-drop ${chestDropUnique(drop)?'chest-unique-drop':''}" data-drop-index="${index}"><img src="${esc(chestDropArt(drop))}" alt=""><div><strong>${esc(chestDropName(drop))}</strong><small>${esc(drop.type==='sack'?'Moedas · 1 espaço':drop.item.category+' · '+drop.item.rarity+' · 1 espaço')}</small></div>${drop.type==='sack'&&chestDialog.take25?'<button type="button" data-drop-edit25="'+index+'">Editar</button>':''}<button type="button" data-chest-remove="${index}" aria-label="Remover recompensa">✕</button></div>`;}
let chestDraft=null, chestEditingId=null, chestView='chests', chestRulesCustomized=false;
let sackEditingId=null;
const sackDialog=restDialogMake('coinSackEditorDialog');
const chestDialog=restDialogMake('chestEditorDialog');
for(const dlg of [chestDialog,sackDialog])dlg.addEventListener('close',()=>{if(!dlg.open)delete dlg.take25});
function chestTabBar(){return `<nav class="lib-tabs" aria-label="Categorias da biblioteca">${Object.entries(LIB_INFO).sort((a,b)=>a[1][0].localeCompare(b[1][0],'pt-BR')).map(([k,v])=>`<button type="button" data-lib-tab="${k}" aria-pressed="${libKind===k}" class="${libKind===k?'selected':''}">${v[0]} <small>${libList(k).length}</small></button>`).join('')}</nav>`;}
function chestSubnav(){return `<div class="chest-subnav"><button type="button" data-chest-view="chests" class="${chestView==='chests'?'selected':''}">Baús</button><button type="button" data-chest-view="sacks" class="${chestView==='sacks'?'selected':''}">Sacos de moedas (${chestSackList().length})</button><button type="button" data-chest-view="pending" class="${chestView==='pending'?'selected':''}">Para a carroça (${chestPendingList().length})</button></div>`;}
function chestLibraryDraw(){
  const presets=libSource,search=libQuery.toLocaleLowerCase('pt-BR'),entries=presets?CHEST_PRESETS:chestList();
  if(chestView==='sacks'){
    const sacks=(presets?SACK_PRESETS25:chestSackList()).filter(x=>x.name.toLocaleLowerCase('pt-BR').includes(search));
    libDialog.innerHTML=`<div class="lib-page-head"><div><h2>Bibliotecas</h2></div><button type="button" data-lib-close>✕ Fechar</button></div>${chestTabBar()}${chestSubnav()}<div class="lib-toolbar"><button type="button" class="lib-primary" data-sack-new>+ Criar saco de moedas</button><button type="button" data-chest-presets>${presets?'← Voltar à biblioteca':'Copiar modelos padrão'}</button></div><input id="chestSearch" type="search" placeholder="Pesquisar sacos" value="${esc(libQuery)}"><p id="chestMessage" role="status"></p><div class="lib-content-grid">${sacks.map(x=>`<button type="button" class="lib-content-tile" data-sack-open="${esc(x.id)}"><span class="lib-content-art"><img src="${esc(CHEST_SIZE_ART[x.size])}" alt=""></span><span class="lib-content-name">${esc(x.name)}</span><span class="lib-origin">${presets?'Até '+CHEST_SACK_MAX_GOLD[x.size]+' ouros · aleatório':esc(x.size)+' · '+esc(moneyText(x.coins))}</span></button>`).join('')||'<p class="empty-note">'+(presets?'Nenhum modelo encontrado.':'Nenhum saco criado.')+'</p>'}</div>`;
    return;
  }
  if(chestView==='pending'){
    const waiting=chestPendingList();
    libDialog.innerHTML=`<div class="lib-page-head"><div><h2>Baús recebidos em batalhas</h2><p class="lib-help">A entrega é manual, mesmo com espaço na carroça.</p></div><button type="button" data-lib-close>✕ Fechar</button></div>${chestTabBar()}${chestSubnav()}<div class="lib-toolbar"><button type="button" data-chest-return>← Voltar aos baús</button></div><p id="chestMessage" role="status"></p><div class="lib-content-grid">${waiting.map(x=>`<div class="lib-content-tile chest-pending-tile"><span class="lib-content-art"><img src="${esc(chestArt(x))}" alt=""></span><span class="lib-content-name">${esc(x.name)}</span><span class="lib-origin">${esc(x.rarity)} · ${x.contents?.length||0} recompensa(s)</span><div class="chest-pending-actions"><button type="button" class="lib-primary" data-chest-pending-deliver="${esc(x.id)}">${travelAllowed(4)?'Entregar':'Abrir'}</button><button type="button" class="lib-editor-danger" data-chest-pending-delete="${esc(x.id)}">Excluir</button></div></div>`).join('')||'<p class="empty-note">Nenhum baú aguardando decisão do mestre.</p>'}</div>`;
    return;
  }
  libDialog.innerHTML=`<div class="lib-page-head"><div><h2>Bibliotecas</h2></div><button type="button" data-lib-close>✕ Fechar</button></div>
    ${chestTabBar()}${chestSubnav()}<div class="lib-toolbar"><button type="button" class="lib-primary" data-chest-new>+ Cadastrar baú</button><button type="button" data-chest-presets>${presets?'← Voltar à biblioteca':'Copiar modelos padrão'}</button><div class="lib-toolbar-files"><button type="button" data-chest-import>⇧ Importar JSON</button><button type="button" data-chest-export>⇩ Exportar JSON</button></div><input id="chestJsonFile" type="file" accept=".json,application/json" hidden></div>
    <input id="chestSearch" type="search" placeholder="Pesquisar baús" value="${esc(libQuery)}" aria-label="Pesquisar baús"><p id="chestMessage" role="status"></p>
    <div class="lib-content-grid">${entries.filter(x=>x.name.toLocaleLowerCase('pt-BR').includes(search)).map((x,i)=>`<button type="button" class="lib-content-tile" data-chest-open="${esc(x.id)}"><span class="lib-content-art"><img src="${esc(chestArt(x))}" alt="" loading="lazy"></span><span class="lib-content-name">${esc(x.name)}</span><span class="lib-origin">${esc(x.rarity)} · ${x.capacity} espaço(s)</span></button>`).join('')||'<p class="empty-note">Nenhum baú encontrado.</p>'}</div>`;
}
function chestEditorDraw(){
  const d=chestDraft;if(!d)return;
  const current=Array.isArray(d.contents)?d.contents:[];
  const available=chestEquipmentCatalog();
  const options89=Object.entries({equipment:'Equipamentos e itens',...forgeTypes84}).map(([key,label])=>{
    const entries=available.filter(x=>(forgeRule(x.item)?.service||'equipment')===key);
    return entries.length?`<optgroup label="${esc(label)}">${entries.map(x=>`<option value="${esc(x.key)}">${esc(x.item.name)} · ${esc(x.item.rarity)} · ${esc(x.origin.replace('Forja · ',''))}</option>`).join('')}</optgroup>`:'';
  }).join('');
  const gallery=[...CHEST_PRESETS.map(x=>x.image)];
  const selectedImg=chestArt(d);
  chestDialog.innerHTML=`<div class="chest-editor-head"><h2>${chestDialog.take25?'Editar recompensa':chestEditingId?'Editar baú':'Cadastrar baú'}</h2><button type="button" data-chest-close>✕ Fechar</button></div>
    <div class="chest-editor-main"><div class="chest-art-preview"><img src="${esc(selectedImg)}" alt="Arte do baú"><label class="chest-upload">Enviar imagem própria<input type="file" accept="image/png,image/jpeg,image/webp" id="chestPhoto"></label></div>
    <div class="chest-form-fields"><label>Nome do baú<input id="chestName" maxlength="120" value="${esc(d.name)}" placeholder="Nome do baú"></label>
    <label>Raridade<select id="chestRarity">${options(RARITIES,d.rarity)}</select></label>
    <label>Tamanho<select id="chestSize">${options(['Pequeno','Médio','Grande'],d.size)}</select></label>
    <label>Quantidade de espaços<input id="chestCapacity" type="number" min="1" max="30" value="${d.capacity}"></label></div></div>
    ${chestSecurityEditorMarkup(d)}
    <h3>Escolher uma das nove artes</h3><p class="lib-help">Em baús novos, a arte define a raridade, os espaços e as recompensas mínimas. Trocar a arte de um baú salvo preserva os itens.</p><div class="chest-art-grid">${gallery.map((art,i)=>`<button type="button" class="${selectedImg===art?'selected':''}" data-chest-art="${i}" title="${esc(CHEST_PRESETS[i].name)}"><img src="${esc(art)}" alt="${esc(CHEST_PRESETS[i].name)}"></button>`).join('')}</div>
    <div class="chest-loot-head"><div><h3>Conteúdo (${current.length}/${d.capacity})${d.lootCategory25?" · "+esc(CHEST_GROUPS25[d.lootCategory25]||"Variados"):""}</h3><small>Cada saco de moedas ocupa um espaço.</small></div><button type="button" data-chest-generate>🎲 Gerar conteúdo aleatório</button></div>
    <div class="chest-loot-items">${current.map(chestDropMarkup).join('')||'<p class="empty-note">Baú vazio. Adicione recompensas ou use a geração aleatória.</p>'}</div>
    <div class="chest-add-row"><label>Equipamentos e forja<select id="chestEquipmentChoice"><option value="">Selecione um item…</option>${options89}</select></label><button type="button" data-chest-add-item>+ Item</button><label>Saco de moedas<select id="chestSackChoice"><option value="random">Aleatório do tamanho do baú</option>${SACK_PRESETS25.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')}${chestSackList().map(x=>`<option value="${esc(x.id)}">${esc(x.name)} · ${esc(moneyText(x.coins))}</option>`).join('')}</select></label><button type="button" data-chest-add-sack>+ Saco de moedas</button></div>
    <p id="chestEditorMsg" role="status"></p><div class="chest-editor-actions"><button type="button" data-chest-cancel>Cancelar</button>${chestEditingId?'<button type="button" class="lib-editor-danger" data-chest-delete>Excluir</button>':''}<button type="button" class="lib-primary" data-chest-save>Salvar baú</button></div>`;
  chestSecurityUpdateControls(chestDialog);
}
function chestSyncForm(){
  if(!chestDraft)return;
  const name=chestDialog.querySelector('#chestName'),rarity=chestDialog.querySelector('#chestRarity'),size=chestDialog.querySelector('#chestSize'),cap=chestDialog.querySelector('#chestCapacity');
  if(name)chestDraft.name=name.value;
  if(rarity)chestDraft.rarity=rarity.value;
  if(size)chestDraft.size=size.value;
  if(cap)chestDraft.capacity=Math.max(1,Math.min(30,Math.trunc(Number(cap.value)||1)));
  chestSecuritySync(chestDraft,chestDialog);
}
// Os baús personalizados abrem em modo de consulta; os padrões ainda abrem o editor.
function chestOpenPreview(chest){
  const drops=Array.isArray(chest.contents)?chest.contents:[];
  chestDialog.innerHTML=`<div class="chest-editor-head"><h2>${esc(chest.name)}</h2><button type="button" data-chest-close>✕ Fechar</button></div>
    <div class="chest-preview-summary"><img src="${esc(chestArt(chest))}" alt="Arte do baú"><div><p><strong>Raridade:</strong> ${esc(chest.rarity)}</p><p><strong>Tamanho:</strong> ${esc(chest.size)}</p><p><strong>Espaços:</strong> ${drops.length}/${Number(chest.capacity)||drops.length}</p><p><strong>Segurança:</strong> ${esc(chestSecurityDescription(chest))}</p></div></div>
    <h3>Itens do baú</h3><div class="chest-preview-drops">${drops.map(drop=>`<div class="chest-drop ${chestDropUnique(drop)?'chest-unique-drop':''}"><img src="${esc(chestDropArt(drop))}" alt=""><div><strong>${esc(chestDropName(drop))}</strong><small>${esc(drop.type==='sack'?'Saco de moedas':`${drop.item?.category||'Item'} · ${drop.item?.rarity||'Comum'}`)}</small></div></div>`).join('')||'<p class="empty-note">Este baú está vazio.</p>'}</div>
    <p id="chestEditorMsg" role="status"></p><div class="chest-editor-actions"><button type="button" data-chest-preview-edit="${esc(chest.id)}">Editar</button><button type="button" class="lib-primary" data-chest-preview-deliver="${esc(chest.id)}" >${travelAllowed(4)?'Entregar':'Abrir sem carroça'}</button></div>`;
  if(!chestDialog.open)chestDialog.showModal();
}
function chestOpenEditor(x){
  const isPreset=String(x?.id||'').startsWith('chest-default-');
  chestEditingId=isPreset||chestDialog.take25?null:(x?.id||null);
  chestDraft=x?(isPreset?chestDefaultCopy(x):cloneItem(x)):chestNew();
  // Modelos existentes podem trocar de arte sem perder raridade/capacidade.
  chestRulesCustomized=!!(x&&!isPreset);
  chestEditorDraw();
  if(!chestDialog.open)chestDialog.showModal();
}
function chestMsg(t){const n=chestDialog.querySelector('#chestEditorMsg');if(n)n.textContent=t;else toast(t);}
function chestSave(){
  chestSyncForm();const d=chestDraft;if(!d)return;
  d.name=String(d.name||'').trim();
  if(!d.name){chestMsg('Informe um nome para o baú.');return;}
  if(d.contents.length>d.capacity){chestMsg('Há mais itens do que espaços disponíveis.');return;}
  if(!RARITIES.includes(d.rarity)||!['Pequeno','Médio','Grande'].includes(d.size)){chestMsg('Raridade ou tamanho inválido.');return;}
  if(!chestSecurityValid(d.security)){chestMsg('Tranca, armadilha ou dano inválidos. Confira as CDs (1–50) e o dano em dados (ex.: 2d6).');return;}
  d.securityStatus={unlocked:false,disarmed:false,triggered:false,opened:false};
  if(chestDialog.take25){chestDialog.take25(cloneItem(d));chestDialog.close();return}
  const prev=chestList().slice(),next=prev.slice(),i=next.findIndex(x=>x.id===chestEditingId);
  const clean=cloneItem(d);clean.id=i>=0?next[i].id:itemId();
  if(i>=0)next[i]=clean;else next.push(clean);
  state.contentLibraries.chests=next;
  const previousFound=state.legendaryTreasuresFound;
  try{chestRememberLegendaries([clean]);Store.save();if(document.querySelector('#realm form.close43')){chestDialog.dataset.saved47=clean.id;chestDialog.close();return}chestDialog.close();libSource=false;libDraw();}
  catch(e){state.contentLibraries.chests=prev;state.legendaryTreasuresFound=previousFound;chestMsg('Erro ao salvar. Verifique espaço de armazenamento.');}
}
chestDialog.addEventListener('change',e=>{
 if(['chestLockEnabled','chestTrapEnabled','chestForceEnabled'].includes(e.target.id))chestSecurityUpdateControls(chestDialog);
});
chestDialog.addEventListener('input',e=>{
 // Se o mestre personalizou raridade, tamanho ou vagas, as garantias antigas
 // não podem ficar escondidas e influenciar os próximos sorteios.
 if(['chestRarity','chestSize','chestCapacity'].includes(e.target.id)){
   chestRulesCustomized=true;
   if(chestDraft){chestDraft.sourcePreset=0;chestDraft.guarantee=[];chestDraft.maxRarity=undefined;chestDraft.legendChance=0;}
 }
});
chestDialog.addEventListener('change',async e=>{
 if(e.target.id!=='chestPhoto')return;
 const f=e.target.files?.[0];if(!f)return;
 try{
  if(f.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Envie PNG, JPEG ou WebP de até 5 MB.');
  const str=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f);});
  chestSyncForm();chestDraft.image=str;chestEditorDraw();
 }catch(err){chestMsg(err.message||'Erro ao carregar imagem.');}
});
chestDialog.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('chestClose' in d||'chestCancel' in d){chestDialog.close();return;}
 if('chestPreviewEdit' in d){const x=chestList().find(x=>x.id===d.chestPreviewEdit);if(x)chestOpenEditor(x);return;}
 if('chestPreviewDeliver' in d){const x=chestList().find(x=>x.id===d.chestPreviewDeliver);if(!x)return;await caravanDeliverChest(x);return;}
 if('chestArt' in d){
   chestSyncForm();const preset=CHEST_PRESETS[Number(d.chestArt)];if(!preset)return;
   // Enquanto um baú novo ainda não foi personalizado, escolher a arte
   // escolhe também o modelo real. Nunca apaga recompensas já adicionadas.
   if(!chestRulesCustomized && !chestDraft.contents.length){
     if(CHEST_PRESETS.some(p=>p.name===chestDraft.name))chestDraft.name=preset.name;
     chestApplyPresetRules(chestDraft,preset);
   }else chestDraft.image=preset.image;
   chestEditorDraw();return;
 }
 if('dropEdit25' in d&&chestDraft){chestSyncForm();const i=+d.dropEdit25;sackDialog.take25=x=>{chestDraft.contents[i]=x;chestEditorDraw()};sackEditorOpen(chestDraft.contents[i]);return}
 if('chestGenerate' in d){chestSyncForm();try{chestRandomize(chestDraft);chestEditorDraw();}catch(err){chestMsg(err.message);}return;}
 if('chestRemove' in d){chestSyncForm();chestDraft.contents.splice(Number(d.chestRemove),1);chestEditorDraw();return;}
 if('chestAddItem' in d){const id=chestDialog.querySelector('#chestEquipmentChoice')?.value;const found=chestEquipmentCatalog().find(x=>x.key===id);if(!found)return chestMsg('Selecione um item.');chestSyncForm();if(chestDraft.contents.length>=chestDraft.capacity)return chestMsg('O baú está cheio.');const item=libTemplate('equipment',found.item);item.id=itemId();chestDraft.contents.push({id:itemId(),type:'item',item});chestEditorDraw();return;}
 if('chestAddSack' in d){const key=chestDialog.querySelector('#chestSackChoice')?.value;chestSyncForm();if(chestDraft.contents.length>=chestDraft.capacity)return chestMsg('O baú está cheio.');const chosen=chestSackList().find(x=>x.id===key);const sack=chosen?cloneItem(chosen):chestSack(SACK_PRESETS25.find(p=>p.id===key)?.size||chestDraft.size);sack.id=itemId();sack.image=CHEST_SIZE_ART[sack.size];chestDraft.contents.push(sack);chestEditorDraw();return;}
 if('chestSave' in d){chestSave();return;}
 if('chestDelete' in d){if(await openSiteDialog({title:'Excluir baú?',message:'Excluir este baú e as recompensas guardadas nele?',confirm:true,danger:true})!==true)return;
    const old=chestList().slice();state.contentLibraries.chests=old.filter(x=>x.id!==chestEditingId);
    try{Store.save();chestDialog.close();libSource=false;libDraw();}catch(e){state.contentLibraries.chests=old;chestMsg('Não foi possível excluir.');}return;}
});

// Sacos cadastrados são consultados antes de editar; 'Entregar' cria um saco
// físico independente na carroça, sem alterar nem consumir o cadastro do mestre.
function sackOpenPreview(sack){
 if(!sack)return;
 const image=CHEST_SIZE_ART[sack.size]||CHEST_SIZE_ART.Pequeno;
 sackDialog.innerHTML=`<div class="chest-editor-head"><h2>${esc(sack.name)}</h2><button type="button" data-sack-close aria-label="Fechar visualização">✕ Fechar</button></div>
   <div class="sack-preview-summary"><img src="${esc(image)}" alt="Saco de moedas"><div><p><strong>Tamanho:</strong> ${esc(sack.size)}</p><p><strong>Ouro:</strong> ${Number(sack.coins?.[0])||0}</p><p><strong>Prata:</strong> ${Number(sack.coins?.[1])||0}</p><p><strong>Bronze:</strong> ${Number(sack.coins?.[2])||0}</p><p><strong>Total:</strong> ${esc(moneyText(sack.coins||[0,0,0]))}</p></div></div>
   <p id="sackPreviewMsg" role="status"></p><div class="chest-sack-actions"><button type="button" data-sack-preview-edit="${esc(sack.id)}">Editar</button><button type="button" class="lib-primary" data-sack-preview-deliver="${esc(sack.id)}">Entregar</button></div>`;
 if(!sackDialog.open)sackDialog.showModal();
}
// Sacos independentes podem entrar em baús ou ser entregues diretamente à carroça.
function sackEditorOpen(sack,copyPreset=false){
 sackEditingId=copyPreset?null:sack?.id||null;
 const x=sack||{name:'',size:'Pequeno',coins:[0,0,0]};
 sackDialog.innerHTML=`<h2>${sack?'Editar':'Criar'} saco de moedas</h2><form id="sackForm"><div class="sack-editor-layout"><img id="sackArt" src="${esc(CHEST_SIZE_ART[x.size])}" alt="Arte do saco"><div><label>Nome do saco<input name="name" maxlength="120" required value="${esc(x.name)}" placeholder="Ex.: Pagamento dos mercenários"></label><label>Tamanho<select name="size">${options(['Pequeno','Médio','Grande'],x.size)}</select></label><div class="sack-money-fields">${['Ouro','Prata','Bronze'].map((n,i)=>`<label>${n}<input type="number" name="coin${i}" min="0" max="9007199254740991" required step="1" value="${x.coins[i]||0}"></label>`).join('')}</div><small id="sackLimit"></small></div></div><p id="sackError" role="alert"></p><div class="chest-sack-actions"><button type="button" data-sack-random>🎲 Gerar valores</button>${sackEditingId&&!sackDialog.take25?'<button type="button" data-sack-delete>Excluir</button>':''}<button type="button" data-sack-cancel>Cancelar</button><button type="submit" class="lib-primary">Salvar saco</button></div></form>`;
 if(!sackDialog.open)sackDialog.showModal();sackUpdateLimit();
}
function sackUpdateLimit(){const f=sackDialog.querySelector('#sackForm');if(!f)return;const size=f.elements.size.value;f.querySelector('#sackArt').src=CHEST_SIZE_ART[size];const n=f.querySelector('#sackLimit');if(n)n.textContent='Limite do sorteio: '+CHEST_SACK_MAX_GOLD[size]+' ouros equivalentes.';}
sackDialog.addEventListener('change',e=>{if(e.target.name==='size')sackUpdateLimit();});
sackDialog.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if('sackClose' in b.dataset||'sackCancel' in b.dataset){sackDialog.close();return;}
 if('sackPreviewEdit' in b.dataset){const x=chestSackList().find(x=>x.id===b.dataset.sackPreviewEdit);if(x)sackEditorOpen(x);return;}
 if('sackPreviewDeliver' in b.dataset){const x=chestSackList().find(x=>x.id===b.dataset.sackPreviewDeliver);if(x)await caravanDeliverSack(x);return;}
 if('sackRandom' in b.dataset){const f=sackDialog.querySelector('#sackForm'),x=chestSack(f.elements.size.value);x.coins.forEach((v,i)=>f.elements['coin'+i].value=v);return;}
 if('sackDelete' in b.dataset){if(await openSiteDialog({title:'Excluir saco de moedas?',message:'As cópias já entregues aos jogadores ou guardadas em baús não serão afetadas.',confirm:true,danger:true})!==true)return;
   const old=chestSackList().slice();state.contentLibraries.coinSacks=old.filter(x=>x.id!==sackEditingId);try{await Store.flush();sackDialog.close();chestLibraryDraw();}catch{state.contentLibraries.coinSacks=old;sackDialog.querySelector('#sackError').textContent='Não foi possível excluir.';}return;}
});
sackDialog.addEventListener('submit',async e=>{
 if(e.target.id!=='sackForm')return;e.preventDefault();const f=e.target,err=f.querySelector('#sackError');err.textContent='';
 const size=f.elements.size.value,coins=[0,1,2].map(i=>Number(f.elements['coin'+i].value)),name=f.elements.name.value.trim();
 if(!name||name.length>120||!Object.hasOwn(CHEST_SACK_MAX_GOLD,size)||!validMoney(coins)){err.textContent='Nome, tamanho ou quantidade de moedas inválidos.';return;}
 const old=chestSackList().slice(),next=old.slice(),idx=next.findIndex(x=>x.id===sackEditingId);
 const result={id:idx>=0?next[idx].id:itemId(),type:'sack',name,size,coins,image:CHEST_SIZE_ART[size]};
 if(sackDialog.take25){sackDialog.take25(result);sackDialog.close();return}
 if(idx>=0)next[idx]=result;else next.push(result);
 state.contentLibraries.coinSacks=next;
 try{await Store.flush();sackDialog.close();if(chestDialog.open){chestEditorDraw();const pick=chestDialog.querySelector('#chestSackChoice');if(pick)pick.value=result.id;}else{chestView='sacks';libSource=false;libQuery='';chestLibraryDraw();}}catch{state.contentLibraries.coinSacks=old;err.textContent='Não foi possível salvar o saco de moedas.';}
});
libDialog.addEventListener('input',e=>{
 if(libKind==='chests'&&e.target.id==='chestSearch'){
  libQuery=e.target.value;chestLibraryDraw();
  const field=libDialog.querySelector('#chestSearch');if(field){field.focus();field.setSelectionRange(libQuery.length,libQuery.length);}
 }
});
libDialog.addEventListener('click',async e=>{
 if(libKind!=='chests')return;
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('chestView' in d){chestView=d.chestView;libSource=false;libQuery='';chestLibraryDraw();return;}
 if('chestReturn' in d){chestView='chests';libSource=false;libQuery='';chestLibraryDraw();return;}
 if('sackNew' in d){sackEditorOpen(null);return;}
 if('sackOpen' in d){const preset=SACK_PRESETS25.find(x=>x.id===d.sackOpen);if(preset)sackEditorOpen(chestSack(preset.size),true);else sackOpenPreview(chestSackList().find(x=>x.id===d.sackOpen));return;}
 if('chestNew' in d)return chestOpenEditor(null);
 if('chestPresets' in d){libSource=!libSource;chestLibraryDraw();return;}
 if('chestPendingDeliver' in d){const x=chestPendingList().find(x=>x.id===d.chestPendingDeliver);if(x&&await caravanDeliverChest(x,true))chestLibraryDraw();return;}
 if('chestPendingDelete' in d){const x=chestPendingList().find(x=>x.id===d.chestPendingDelete);if(!x)return;
   if(await openSiteDialog({title:'Excluir baú da fila?',message:`Descartar definitivamente o baú “${x.name}” e todas as suas recompensas?`,confirm:true,danger:true})!==true)return;
   const previous=state.pendingCaravanChests;state.pendingCaravanChests=chestPendingList().filter(p=>p.id!==x.id);
   try{await Store.flush();chestLibraryDraw();toast('Baú excluído da fila.');}catch(err){state.pendingCaravanChests=previous;toast('Não foi possível excluir o baú.');}return;
 }
 if('chestOpen' in d){const preset=CHEST_PRESETS.find(z=>z.id===d.chestOpen),saved=chestList().find(z=>z.id===d.chestOpen);if(preset)chestOpenEditor(preset);else if(saved)chestOpenPreview(saved);return;}
 if('chestExport' in d){return downloadJSON({schema:'bregathyel-library-1',version:APP_VERSION,category:'chests',entries:chestList().map(x=>cloneItem(x))},'Baus.json');}
 if('chestImport' in d){libDialog.querySelector('#chestJsonFile')?.click();return;}
});
libDialog.addEventListener('change',async e=>{
 if(libKind!=='chests'||e.target.id!=='chestJsonFile')return;
 const f=e.target.files?.[0];if(!f)return;
 try{
   if(f.size>40*1024*1024)throw Error('Arquivo maior que 40 MB.');
   const data=JSON.parse(await f.text());
   if(data?.schema!=='bregathyel-library-1'||data.category!=='chests'||!Array.isArray(data.entries)||data.entries.length>500)throw Error('Arquivo JSON de baús inválido.');
   const old=chestList().slice(),known=new Set(old.map(x=>x.id));let count=0;
   for(const v of data.entries){
     if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>120||!RARITIES.includes(v.rarity)||!['Pequeno','Médio','Grande'].includes(v.size)||!Number.isInteger(v.capacity)||v.capacity<1||v.capacity>30||!Array.isArray(v.contents)||v.contents.length>v.capacity)throw Error('Baú inválido no arquivo.');
     if(typeof v.image!=='string'||(v.image&&!safeArt(v.image)))throw Error('Imagem de baú inválida.');
     if(v.security!==undefined&&!chestSecurityValid(v.security))throw Error('Tranca ou armadilha inválida.');
     for(const entry of v.contents){
       if(entry.type==='sack'){if(!['Pequeno','Médio','Grande'].includes(entry.size)||!Array.isArray(entry.coins)||entry.coins.length!==3||!entry.coins.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Saco de moedas inválido.');}
       else if(entry.type==='item'){libValidate('equipment',entry.item);}else throw Error('Conteúdo desconhecido.');
     }
     const chest=cloneItem(v);chest.securityStatus={unlocked:false,disarmed:false,triggered:false,opened:false};if(!chest.id||known.has(chest.id))chest.id=itemId();known.add(chest.id);old.push(chest);count++;
   }
   const before=chestList().slice();state.contentLibraries.chests=old;
   try{Store.save();}catch(err){state.contentLibraries.chests=before;throw Error('Não foi possível salvar a importação.');}
   libSource=false;chestLibraryDraw();libDialog.querySelector('#chestMessage').textContent=count+' baú(s) importado(s).';
 }catch(err){const n=libDialog.querySelector('#chestMessage');if(n)n.textContent=err.message||'Erro na importação.';}
 e.target.value='';
});


