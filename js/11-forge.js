

'use strict';
const minerals815=[
 ['Rubi bruto','Anel de rubi','Colar de rubi'],
 ['Safira bruta','Anel de safira','Colar de safira'],
 ['Esmeralda bruta','Anel de esmeralda'],
 ['Ametista bruta','Anel de ametista'],
 ['Pepita de ouro','Anel dourado'],
 ['Obsidiana','Anel sombrio'],
 ['Pedra da Lua','Colar lunar'],
 ['Pedra do Sol','Colar solar'],
 ['Jade bruto','Colar da natureza'],
 ['Cristal arcano','Colar arcano']
];
function mineral815(x){
 if(x?.category!=='Acessórios'||!['Anel','Colar'].includes(x.accessory))return null;
 const art=accessoryArtKey(x);
 return minerals815.find(a=>a.slice(1).includes(art))||minerals815.find(a=>a.slice(1).some(n=>modelNameKey(n)===modelNameKey(x.name||'')))||minerals815.find(a=>a.slice(1).includes(accessoryDefault[x.accessory]));
}
function steps815(x){
 return Array.isArray(x?.lap815)?x.lap815.filter(v=>Number.isSafeInteger(v)&&v>0&&v<=9999).slice(0,3):[];
}
function first815(x){return x?.bonuses?.find(b=>b.value>0)}
function bonuses815(x){
 const bonus=x.bonuses||[];
 if(!x.lap815||!mineral815(x))return bonus;
 const seen=new Set(), levels=steps815(x).length;
 return bonus.map(b=>{if(b.value<=0||seen.has(b.kind))return b;seen.add(b.kind);return {...b,value:b.value+levels*jewelStep23(b.kind)}});
}
function jewelStep23(kind){return ['PV máximos','PM máximos'].includes(kind)?2:1;
}
function markArt31(key,preview=false){
 const path=new URL(localArt('assets/images/ui31_'+key+'.webp'),document.baseURI).href
 return `<i aria-hidden="true" class="${preview?'gemPreview31':'stamp31'}" style="--badge31:url('${path}')"></i>`
}

function gemRule815(r){
 return r?.service==='jewel'&&minerals815.some(a=>a[0]===r.kind)&&Number.isSafeInteger(r.value)&&r.value>0&&r.value<=9999;
}
function lap815(x,r,win){
 const levels=steps815(x);
 if(!gemRule815(r)||mineral815(x)?.[0]!==r.kind||!first815(x)||levels.length>=3)throw Error('Lapidação indisponível.');
 if(win)levels.push(1);else levels.pop();
 if(levels.length)x.lap815=levels;else delete x.lap815;
}

const forgeServices = {
    'Massamune': ['smith','Forja','Forjar'],
    'Filippa Uffberth': ['armor','Encantamento','Encantar'],
    'Hyn Paracelso': ['magic','Inscrição mágica','Inscrever'],
    'Elson Vespúcio':['jewel','Lapidação','Lapidar']
};
function forgeIcon(type) {
    return `<img class="forge-art" alt="" draggable="false" src="assets/images/forge_${type}.webp">`;
}
function forgeButton(n){
    const service = fixedMerchant(n) && forgeServices[n.name];
    if (!service) return '';
    const [type,title] = service;
    return `<button type="button" class="fg-open" data-mk="forge" data-id="${esc(n.id)}" title="${title}" aria-label="${title}">${forgeIcon(type)}</button>`;
}
function edges25(x){
 if(Array.isArray(x?.edges25))return x.edges25.filter(m=>m&&Number.isSafeInteger(m.value)&&m.value>0).slice(0,3);
 if(!Number.isSafeInteger(x?.forgeLevel)||x.forgeLevel<=0)return [];
 return [{name:'Aprimoramento anterior',value:x.forgeLevel,image:artCatalog['Minério']}];
}
function forgeLevel(x){return edges25(x).reduce((sum,m)=>sum+m.value,0)}
function writeEdges25(x,list){
 x.edges25=list;
 x.forgeLevel=forgeLevel(x);
}
function edgePic25(m){return localArt(safeArt(m.image)||forgePath84(tier86(m.rarity)))}
function edgeBar25(x){
 const all=edges25(x);
 return '<div class="edgeBar25"><span>Aprimoramentos <b>'+all.length+'/3</b></span>'+all.map((m,i)=>
 '<button class="remove86" data-edge25="'+i+'" title="'+esc(m.name)+' · Remover aprimoramento" aria-label="Remover '+esc(m.name)+' +'+m.value+'"><img alt="" src="'+esc(edgePic25(m))+'"><b>+'+m.value+'</b><span>×</span></button>').join('')+'</div>';
}

function itemName813(x){
    const n=x?.category==='Armas'?forgeLevel(x):0;
    return (x?.name||'')+(n?' +'+n:'');
}
function inscription813(text,magic){
    const safe=esc(text);
    if(!magic)return safe;
    const part=esc('Magia: '+magic);
    return safe.replace(part,()=>'<span class="inscription813">'+part+'</span>');
}
function forgeInfo(x) {
    if (!x) return '';
    return [
        x.forgeRune && x.forgeRune.kind+' +'+x.forgeRune.value,
        x.forgeSpell && 'Magia: '+x.forgeSpell.name].filter(Boolean).join(' · ');
}
function forgeSpellList(w,p) {
    return w?.forgeSpell ? [...spells(p),w.forgeSpell] : spells(p);
}
const forgeTypes84={smith:'Metais e cristais',armor:'Runas',magic:'Pergaminhos',jewel:'Minerais'};
const forgeImages84=['Lingotes de aço','Basalto em brasa','Cristal de âmbar','Escudo','Coração','Gota','Raio','Sol','Lua','Punho','Pena','Árvore','Livro','Olho','Coroa','Fogo','Gelo','Vento','Veneno','Rocha','Estrela'];
forgeImages84.push(...minerals815.map(a=>a[0]));
function forgePath84(i){return 'assets/images/material_'+i+'.webp'}
function forgeStandard84(){
 const rows=[
 ['Lingote de aço rubro','Comum',null],
 ['Basalto em brasa','Raro',70],
 ['Cristal de âmbar solar','Épico',100],
 ['Runa do Bastião','Incomum',65,'CA',1],
 ['Runa do Coração Silvestre','Raro',55,'PV máximos',4],
 ['Runa da Nascente','Raro',55,'PM máximos',4],
 ['Pergaminho do Trovão','Incomum',60,'Faísca Elétrica'],
 ['Pergaminho da Aurora','Raro',60,'Luz Sagrada'],
 ['Pergaminho do Eclipse','Raro',60,'Dardo Sombrio']
 ];
 return rows.map(([name,rarity,chance,kind,value],i)=>{
   const service=Object.keys(forgeTypes84)[Math.floor(i/3)],rule={service,chance};
   if(service==='armor')Object.assign(rule,{kind,value});
   if(service==='magic')rule.spell=SPELL_LIBRARY.find(s=>s.name===kind);
   return {...forgeMaterial('oficina84-'+i,name,rule,rarity),image:forgePath84(i)};
 });
}
function forgeModels(){
 const libs=state.contentLibraries??={};
 if(!libs.forgeCatalog85){
   const old=Array.isArray(libs.forge)?libs.forge:[];
   const defaults=libs.forgeCatalog84?forgeStandard84():forgeLegacy84();
   const unchanged=new Map(defaults.map(x=>[x.id,libSignature('forge',x)]));
   libs.forge=old.filter(x=>!unchanged.has(x.id)||unchanged.get(x.id)!==libSignature('forge',x));
   libs.forgeCatalog85=true;
 }
 return libs.forge??=[];
}
function forgeEditor84(model){
 const start=service=>openForge({name:Object.keys(forgeServices).find(n=>forgeServices[n][0]===service)}, {model});
 if(model)return start(model.forgeRule.service);
 const d=restDialogMake('forgeChoice84');
 d.innerHTML=`<h2>Novo material</h2><div>${Object.entries(forgeServices).map(([name,[type]])=>`<button type="button" data-service="${type}">${forgeIcon(type)}<strong>${forgeTypes84[type]}</strong><small>${esc(name)}</small></button>`).join('')}</div><button type="button">Cancelar</button>`;
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;d.close();if(b.dataset.service)start(b.dataset.service)};
 d.showModal();
}
function forgeRows84(host,rows,query){
 host.className='forge-shelves';
 host.innerHTML=Object.entries(forgeTypes84).map(([type,title])=>{
   const entries=rows.filter(({x})=>x.forgeRule.service===type&&[title,x.name,x.description,x.rarity].join(' ').toLocaleLowerCase('pt-BR').includes(query));
   if(!entries.length)return '';
   if(type==='armor')entries.sort((a,b)=>tier86(a.x.rarity)-tier86(b.x.rarity));
   return `<section data-service="${type}"><h3>${title}</h3><div class="lib-content-grid">${entries.map(({x,index,origin})=>`<article data-grade="${esc(x.rarity)}" style="--tier86:${RAR_COLORS[RARITIES.indexOf(x.rarity)]}">${libTile('forge',x,origin,index)}${libSource?'':`<button data-lib-give="${esc(x.id)}">Entregar</button>`}</article>`).join('')}</div></section>`;
 }).join('')||'<p class="empty-note">Nenhum material encontrado.</p>';
}

function forgeLegacy84(){

    const make = (id,name,service,chance,extra={},rarity='Incomum') =>
        forgeMaterial('forge-'+id,name,{service,chance,...extra},rarity);
    return [
        make('iron','Ferro de forja','smith',null,{},'Comum'),
        make('star','Minério estelar','smith',70,{},'Raro'),
        make('sun','Núcleo solar','smith',100,{},'Épico'),
        make('ward','Runa da Guarda','armor',65,{kind:'CA',value:1}),
        make('life','Runa da Vitalidade','armor',55,{kind:'PV máximos',value:4},'Raro'),
        ...SPELL_LIBRARY.filter(s=>['Chama Fugaz','Lança de Gelo','Toque Restaurador'].includes(s.name))
            .map(s=>make(s.id,'Pergaminho de '+s.name,'magic',60,{spell:s}))
    ];
}
function forgeMaterial(id,name,rule,rarity) {
    const art = rule.service==='magic'?'Pergaminho':rule.service==='armor'?'Anel de safira':'Minério';
    const effect = rule.service==='jewel'?effect86(rule):rule.service==='smith'?'+1 de dano':rule.service==='armor'?rule.kind+' +'+rule.value:rule.spell.name;
    const legacy=Object.hasOwn(rule,'chance');
    if(!legacy&&rule.service==='smith')rule.value??=bonus86('smith',rarity);
    const description = legacy?effect+' · '+(rule.chance===null?'Chance progressiva':rule.chance+'%'):effect86(rule);
    return {...newDraft('Utilidades'),id,name,rarity,description,art,image:artCatalog[art]||'',stackable:true,forgeRule:cloneItem(rule)};
}
function forgeRule(x) {
    if (x?.category !== 'Utilidades' || x.treasureSack) return null;
    if (x.forgeRule) return x.forgeRule;
    return null;
}
const tiers86=['Raro','Épico','Lendário'];
const runeKinds86=[...names,'CA','PV máximos','PM máximos'];
const artIds86={smith:[0,1,2],armor:[9,10,11,12,13,14,3,4,5],magic:[6,7,8,15,16,17,18,19,20],jewel:minerals815.map((_,i)=>i+21)};
function tier86(rarity){return Math.max(0,tiers86.indexOf(rarity))}
function bonus86(service,rarity,kind){
 if(service==='jewel')return 1;
 if(service==='armor'&&kind==='CA')return tier86(rarity)+1;
 return (service==='smith'?[1,2,4]:['PV máximos','PM máximos'].includes(kind)?[5,10,15]:[2,4,6])[tier86(rarity)];
}
function effect86(r){
 if(r.service==='jewel')return r.kind+' · +2 PV/PM ou +1 nos outros bônus por nível';
 return r.service==='smith'?'+'+r.value+' de dano':r.service==='armor'?r.kind+' +'+r.value:r.spell.name;
}
function normalize86(x){
 const r=x?.forgeRule;
 if(x?.category!=='Utilidades'||!r||!['smith','armor','magic','jewel'].includes(r.service))return x;
 if(!tiers86.includes(x.rarity))x.rarity='Raro';
 delete r.chance;
 if(r.service==='smith')r.value??=bonus86('smith',x.rarity);
 if(r.service!=='magic'||r.spell?.name)x.description=effect86(r);
 return x;
}
// Reconhecer somente cópias intactas do modelo antigo, mesmo com outro ID.
function updateDomination36(spell) {
    if (spell?.name !== 'Dominação Mental' || spell.base?.cost !== 15) return;
    const model = SPELL_LIBRARY.find(s=>s.name==='Dominação Mental');
    const old = {...model, base:{...model.base, cost:15}};
    if (libSignature('spells',spell) === libSignature('spells',old))
        spell.base.cost = model.base.cost;
}
function migrateForge86(){
 forgeModels();
 const previous=scrollPowers89(true),updated=scrollPowers89();
 const presets=new Map(previous.map(({spell},i)=>[spell.name,{signature:libSignature('spells',spell),base:updated[i].spell.base}]));
 function balance(spell){
   const ref=presets.get(spell?.name);
   if(!ref||libSignature('spells',spell)!==ref.signature)return;
   spell.base.effects[0].dice=cloneItem(ref.base.effects[0].dice);
   spell.base.cost=ref.base.cost;
 }
 const seen=new WeakSet();
 function visit(v){
   if(!v||typeof v!=='object'||seen.has(v))return;
   seen.add(v);
   if (!state.manaBalance36) updateDomination36(v);
   tidy87(v);
   if(v.forgeRule){normalize86(v);if(v.forgeRule.spell)balance(v.forgeRule.spell)}
   if(v.forgeSpell)balance(v.forgeSpell);
   if(v.category==='Armas'&&v.forgeBase86?.enabled===false){
      v.spellEnabled=false;
      v.spellCapacity=v.forgeBase86.capacity??1;
      delete v.forgeBase86;
   }
   if(v.forgeSpell&&canConjureWith(v))fixedSlots814(v);
   for(const child of Object.values(v))if(child&&typeof child==='object')visit(child);
 }
 visit(state);
 state.manaBalance36 = true;
}
const elements89=[
 ['Fogo','Fogo',15,'Presa de Brasas','Fúria Vulcânica','Inferno Primordial'],
 ['Gelo','Gelo',16,'Espinho Glacial','Prisão Invernal','Inverno Eterno'],
 ['Raio','Eletricidade',6,'Descarga Arcana','Ira do Trovão','Julgamento Celestial'],
 ['Trevas','Sombras',8,'Toque Sombrio','Ruptura Abissal','Devastação do Vazio'],
 ['Luz','Luz divina',7,'Clarão Sagrado','Lança Divina','Cólera dos Serafins'],
 ['Veneno','Veneno',18,'Presa Venenosa','Névoa Pestilenta','Peste Ancestral']
];
function scrollPowers89(old=false){
 return tiers86.flatMap((rarity,i)=>elements89.map(([element,art,picture,...names],j)=>{
   const spell=cloneItem(SPELL_LIBRARY.find(x=>x.art===art));
   Object.assign(spell,{id:'scroll89-'+j+'-'+i,element,name:names[i],description:''});
   spell.base.effects[0].dice=old?{...spellBlank89(),6:[3,5,8][i]}:{...spellBlank89(),[i===1?8:6]:i===2?2:1};
   if(!old)spell.base.cost=i+2;
   return {spell,rarity,picture};
 }));
}
function spellBlank89(){return Object.fromEntries([...DICE_KINDS,'fixed'].map(k=>[k,0]))}
function powerSummary89(s){
 const e=s.base.effects.find(e=>e.kind==='Dano independente');
 return [s.element,e&&diceText(e.dice),s.base.costType!=='Nenhum'&&s.base.cost+' '+s.base.costType,s.base.cooldown?'Recarga '+clockText(s.base.cooldown,s.base.cooldownUnit):''].filter(Boolean).join(' · ');
}
function forgeStandard86(){
 const out=[];
 function add(name,rarity,rule,art){
   const obj=forgeMaterial('oficina86-'+out.length,name,rule,rarity);
   obj.image=forgePath84(art);out.push(obj);
 }
 ['Lingote de aço rubro','Basalto em brasa','Cristal de âmbar solar'].forEach((n,i)=>add(n,tiers86[i],{service:'smith'},i));
 runeKinds86.forEach((kind,j)=>tiers86.forEach((rarity,i)=>{
    const label=[...names,'Proteção','Vitalidade','Mana'][j];
    add('Runa de '+label+' '+['I','II','III'][i],rarity,{service:'armor',kind,value:bonus86('armor',rarity,kind)},artIds86.armor[j]);
 }));
 for(const {spell,rarity,picture} of scrollPowers89()){
   add('Pergaminho · '+spell.name,rarity,{service:'magic',spell},picture);
   out.at(-1).id=spell.id+'-material';
 }
 minerals815.forEach(([kind],i)=>{
    add(kind,'Raro',{service:'jewel',kind,value:1},21+i);
    out.at(-1).id='mineral815-'+i;
 });
 return out;
}
function runeTarget22(x){return ['Armaduras','Escudos'].includes(x?.category)||(x?.category==='Acessórios'&&['Botas','Capa','Elmo ou chapéu'].includes(x.accessory))}
function forgeTint22(x){
 if(steps815(x).length)return 'jewel'
 if(x?.forgeRune)return 'armor'
 if(x?.forgeSpell)return forgeLevel(x)?'dual':'magic'
 return forgeLevel(x)?'smith':''
}
function aura86(x){
 const n=forgeLevel(x);
 return Math.max(steps815(x).length,n>=4?3:n>=2?2:n?1:0,x?.forgeRune?tier86(x.forgeRune.rarity)+1:0,x?.forgeSpell?tier86(x.forgeSpellRarity)+1:0);
}
function runeMark86(x){
 const r=x?.forgeRune;if(!r)return '';
 const path=safeArt(r.image)||forgePath84(artIds86.armor[runeKinds86.indexOf(r.kind)]??3);
 const p=c(),on=p&&equipment(p).includes(x),best=on&&bestRune212(activeEquipment(p),r.kind,p);
 const value=on&&best.best===x?best.value:r.value;
 const suffix=on&&best.best!==x?' · Inativa':'';
 return '<span class="rune86">'+badge25(0,'Runa · '+r.kind,'+'+value+suffix,localArt(path))+'</span>';
}
function remove86(x,type,index){
 if(type==='smith'){
   const entries=edges25(x);
   if(!Number.isInteger(index)||!entries[index])throw Error('Selecione a afiação.');
   entries.splice(index,1);writeEdges25(x,entries);return
 }
 if(type==='armor'){delete x.forgeRune;return}
 if(type!=='magic'||!x.forgeSpell)return;
 x.preparedSpells=spellSlots(x).map(id=>id===x.forgeSpell.id?null:id);
 if(x.forgeBase86&&!x.preparedSpells.some(Boolean)){
    x.spellEnabled=x.forgeBase86.enabled;
    x.spellCapacity=x.forgeBase86.capacity;
 }
 delete x.forgeBase86;delete x.forgeSpell;delete x.forgeSpellRarity;
}
function forgeApply(x,r,p,win,mat){
 if(r.service==='jewel')return lap815(x,r,win);
 if(r.service==='smith'){
    const entries=edges25(x);
    if(entries.length>=3)throw Error('Limite de três aprimoramentos.');
    const value=r.value??bonus86('smith',mat?.rarity);
    if(!Number.isSafeInteger(value)||value<1)throw Error('Bônus inválido.');
    if(win)entries.push({value,name:mat.name,rarity:mat.rarity,image:safeArt(mat.image)||forgePath84(tier86(mat.rarity))});
    writeEdges25(x,win?entries:[]);
 }else if(win&&r.service==='armor'){
    if(!runeTarget22(x))throw Error('Escolha uma armadura, um escudo, botas, uma capa ou um elmo.');
    if(x.forgeRune)throw Error('Remova a runa atual primeiro.');
    x.forgeRune={kind:r.kind,value:r.value,image:safeArt(mat?.image),rarity:mat?.rarity||'Raro'};
 }else if(win&&r.service==='magic'){
    const i=forgeSlot(x,p);
    if(i<0)throw Error(forgeBlock811(x,p));

    x.forgeSpell={...libTemplate('spells',r.spell),id:itemId()};
    x.forgeSpellRarity=mat?.rarity||'Raro';
    spellSlots(x)[i]=x.forgeSpell.id;
 }
}
function forgeBlock811(x,p){
    if(x?.forgeSpell)return 'Remova a inscrição atual antes de usar outro pergaminho.';
    if(!canConjureWith(x))return 'Esta arma não permite conjuração.';
    return forgeSlot(x,p)<0?'Libere um espaço na aba Magias.':'';
}
function forgeSlot(x,p) {
    if(x?.forgeSpell||!canConjureWith(x))return -1;
    const ids=x.preparedSpells||[],capacity=spellLimit(x,p);
    for(let i=0;i<capacity;i++) if(!ids[i])return i;
    return -1;
}
const forgeDialog=document.createElement('dialog');
forgeDialog.id='forgeDialog';
document.body.append(forgeDialog);
function openForge(merchant,editor=null) {
    if(!editor&&arenaState()) return toast('Encerre a batalha para usar a oficina.');
    const [type,title,action]=forgeServices[merchant.name];
    const player=c(),jewel=type==='jewel', armor=type==='armor', magic=type==='magic', smith=type==='smith';
    const label=magic?'Arma ou material':jewel?'Joia':armor?'Equipamento':'Arma', material=jewel?'Mineral':magic?'Pergaminho':armor?'Runa':'Material';
    let target=null, reagent=null, busy=false, result=null;
    const dlg=forgeDialog;
    function bind(selector,fn){dlg.querySelectorAll(selector).forEach(el=>el.onclick=()=>{if(!busy) fn(el)});}
    dlg.dataset.service=type;
    dlg.setAttribute('aria-labelledby','fg-heading');
    function frame(content) {
        dlg.innerHTML=`<div class="fg-top">
            <img class="fg-scene" src="${seasonalArt241(bregMerchantArt[merchant.name])}" alt="">
            <div class="fg-heading"><small>${esc(merchant.name)}</small><h2 id="fg-heading">${title}</h2></div>
            <button class="fg-close" aria-label="Fechar">×</button></div>
            <div class="fg-body">${content}<div class="fg-error" role="alert"></div></div>`;
        if((armor||smith)&&!editor&&dlg.querySelector('.fg-stage')){
           dlg.querySelector('.fg-body').insertAdjacentHTML('beforeend','<button class="tariff25" type="button">Preços de aplicação</button>');
           bind('.tariff25',prices25);
        }
        bind('.fg-close',()=>dlg.close());
        dlg.scrollTop=0;
    }
    function error(msg){dlg.querySelector('.fg-error').textContent=msg;}
    function items(which) {
        const candidates=[];
        function add(list,where) {
            list.forEach((x,i)=>{
                if(!x || (where==='Mochila' && i>=Rules.capacity(player))) return;
                const prep=which==='mat'&&where==='Mochila'&&shopPrep25(type,x.alchemy25)&&x.quantity>0;
                if(prep&&target&&!prepMatches25(target.x,x.alchemy25))return;
                if(smith&&which==='mat'&&!prep&&edges25(target?.x).length>=3)return;
                if(which==='gear'&&reagent?.x.alchemy25&&!prepMatches25(x,reagent.x.alchemy25))return;
                if(!prep&&!(magic&&which==='gear'&&where==='Mochila'&&alRaw(x)>=0)&&(which==='mat' ? forgeRule(x)?.service!==type || !(x.quantity>0)
                    : jewel?(!mineral815(x)||!first815(x)):(armor?!runeTarget22(x):x.category!=='Armas') || (smith && x.basicAttack===false&&!canConjureWith(x)) || (magic&&!canConjureWith(x)&&!x.forgeSpell))) return;
                candidates.push({x,i,where,get list(){
                    return where==='Mochila'?player.bagSlots:where==='Equipado'?player.equipmentSlots:player.preparedWeapons;
                }});
            });
        }
        if(state.characters.includes(player)) {
            add(bag(player),'Mochila');
            if(which==='gear'){add(equipment(player),'Equipado');add(reserves(player),'Preparada');}
        }
        return candidates;
    }
    function tile(entry,which) {
        const x=entry?.x,gear=which==='gear';
        const caption=gear?label:x?.alchemy25?'Preparo':smith?'Metal ou preparo':armor?'Runa ou preparo':material;
        const detail=x?.alchemy25?'×'+x.quantity:x&&jewel?('Nível '+steps815(x).length+' / 3'):x?(gear?(forgeInfo(x)||entry.where):x.quantity+' na mochila'):'';
        return `<button class="fg-slot" data-slot="${which}" aria-label="${caption} · ${esc(x?.name||'Escolher')}">
            <small>${caption}</small>
            <span class="fg-frame ${x?'filled':''}" style="--rar:${RAR_COLORS[RARITIES.indexOf(x?.rarity)]||'var(--trim)'}">
                ${x?imageMarkup(x):'<i>+</i>'}
            </span>
            <strong>${x?esc(itemName813(x)):'Escolher'}</strong>
            ${detail?`<small class="fg-detail">${inscription813(detail,x.forgeSpell?.name)}</small>`:''}
        </button>`;
    }
    function summary(x) {
        const r=forgeRule(x);
        if(!r) return '';
        return effect86(r);
    }
    function thumb(x){
        return `<span class="fg-thumb" style="--rar:${RAR_COLORS[RARITIES.indexOf(x.rarity)]||'var(--trim)'}">${imageMarkup(x)}</span>`;
    }
    function choose(which) {
        const list=items(which);
        const mat=which==='mat';
        if(mat&&armor)list.sort((a,b)=>tier86(a.x.rarity)-tier86(b.x.rarity));
        const empty=mat?'Nenhum material compatível na mochila.':jewel?'Nenhum anel ou colar com bônus disponível.':magic?'Nenhuma arma mágica ou material disponível.':'Coloque '+(armor?'uma armadura, um escudo, botas, uma capa ou um elmo':'uma arma compatível')+' na mochila ou equipe na ficha.';
        frame(`<div class="fg-toolbar"><h3>Escolher ${(mat?(smith?'metal ou preparo':armor?'runa ou preparo':material):label).toLowerCase()}</h3><button class="fg-back">Voltar</button></div>
            <div class="fg-list">${list.map(({x,where},i)=>{
                const stats=(jewel||(armor&&x.category==='Acessórios'))?bonuses815(x).filter(b=>b.value>0).map(b=>b.kind+' +'+b.value).join(' · '):armor?'CA '+sign(x.ca||0):x.basicAttack===false?'Conjuração':diceText(x.damage)+' de dano';
                const line=x.alchemy25?alText[x.alchemy25]:alRaw(x)>=0?'Alquimia · ×'+x.quantity:mat?x.rarity+' · '+summary(x):[magic?forgeBlock811(x,player)||'Permite inscrição':stats,forgeInfo(x)].filter(Boolean).join(' · ');
                return `<button data-pick="${i}">${thumb(x)}<div><strong>${esc(itemName813(x))}</strong><small>${inscription813(line,x.forgeSpell?.name)}</small></div><small>${mat?'×'+x.quantity:where}</small></button>`;
            }).join('')||`<p>${empty}</p>`}</div>`);

        bind('[data-pick]',el=>{result=null;if(which==='mat') reagent=list[+el.dataset.pick];else {target=list[+el.dataset.pick];if(jewel||magic)reagent=null}draw();});
        bind('.fg-back',draw);
    }
    function groups815(){
        if(!target)return [];
        const kind=mineral815(target.x)?.[0],groups=new Map();
        for(const row of items('mat')){
            const r=row.x.forgeRule;
            if(!gemRule815(r)||r.kind!==kind)continue;
            const key=libSignature('equipment',row.x);
            if(!groups.has(key))groups.set(key,{x:row.x,parts:[],count:0});
            const g=groups.get(key);
            g.parts.push(row);g.count+=row.x.quantity;
        }
        return [...groups.values()].sort((a,b)=>b.count-a.count);
    }
    function drawLap815(){
        const x=target?.x,stone=mineral815(x),n=steps815(x).length,need=[1,3,5,0][n];
        const groups=groups815();
        reagent=groups.find(g=>g.x===reagent?.x)||groups[0]||null;
        const qty=reagent?.count||0,mat=reagent?.x|| (stone&&forgeStandard86().find(z=>z.forgeRule.kind===stone[0]));
        const enough=!!(mat&&qty>=need&&n<3);
        const boosts=x?bonuses815(x).filter(b=>b.value>0):[];
        const count=n===3?'Máximo':qty+' / '+need+(groups.length>1?' ▾':'');
        const text=!x?'Escolha um anel ou colar':boosts.map(b=>b.kind+' +'+b.value+(n<3?' → +'+(b.value+jewelStep23(b.kind)):'')).join(' · ');
        frame(`<div class="fg-stage">${tile(target,'gear')}
        <div class="fg-center"><div class="fg-seal">${forgeIcon(type)}</div></div>
        <button type="button" class="fg-slot" data-gem815 ${groups.length<2?'disabled':''}><small>Mineral</small>
        <span class="fg-frame ${mat?'filled':''}">${mat?imageMarkup(mat):'<i>◇</i>'}</span>
        <strong>${esc(mat?.name||'—')}</strong><small class="stock815 ${x&&need>qty?'low':''}">${x?count:''}</small></button></div>
        <div class="fg-preview"><div><small>${!x?'Lapidação':n===3?'Lapidação máxima':'Próximo nível · '+markArt31('jewel',true).repeat(n+1)}</small><strong>${esc(text)}</strong></div>
        <label class="odds86">Chance do mestre (%)<input type="number" min="0" max="100" step="any" required placeholder="0 a 100" ${enough?'':'disabled'}></label>
        <div class="fg-track"><i style="width:0%"></i></div>
        ${x&&need?`<small>Consome ${need} ${need===1?'mineral':'minerais'} por tentativa.${n?' Falha reduz um nível.':''}</small>`:''}</div>
        <button class="fg-act" disabled>${forgeIcon(type)} Lapidar</button>`);
        bind('[data-slot]',()=>choose('gear'));
        bind('[data-gem815]',()=>{
          frame(`<div class="fg-toolbar"><h3>Minerais</h3><button class="fg-back">Voltar</button></div><div class="fg-list">${groups.map((g,i)=>`<button data-pick="${i}">${thumb(g.x)}<div><strong>${esc(g.x.name)}</strong><small>+2 PV/PM · +1 demais bônus</small></div><small>×${g.count}</small></button>`).join('')}</div>`);
          bind('[data-pick]',el=>{reagent=groups[+el.dataset.pick];result=null;draw()});
          bind('.fg-back',draw);
        });
        const input=dlg.querySelector('.odds86 input');
        input.oninput=()=>{
           const valid=enough&&input.checkValidity();
           dlg.querySelector('.fg-act').disabled=!valid;
           dlg.querySelector('.fg-track i').style.width=(valid?input.valueAsNumber:0)+'%';
        };
        bind('.fg-act',async()=>{
          if(busy||!enough||!input.checkValidity()||!Number.isFinite(input.valueAsNumber)||input.valueAsNumber<0||input.valueAsNumber>100)return;
          const live=groups815().find(g=>g.x===mat);
          if(c()!==player||arenaState()||target.list[target.i]!==x||steps815(x).length!==n||!live||live.count<need||!first815(x))return error('Selecione a joia novamente.');
          const next=cloneItem(x),win=Math.random()*100<input.valueAsNumber,hp=player.hp,mp=player.mp;
          forgeApply(next,mat.forgeRule,player,win,mat);
          let left=need;
          const parts=[];
          for(const row of live.parts){
            const take=Math.min(row.x.quantity,left);
            parts.push({row,after:take===row.x.quantity?null:{...row.x,quantity:row.x.quantity-take}});
            left-=take;if(!left)break;
          }
          if(left)return error('Minerais insuficientes.');
          dlg.classList.add('fg-working');const chime=window.smithSound();
          const ok=await commit(()=>{
            target.list[target.i]=next;
            for(const {row,after} of parts)row.list[row.i]=after;
            player.hp=Math.min(hp,Rules.maxHP(player));player.mp=Math.min(mp,Rules.maxMP(player));
          },()=>{
            target.list[target.i]=x;
            for(const {row} of parts)row.list[row.i]=row.x;
            player.hp=hp;player.mp=mp;
          });
          if(ok){
             busy=true;target.x=next;reagent=groups815().find(g=>libSignature('equipment',g.x)===libSignature('equipment',mat));
             await chime.finish(win);
             busy=false;result=win;draw();render();
          }
          if(!ok)chime.stop();dlg.classList.remove('fg-working');
        });
        playResult815();
    }
        function prices25(){
      const keys=alName.map((_,k)=>k).filter(k=>shopPrep25(type,k));
      frame('<div class="fg-toolbar"><h3>Aplicação · preços em prata</h3><button class="fg-back">Voltar</button></div><form class="fees25">'+keys.map(k=>'<label>'+esc(alName[k])+'<input required type="number" min="0" step="1" max="99999999" name="k'+k+'" value="'+prepPrice25(merchant,k)+'"></label>').join('')+'<button class="fg-act">Salvar preços</button></form>');
      bind('.fg-back',draw);
      dlg.querySelector('form').onsubmit=e=>{
        e.preventDefault();const nk=marketKey(merchant),fees=Object.fromEntries(keys.map(k=>[k,e.target.elements['k'+k].valueAsNumber]));
        if(commitMarket(s=>{marketFind(nk,s).prepFees25=fees})){dlg.close();openForge(marketFind(nk))}
      };
    }
    function drawPrep25(k){
      const g=target?.x,fee=prepPrice25(merchant,k),cost=BigInt(fee)*100n;
      const reason=!g?'Escolha '+({3:'uma arma',4:'uma armadura',5:'um escudo'})[alSlot(k)]:prepError25(g,k);
      frame('<div class="fg-stage">'+tile(target,'gear')+'<div class="fg-center"><div class="fg-seal">'+forgeIcon(type)+'</div></div>'+tile(reagent,'mat')+'</div><div class="fg-preview"><div><small>'+esc(alName[k])+'</small><strong>'+alText[k]+'</strong></div><div><small>Saldo</small><strong>'+prepMoney25(coinsOf(player))+'</strong></div></div><button class="fg-act" '+(reason?'disabled':'')+'>'+(reason||'Pagar · '+prepMoney25(coinSplit(cost)))+'</button>');
      bind('[data-slot]',el=>choose(el.dataset.slot));
      bind('.fg-act',()=>{
       if(reason||c()!==player||target.list[target.i]!==g||reagent.list[reagent.i]!==reagent.x||arenaState())return error('Selecione os itens novamente.');
       if(coinTotal(coinsOf(player))<cost)return error('Saldo insuficiente.');
       const nk=marketKey(merchant);
       if(commitMarket(s=>applyPrep25(s,marketKey(player),nk,target,reagent,fee))){
         playMarketCoins();dlg.close();openForge(marketFind(nk));toast(itemName813(g)+' · '+alText[k]);
       }
      });
    }
    function alDraw(k){
      const out=alOut(k),cost=BigInt(alCost[k])*100n;
      frame('<div class="fg-stage">'+tile(target,'gear')+'<div class="fg-center"><div class="fg-seal">'+forgeIcon(type)+'</div></div><div class="fg-slot"><small>Preparo</small><span class="fg-frame filled" style="--rar:'+RAR_COLORS[RARITIES.indexOf(out.rarity)]+'">'+imageMarkup(out)+'</span><strong>'+esc(out.name)+'</strong><small>×'+out.quantity+'</small></div></div><div class="fg-preview"><div><small>Alquimia</small><strong>'+alText[k]+'</strong></div><div><small>Saldo</small><strong>'+prepMoney25(coinsOf(player))+'</strong></div></div><button class="fg-act">Pagar · '+prepMoney25(coinSplit(cost))+'</button>');
      dlg.querySelector('#fg-heading').textContent='Alquimia';
      bind('[data-slot]',()=>choose('gear'));
      bind('.fg-act',()=>{
        if(player!==c()||target.list[target.i]!==target.x||arenaState())return error('Selecione novamente.');
        if(coinTotal(coinsOf(player))<cost)return error('Saldo insuficiente.');
        const key=marketKey(player),nk=marketKey(merchant);
        if(commitMarket(s=>alPay(marketFind(key,s),marketFind(nk,s),target.i,k,out))){
          playMarketCoins();dlg.close();openForge(marketFind(nk));toast(out.name+' ×'+out.quantity+' na mochila.');
        }else error('Verifique o espaço na mochila.');
      });
    }
    function draw(){
        if(shopPrep25(type,reagent?.x.alchemy25))return drawPrep25(reagent.x.alchemy25);
        if(magic&&alRaw(target?.x)>=0)return alDraw(alRaw(target.x));
        if(jewel)return drawLap815();
        const x=target?.x,r=forgeRule(reagent?.x);
        const level=forgeLevel(x),locked=armor&&!!x?.forgeRune;
        const current=smith?(level?'+'+level:''):armor?(locked?x.forgeRune.kind+' +'+x.forgeRune.value:''):x?.forgeSpell?.name;
        const text=smith&&r?'+'+level+' → +'+(level+(r.value??bonus86('smith',reagent.x.rarity))):r?effect86(r):'';
        const full=smith&&edges25(x).length>=3;
        const blocked=full?'Limite de 3 aprimoramentos':magic&&x?forgeBlock811(x,player):'';
        const hint=blocked||(!x?'Escolha '+(armor?'uma armadura, um escudo, botas, uma capa ou um elmo':magic?'uma arma ou um material':'uma arma'):locked?'Remova a runa atual antes de aplicar outra.':!r?'Escolha '+(armor?'uma runa':magic?'um pergaminho':'um material'):'');
        const warning=smith?'Falha remove os metais.':magic?'Uma inscrição por arma.':'Uma runa por peça.';
        const ready=!!(x&&r&&!locked&&!blocked);
        frame(`<div class="fg-stage">${tile(target,'gear')}
            <div class="fg-center"><div class="fg-seal">${forgeIcon(type)}</div></div>${tile(reagent,'mat')}</div>
            ${smith&&x?edgeBar25(x):current?`<div class="current86"><span class="${magic?'inscription813':''}">${smith?'':esc(current)}</span><button class="remove86">Remover ${smith?'reforço':armor?'runa':'inscrição'}</button></div>`:''}
            <div class="fg-preview"><div><small>Próximo efeito</small><strong>${esc(hint||text)}</strong></div>
            <label class="odds86">Chance do mestre (%)<input aria-label="Chance de sucesso em porcentagem" type="number" min="0" max="100" step="any" required placeholder="0 a 100" ${ready?'':'disabled'}></label>
            <div class="fg-track"><i style="width:0%"></i></div>
            <small>Consome 1 ${material.toLowerCase()} por tentativa. ${warning}</small></div>
            <button class="fg-act" disabled>${forgeIcon(type)} ${action}</button>`);
        bind('[data-slot]',el=>choose(el.dataset.slot));
        const field=dlg.querySelector('.odds86 input');
        field.oninput=()=>{
            const valid=ready&&field.checkValidity();
            dlg.querySelector('.fg-act').disabled=!valid;
            dlg.querySelector('.fg-track i').style.width=(valid?field.valueAsNumber:0)+'%';
        };
        bind('.fg-act',attempt);
        bind('.remove86',async el=>{
            const index=Number(el.dataset.edge25),entry=smith&&edges25(x)[index];
            busy=true;
            let yes;
            try{yes=await openSiteDialog({title:smith?'Remover aprimoramento?':'Remover melhoria?',message:(smith?entry.name+' · +'+entry.value+' de dano. '+x.name+' +'+level+' → +'+(level-entry.value):itemName813(x)+' · '+current)+'. O material não será devolvido.',confirm:true,danger:true,okText:'Remover'})}finally{busy=false}
            if(yes!==true||!dlg.open)return;
            if(c()!==player||arenaState()||target?.list[target.i]!==x)return error('Selecione o equipamento novamente.');
            const next=cloneItem(x);remove86(next,type,index);
            const hp=player.hp,mp=player.mp;
            if(await commit(()=>{
                target.list[target.i]=next;
                if(armor){player.hp=Math.min(hp,Rules.maxHP(player));player.mp=Math.min(mp,Rules.maxMP(player))}
            },()=>{target.list[target.i]=x;player.hp=hp;player.mp=mp})){
                target.x=next;result=null;draw();render();
            }
        });
        playResult815();
    }
    function playResult815(){
        if(result!==null) {
            const seal=dlg.querySelector('.fg-seal');
            seal.classList.add(result?'fg-win':'fg-loss');
            seal.innerHTML=result?'✦':'✕';
            seal.setAttribute('role','img');
            seal.setAttribute('aria-label',result?'Sucesso':'Falha');
            for(let i=0;i<16;i++){
                const spark=document.createElement('i');
                spark.style.setProperty('--angle',i*22.5+'deg');
                seal.append(spark);
            }
        }
    }
    async function commit(change,undo){
        busy=true;
        try {
            change();
            await Store.flush();
            return true;
        } catch(e) {
            undo();
            error(e.message||'Não foi possível salvar.');
            return false;
        } finally {busy=false;}
    }
    async function attempt(){
        if(busy||!target||!reagent) return;
        const x=target.x,y=reagent.x,r=forgeRule(y);
        if(smith&&edges25(x).length>=3)return error('Limite de 3 aprimoramentos.');
        if(c()!==player||arenaState()||target.list[target.i]!==x||reagent.list[reagent.i]!==y||!r||r.service!==type||!(y.quantity>=1)) return error('Selecione os itens novamente.');
        const odds=dlg.querySelector('.odds86 input'),chance=odds.valueAsNumber;
        if(odds.disabled||!odds.checkValidity()||!Number.isFinite(chance)||chance<0||chance>100)return error('Escolha uma chance entre 0 e 100%.');
        if(armor&&!runeTarget22(x))return error('Escolha uma armadura, um escudo, botas, uma capa ou um elmo.');
        if(armor&&x.forgeRune)return error('Remova a runa atual primeiro.');
        if(magic && forgeSlot(x,player)<0) return error(forgeBlock811(x,player));
        if(magic && !r.spell?.base) return error('Escolha um pergaminho válido.');
        if(armor && (!BONUS_KINDS.includes(r.kind)||!Number.isSafeInteger(r.value))) return error('Revise a runa.');
        const next=cloneItem(x),qty=y.quantity;
        const win=Math.random()*100<chance;
        forgeApply(next,r,player,win,y);
        const seal=dlg.querySelector('.fg-seal');
        seal.className='fg-seal';
        seal.innerHTML=forgeIcon(type);
        dlg.classList.add('fg-working');const chime=window.smithSound();
        const ok=await commit(()=>{
            target.list[target.i]=next;
            if(qty===1) reagent.list[reagent.i]=null;
            else y.quantity--;
        },()=>{
            target.list[target.i]=x;
            reagent.list[reagent.i]=y;
            y.quantity=qty;
        });
        if(ok){
            busy=true;
            target.x=next;
            if(qty===1||smith&&edges25(next).length===3) reagent=null;
            await chime.finish(win);
            busy=false;
            result=win;
            draw();
            render();
        }
        if(!ok)chime.stop();dlg.classList.remove('fg-working');
    }
    function edit(model){
        const r=model?.forgeRule;
        const base=jewel?21:Object.keys(forgeTypes84).indexOf(type)*3;
        let pic=safeArt(model?.image)||forgePath84(base);
        const choices=magic?[...scrollPowers89().map(x=>x.spell),...SPELL_LIBRARY,...libList('spells')].filter(s=>s.type==='Ofensiva'&&s.base?.effects?.some(e=>e.kind==='Dano independente')):[];
        if(r?.spell) choices.unshift(r.spell);
        const opts=(list,selected)=>list.map(v=>`<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
        frame(`<h3>${model?'Editar':'Criar'} · ${material}</h3><form class="fg-edit">
        <div class="fg-pictures"></div>
        <label class="fg-name">Nome<input required maxlength="100" name="label"  value="${esc(model?.name||'')}"></label>
        <label>Raridade<select name="rarity">${opts(tiers86,model?.rarity)}</select></label>
        ${jewel?`<label>Mineral<select name="kind">${opts(minerals815.map(a=>a[0]),r?.kind||minerals815[0][0])}</select></label>`:''}
        ${armor?`<label>Atributo<select name="kind">${opts([...new Set([...runeKinds86,...(r?[r.kind]:[])])],r?.kind||'CA')}</select></label>`:''}
        ${magic?'':jewel?'<input type="hidden" name="amount" value="1">':`<label class="bonus810">${armor?'Bônus da runa':'Bônus de dano'}<input type="number" name="amount" required min="1" max="9999" step="1" inputmode="numeric"></label>`}
        ${magic?`<label class="fg-name">Ataque<select name="spell">${choices.map((s,i)=>`<option value="${i}">${esc(s.name)}${i===0&&r?.spell?' · atual':''}</option>`).join('')}</select></label><output class="effect86"></output><button type="button" class="editAttack89">Editar ataque</button>`:''}
        <div class="fg-toolbar"><button type="button" class="fg-back">Cancelar</button><button>Salvar material</button></div></form>
        ${model?'<div class="fg-tools84"><button data-operation="duplicate">Duplicar</button><button data-operation="delete">Excluir</button></div>':''}`);
        const form=dlg.querySelector('form'),f=form.elements;
        if(magic){
            const sync=()=>{dlg.querySelector('.effect86').textContent=powerSummary89(choices[+f.spell.value])};
            f.spell.onchange=sync;
            sync();
            bind('.editAttack89',()=>{
                const i=+f.spell.value;
                forgeEdit89=spell=>{
                    spell.id=itemId();
                    choices.unshift(spell);
                    f.spell.add(new Option(spell.name+' · editado','0'),0);
                    Array.from(f.spell.options).forEach((o,j)=>o.value=j);
                    f.spell.value='0';sync();
                };
                openSpellForm(choices[i],choices[i].id);
            });
        }else{
            const suggested=()=>bonus86(type,f.rarity.value,f.kind?.value);
            let custom=r?.value!=null&&r.value!==suggested();
            f.amount.value=jewel?1:r?.value??suggested();
            f.amount.oninput=()=>{custom=true};
            const sync=()=>{if(jewel)f.amount.value=1;else if(!custom)f.amount.value=suggested()};
            f.rarity.onchange=sync;
            if(jewel)f.kind.onchange=()=>{pic=forgePath84(21+minerals815.findIndex(row=>row[0]===f.kind.value));pictures()};
            if(armor)f.kind.onchange=()=>{pic=forgePath84(artIds86.armor[runeKinds86.indexOf(f.kind.value)]??3);pictures();sync()};
            sync();
        }
        bind('.fg-back',()=>dlg.close());
        bind('[data-operation]',el=>{
            const attr=el.dataset.operation==='delete'?'libDelete':'libDuplicate';
            dlg.close();
            const proxy=document.createElement('button');proxy.type='button';proxy.dataset[attr]=model.id;
            proxy.hidden=true;libDialog.append(proxy);proxy.click();proxy.remove();
        });
        function pictures(){
          const group=dlg.querySelector('.fg-pictures');
          const ids=artIds86[type],all=ids.map(forgePath84);
          if(!all.includes(pic))all.push(pic);
          group.innerHTML=all.map((url,i)=>`<button type="button" data-picture="${i}" aria-pressed="${pic===url}" title="${forgeImages84[ids[i]]&&i<ids.length?forgeImages84[ids[i]]:'Arte personalizada'}"><img alt="${i<ids.length?forgeImages84[ids[i]]:'Arte personalizada'}" src="${esc(url)}"></button>`).join('')+'<label>Enviar imagem<input type="file" accept="image/*"></label>';
          bind('[data-picture]',b=>{pic=all[+b.dataset.picture];if(jewel&&minerals815[+b.dataset.picture])f.kind.value=minerals815[+b.dataset.picture][0];pictures()});
          group.querySelector('input').onchange=async e=>{
            const file=e.target.files[0];if(!file)return;
            const url=URL.createObjectURL(file);busy=true;form.inert=true;
            try{const src=await compactPortrait(url);if(form.isConnected){pic=src;pictures()}}
            catch{error('Não foi possível abrir a imagem.')}
            finally{busy=false;form.inert=false;URL.revokeObjectURL(url)}
          };
        }
        pictures();
        form.onsubmit=async e=>{
            e.preventDefault();
            if(busy) return;
            const name=f.label.value.trim(),list=forgeModels().slice();
            const all=[...list,...BAG_BASIC_MODELS,...libList('equipment')];
            if(!name||all.some(x=>x.id!==model?.id&&x.category==='Utilidades'&&bagLibModelKey(x)===bagLibModelKey({category:'Utilidades',name}))) return error('Escolha um nome disponível.');
            const rule={service:type};
            if(!magic){
                rule.value=Number(f.amount.value);
                if(!Number.isSafeInteger(rule.value)||rule.value<1||rule.value>9999)return error('Informe um bônus inteiro entre 1 e 9999.');
                if(armor||jewel)rule.kind=f.kind.value;
            }
            if(magic){rule.spell=choices[Number(f.spell.value)];if(!rule.spell)return error('Escolha uma magia de ataque.')}
            const updated=forgeMaterial(model?.id||itemId(),name,rule,f.rarity.value);
            updated.image=pic;
            try{libValidate('forge',updated)}catch(e){return error(e.message)}
            if(model) list[list.findIndex(x=>x.id===model.id)]=updated;
            else list.push(updated);
            const libs=state.contentLibraries??={},old=libs.forge;
            if(await commit(()=>{libs.forge=list;},()=>{libs.forge=old;})){
              dlg.close();libSource=false;libQuery='';libDraw();libMessage('Material salvo.');
              [...libDialog.querySelectorAll('[data-lib-edit]')].find(b=>b.dataset.libEdit===updated.id)?.scrollIntoView({block:'nearest'});
            }
        };
    }
    dlg.oncancel=e=>{if(busy)e.preventDefault();};
    if(editor)edit(editor.model);else draw();
    dlg.showModal();
}


