

// ==============================================================================
// BIBLIOTECAS DE CONTEÚDO
// ==============================================================================
const war37=(()=>{
const art=i=>'assets/images/batalhao37_'+i+'.webp';
const labels=['Infantaria','Arqueiros','Cavalaria','Guardiões','Magos','Curandeiros','Horda de Criaturas','Acampamento'];
const kinds=['Ataque','Habilidade','Magia'], ranges=['Frente ou retaguarda exposta','Ambas as linhas','Próprio batalhão','Aliado','Aliado ou próprio'];
const effects=['Dano','Cura','Bônus de CA','Redução de dano','Interceptação','Purificação','Dano e atordoamento','Dano e penalidade de CA','Personalizado'];
const basic=(name,attr,die,group,vs,other=die,extra=1)=>({
 name,kind:'Ataque',targets:1,reach:ranges[[1,3,4].includes(attr)?1:0],effect:'Dano',
 hit:true,accuracy:0,mana:0,cooldown:0,duration:0,value:0,chance:100,dc:0,resist:'Constituição',note:'',
 attribute:names[attr],troop:{base:1,die,extra,step:group,percent:100},single:{base:1,die:other,extra:1,step:vs,percent:100}
});
function upgrade(a,name,cd,percent,opts={},mana=0,single=percent){
 return {...a,name,kind:mana?'Magia':'Habilidade',cooldown:cd,mana,
 troop:{...a.troop,percent},single:{...a.single,percent:single},...opts};
}
function support(a,name,cd,eff,reach,value,duration,mana=0,note=''){
 return upgrade(a,name,cd,100,{effect:effects[eff],hit:false,reach:ranges[reach],value,duration,note},mana)
}
function models(){
 const inf=basic('Ataque coordenado',0,10,10,50),ar=basic('Disparo coordenado',1,12,10,50,10),
 cav=basic('Ataque montado',0,10,5,25),gu=basic('Golpe de escudos',0,8,10,50),
 ma=basic('Rajada Arcana',3,10,5,15,10,2),cu=basic('Luz Sagrada',4,6,5,20),
 heal=basic('Graça Divina',4,12,5,20),ho=basic('Ataque Selvagem',0,10,5,30);
 const row=(i,description,min,max,pv,pm,ca,ini,attrs,cost,upkeep,days,actions)=>({
 name:labels[i],category:labels[i],image:art(i),description,min,max,pv,pm,ca,ini,attrs,cost:cost*10,upkeep:upkeep*10,days,actions});
 return [
 row(0,'Mantém a linha de frente e avança em formação.',10,150,5,0,12,2,[14,12,10,10,10,8],5,1,2,
 [inf,support(inf,'Formação defensiva',4,2,2,4,2),upgrade(inf,'Investida coletiva',3,150)]),
 row(1,'Atinge a retaguarda e distribui disparos entre vários alvos.',10,150,3,0,10,3,[10,16,10,10,12,8],8,1,3,
 [ar,upgrade(ar,'Chuva de Flechas',3,50,{targets:3}),upgrade(ar,'Tiro Preciso',2,125,{accuracy:5})]),
 row(2,'Rompe as linhas inimigas com investidas montadas.',5,80,7,0,14,4,[16,16,14,10,10,12],20,3,7,
 [cav,upgrade(cav,'Investida de Cavalaria',3,125,{reach:ranges[1]}),upgrade(cav,'Atropelamento',4,100,{effect:effects[6],chance:50,dc:15,duration:1})]),
 row(3,'Protege os aliados com uma muralha de escudos.',10,100,9,0,17,-1,[14,8,18,10,12,10],12,2,5,
 [gu,support(gu,'Muralha de Aço',4,3,2,30,2),support(gu,'Interceptação',2,4,3,50,1,0,'Transfere parte do próximo dano direto do aliado aos Guardiões. Expira ao interceptar ou no início do próximo turno dos Guardiões. Não afeta ataques em área.')]),
 row(4,'Concentra poder arcano para atacar ou proteger as duas linhas.',5,50,3,5,9,1,[8,12,10,18,14,12],30,5,10,
 [ma,upgrade(ma,'Tempestade Arcana',4,60,{targets:4},1),support(ma,'Barreira Arcana',3,2,4,4,2,1),upgrade(ma,'Cataclismo',5,175,{},2,125)]),
 row(5,'Recupera os feridos e desfaz condições negativas.',5,40,4,4,11,0,[8,10,12,14,18,14],40,5,10,
 [cu,upgrade(heal,'Graça Divina',0,100,{hit:false,effect:effects[1],reach:ranges[4]},1),
 upgrade(heal,'Bênção Celestial',3,50,{hit:false,effect:effects[1],reach:ranges[3],targets:4},2),
 support(cu,'Purificação',2,5,3,0,0,1,'Remove condições negativas removíveis, inclusive Controlado. A Quebra de Formação depende do efetivo.')]),
 row(6,'Orcs, goblins, ogros e lobos gigantes atacam em matilha.',10,100,6,0,11,2,[18,14,16,6,8,6],10,2,5,
 [ho,upgrade(ho,'Frenesi Sanguinário',4,150,{effect:effects[7],value:3,duration:2}),upgrade(ho,'Ataque em Matilha',3,60,{targets:3})])
 ];
}
const fmt=(r,n)=>`${r.base + Math.floor(n/r.step)*r.extra}d${r.die}${r.percent===100?'':' × '+r.percent+'%'}`;
function preview(x){
 return [`${x.min}–${x.max} unidades · CA ${x.ca} · INI ${sign(x.ini)}`,
 `${x.pv} PV · ${x.pm} PM por unidade`,
 `${x.cost} ouro · ${x.days} ${x.days===1?'dia':'dias'} por lote`,...x.actions.map(a=>a.name+(a.mana?' · '+a.mana+' PM/un.':''))];
}
function validate(x){
 const fail=m=>{throw Error(m)},num=(v,min=0,max=999999)=>{if(!Number.isSafeInteger(v)||v<min||v>max)fail('Confira os valores numéricos do batalhão.')};
 const str=(v,k,required=true)=>{if(typeof v!=='string'||v.length>k||required&&!v.trim())fail('Confira os nomes e descrições do batalhão.')};
 if(x.origin38!==undefined)num(x.origin38,0,6);
 str(x.name,200);str(x.category,80);str(x.description,1000,false);
 if(!safeArt(x.image)||x.image.length>3000000)fail('Escolha uma imagem válida para o batalhão.');
 num(x.min,1,150);num(x.max,1,150);if(x.max<x.min)fail('O máximo deve ser igual ou superior ao mínimo.');
 num(x.pv,1);num(x.pm);num(x.ca);num(x.ini,-999,999);num(x.cost);num(x.upkeep);num(x.days);
 if(!Array.isArray(x.attrs)||x.attrs.length!==6)fail('Confira os seis atributos.');
 x.attrs.forEach(v=>num(v,1,999));
 if(!Array.isArray(x.actions)||!x.actions.length||x.actions[0]?.kind!=='Ataque'||x.actions.length>100)fail('Mantenha um ataque básico na primeira posição.');
 for(const a of x.actions){
   str(a.name,100);str(a.note,1000,false);
   if(!kinds.includes(a.kind)||!ranges.includes(a.reach)||!effects.includes(a.effect)||!names.includes(a.attribute)||!names.includes(a.resist)||typeof a.hit!=='boolean')fail('Confira o tipo, o alvo e o efeito de cada ação.');
   num(a.targets,1,150);num(a.accuracy,-999,999);num(a.mana);num(a.cooldown);num(a.duration);num(a.value,0,[effects[3],effects[4]].includes(a.effect)?100:999999);num(a.chance,0,100);num(a.dc);
   for(const r of [a.troop,a.single]){
     if(!r)fail('Falta a fórmula da ação.');
     num(r.base,1,999);num(r.die,2,999);num(r.extra,0,999);num(r.step,1,150);num(r.percent,0,9999);
   }
 }
 return cloneItem(x);
}

const dlg=restDialogMake('war37Editor');
dlg.setAttribute('aria-labelledby','w37Title');
function open(original){
 libHidePreview();
 const draft=original?cloneItem(original):{name:'',category:'',image:art(7),description:'',min:10,max:150,pv:5,pm:0,ca:10,ini:0,attrs:Array(6).fill(10),cost:0,upkeep:0,days:0,actions:[basic('Ataque básico',0,6,10,50)]};
 let primary=draft.actions[0],customCat=false;
 let tab=0,idx=0,count=draft.max,dirty=false,pending=false;
 const q=s=>dlg.querySelector(s), val=path=>path.split('.').reduce((x,k)=>x[k],draft);
 const button=(id,t,cls='')=>`<button type="button" data-w37="${id}" class="${cls}">${t}</button>`;
 const field=(p,l,control)=>`<label>${l}${control}</label>`;
 const num=(p,l,min=0,max=999999)=>field(p,l,`<input required data-bind="${p}" type="number" min="${min}" max="${max}" value="${esc(val(p))}">`);
 const input=(p,l,max=100,opts='')=>field(p,l,`<input required data-bind="${p}" maxlength="${max}" value="${esc(val(p))}" ${opts}>`);
 const note=(p,l)=>field(p,l,`<textarea rows="2" maxlength="1000" data-bind="${p}">${esc(val(p))}</textarea>`);
 const sel=(p,l,arr)=>field(p,l,`<select data-bind="${p}">${arr.map(v=>`<option ${val(p)===v?'selected':''}>${v}</option>`).join('')}</select>`);
 const grid=(n,...f)=>`<div class="w37grid cols${n}">${f.join('')}</div>`;
 function sheet(){
 const cats=[...new Set([...labels.slice(0,7),...libList('battalions').map(x=>x.category),...(!customCat&&draft.category?[draft.category]:[])])];
 const choose=`<label>Categoria<select id="category38" data-bind="category" required><option value="__placeholder38" disabled ${!customCat&&!draft.category?'selected':''}>Escolher categoria</option>${cats.map(c=>`<option value="${esc(c)}" ${!customCat&&c===draft.category?'selected':''}>${esc(c)}</option>`).join('')}<option value="" ${customCat?'selected':''}>+ Nova categoria</option></select></label>`;
 return grid(2,input('name','Nome',200),choose)+(customCat?input('category','Nome da nova categoria',80,'id="custom38"'):'')+
 note('description','Descrição')+
 '<h3>Formação</h3>'+grid(4,num('min','Mínimo',1,150),num('max','Máximo',1,150),num('pv','PV / unidade',1),num('pm','PM / unidade'))+
 grid(2,num('ca','Classe de armadura'),num('ini','Iniciativa',-999,999))+
 grid(6,...names.map((n,i)=>num('attrs.'+i,n.slice(0,3).toUpperCase(),1,999)))+
 '<h3>Recrutamento</h3>'+grid(3,num('cost','Ouro / unidade'),num('upkeep','Ouro / un. por mês'),num('days','Dias por lote'));
 }
 function actions(){
 const a=draft.actions[idx],p='actions.'+idx+'.',eff=effects.indexOf(a.effect);
 function formula(k,t){
 const r=p+k+'.';
 return `<h3>${t}</h3>`+grid(5,num(r+'base','Dados base',1,999),num(r+'die','Faces',2,999),num(r+'extra','Dados extras',0,999),num(r+'step','A cada (un.)',1,150),num(r+'percent','Potência (%)',0,9999));
 }
 return `<div class="w37bar">${draft.actions.map((v,i)=>button('action'+i,esc(v.name||'Nova ação'),i===idx?'on':'')).join('')}${button('add','+ Ação')}</div>`+
 grid(2,input(p+'name','Nome da ação'),`<label>Tipo<select data-bind="${p}kind">${['Ataque básico',...kinds].map(v=>`<option ${v===(a===primary?'Ataque básico':a.kind)?'selected':''}>${v}</option>`).join('')}</select></label>`)+
 grid(2,sel(p+'effect','Efeito',effects),sel(p+'reach','Alcance',ranges))+
 grid(3,num(p+'targets','Máx. de alvos',1,150),num(p+'mana','PM / unidade'),num(p+'cooldown','Recarga (turnos)'))+
 grid(3,`<label class="w37check"><input type="checkbox" data-bind="${p}hit" ${a.hit?'checked':''}>Teste de acerto</label>`,sel(p+'attribute','Atributo',names),num(p+'accuracy','Bônus de acerto',-999,999))+
 ([0,1,6,7].includes(eff)?formula('troop','Batalhão')+formula('single','Indivíduo'):'')+
 ([2,3,4,7].includes(eff)?grid(2,num(p+'value',({2:'Bônus de CA',3:'Redução (%)',4:'Dano transferido (%)',7:'Penalidade de CA'})[eff],0,[3,4].includes(eff)?100:999999),num(p+'duration','Duração (turnos)')):'')+
 (eff===6?'<h3>Atordoamento</h3>'+grid(4,num(p+'chance','Chance (%)',0,100),sel(p+'resist','Resistência',names),num(p+'dc','CD'),num(p+'duration','Turnos')):'')+
 note(p+'note','Detalhes do efeito')+(a!==primary&&draft.actions.length>1?button('remove','Remover ação','danger'):'');
 }
 function gallery(){
 return `<div class="w37gallery">${labels.map((v,i)=>button('pic'+i,`<img src="${art(i)}" alt=""><span>${v}</span>`,draft.image===art(i)?'on':'')).join('')}</div>
 <input id="w37file" type="file" accept="image/jpeg,image/png,image/webp" hidden>${button('upload','Enviar imagem') }`;
 }
 function update(){
 const low=Math.max(1,Math.min(150,draft.min)),high=Math.max(low,Math.min(150,draft.max));
 count=Math.max(low,Math.min(high,count));
 const a=tab===1?draft.actions[idx]:primary||draft.actions[0], rolled=[0,1,6,7].includes(effects.indexOf(a.effect));
 q('#w37Name').textContent=draft.name||'Novo batalhão';
 q('#w37Range').min=low;q('#w37Range').max=high;q('#w37Range').value=count;
 q('#w37Count').textContent=count;
 q('#w37Stats').innerHTML=`<div><b>${count*draft.pv} PV</b><b>${count*draft.pm} PM</b><b>${draft.ca} CA</b></div>
 <strong>${esc(a.name)}${a.mana?' · '+(a.mana*count)+' PM':''}</strong>
 ${rolled&&a.troop.step&&a.single.step?`<div>Batalhão <b>${fmt(a.troop,count)}</b></div><div>Indivíduo <b>${fmt(a.single,count)}</b></div>`:`<div>${esc(a.effect)} ${a.value||''}</div>`}`;
 }
 function draw(){
 q('#w37Content').innerHTML=[sheet,actions,gallery][tab]();
 dlg.querySelectorAll('[data-w37^="tab"]').forEach((n,i)=>n.setAttribute('aria-pressed',tab===i));
 q('#w37Pic').src=draft.image;
 q('#w37Error').textContent='';
 q('.w37scroll').scrollTop=0;update();
 }
 dlg.innerHTML=`<div class="w37head"><h2 id="w37Title">${original?'Editar batalhão':'Criar batalhão'}</h2>${button('close','✕','w37close')}</div>
 <div class="w37scroll"><aside><figure><img id="w37Pic" alt=""><figcaption id="w37Name"></figcaption></figure>
 <section><label for="w37Range">Efetivo <b id="w37Count"></b></label><input type="range" id="w37Range"><div id="w37Stats"></div></section></aside>
 <div class="w37body"><div class="w37tabs">${['Ficha','Ações','Arte'].map((s,i)=>button('tab'+i,s)).join('')}</div><div id="w37Content"></div></div></div>
 <div class="w37foot"><span role="alert" id="w37Error"></span>${original?button('delete','Excluir','danger')+button('dup','Duplicar'):''}${button('save','Salvar batalhão','on')}</div>`;
 function error(t){q('#w37Error').textContent=t}
 function finish(msg,id){
 dlg.close();libQuery='';libSource=false;libDraw();libMessage(msg);
 const t=[...libDialog.querySelectorAll('[data-lib-edit]')].find(n=>n.dataset.libEdit===id);
 if(t)t.scrollIntoView({block:'nearest'});
 }
 async function close(){
 if(!dirty||await openSiteDialog({title:'Descartar alterações?',confirm:true,danger:true,okText:'Descartar'}))dlg.close();
 }
 dlg.oncancel=e=>{e.preventDefault();close()};
 dlg.oninput=e=>{
 const el=e.target;
 if(el.id==='w37Range'){count=+el.value;update();return}
 const path=el.dataset.bind;if(!path)return;
 const keys=path.split('.'),key=keys.pop(),parent=keys.reduce((o,k)=>o[k],draft);
 parent[key]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?null:Number(el.value)):el.value;
 dirty=true;error('');
 if(el.id==='category38'){
  customCat=!el.value;draw();if(customCat)q('#custom38').focus();return;
 }
 if(key==='kind'){
  const offset=q('.w37scroll').scrollTop
  if(el.value==='Ataque básico'){primary=parent;parent.kind='Ataque'}
  else if(primary===parent)primary=null;
  draw();q('.w37scroll').scrollTop=offset;
  if(!primary)error('Escolha um ataque básico em outra ação ou adicione um novo.');
  return;
 }
 if(key==='max')count=draft.max;
 if(key==='effect'){const offset=q('.w37scroll').scrollTop;draw();q('.w37scroll').scrollTop=offset;return}
 if(tab===1&&key==='name')q('[data-w37="action'+idx+'"]').textContent=el.value||'Nova ação';
 update();
 };
 dlg.onchange=async e=>{
 if(e.target.id!=='w37file'||!e.target.files[0])return;
 const file=e.target.files[0];pending=true;
 try{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
 const img=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,960/Math.max(img.width,img.height));
 c.width=Math.max(1,Math.round(scale*img.width));c.height=Math.max(1,Math.round(scale*img.height));c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
 if(!dlg.open||!e.target.isConnected)return;
 draft.image=c.toDataURL('image/webp',.89);dirty=true;tab=0;draw();
 }catch{if(e.target.isConnected)error('Escolha uma imagem PNG, JPG ou WebP válida.')}finally{pending=false}
 };
 dlg.onclick=async e=>{
 const b=e.target.closest('[data-w37]');if(!b)return;
 const id=b.dataset.w37;
 if(id==='close')return close();
 if(pending)return error('Carregando imagem…');
 if(id==='upload')return q('#w37file').click();
 if(id==='delete'){
 if(globalThis.battalionInUse38?.(original.id))return error('Há tropas deste modelo na reserva, em treinamento ou mobilizadas.');
 if(await openSiteDialog({title:'Excluir batalhão?',message:original.name,confirm:true,danger:true,okText:'Excluir'})){
 if(libCommit('battalions',libList('battalions').filter(v=>v.id!==original.id)))finish('Batalhão excluído.');
 else error('Não foi possível excluir.');
 }return;
 }
 if(id==='save'||id==='dup'){
 if(!primary){tab=1;draw();return error('Escolha uma ação do tipo Ataque básico.')}
 const copy=cloneItem(draft);
 copy.name=copy.name.trim();copy.category=copy.category.trim();
 if(!copy.name||!copy.category){tab=0;draw();q('[data-bind="'+(!copy.name?'name':'category')+'"]').focus();return error('Preencha o nome e a categoria.')}
 for(const [i,a] of copy.actions.entries()){
 a.name=a.name.trim();
 if(!a.name){idx=i;tab=1;draw();return error('Dê um nome à ação.')}
 }
 copy.actions.unshift(...copy.actions.splice(draft.actions.indexOf(primary),1));
 if(copy.min>copy.max||copy.min<1||copy.max>150){tab=0;draw();return error('O efetivo deve ficar entre 1 e 150, com o mínimo até o máximo.')}
 if(original){
  const i=globalThis.originBattalion38?.(original.id);
  if(i>=0&&i<7)copy.origin38=i;
 }
 if(id==='dup'){delete copy.origin38;copy.name=copy.name.slice(0,190)+' (cópia)';delete copy.id}
 const message=libSaveModel('battalions',copy,copy.id);
 if(message)return error(message);
 return finish(id==='dup'?'Batalhão duplicado.':'Batalhão salvo.',copy.id||libList('battalions').at(-1).id);
 }
 if(id.startsWith('tab'))tab=+id.slice(3);
 else if(id.startsWith('action'))idx=+id.slice(6);
 else if(id.startsWith('pic')){draft.image=art(+id.slice(3));dirty=true;tab=0}
 else if(id==='add'){
 if(draft.actions.length>=100)return error('Limite de ações atingido.');
 const a=primary?cloneItem(primary):basic('Ataque básico',0,6,10,50);
 if(primary){a.name='';a.kind='Habilidade'}else primary=a;
 idx=draft.actions.push(a)-1;dirty=true;
 }else if(id==='remove'&&draft.actions[idx]!==primary&&draft.actions.length>1){
 if(!await openSiteDialog({title:'Remover ação?',message:draft.actions[idx].name,confirm:true,okText:'Remover',danger:true}))return;
 draft.actions.splice(idx,1);idx=Math.max(0,idx-1);dirty=true;
 }
 draw();
 };
 draw();dlg.showModal();
}
return {models,validate,open,preview,fmt};
})();

const LIB_INFO = {
    battalions:['Batalhões','Batalhoes.json'],
    chests: ['Baús', 'Baus.json'], bestiary: ['Bestiário', 'Bestiario.json'], equipment: ['Equipamentos', 'Equipamentos.json'], skills: ['Habilidades', 'Habilidades.json'], spells: ['Magias', 'Magias.json'], forge:['Forja','Forja.json'], market: ['Mercado', 'Mercado.json']
};
let libKind = 'bestiary', libQuery = '', libSource = false, libItemEditing = false, libItemId = null;
const libDialog = restDialogMake('contentLibraryDialog');
function libList(k = libKind) {
    if(k==='forge')return forgeModels();
    if (k === 'market') return libMarketRegions();
    if (k === 'bestiary')
        return bestiary();
    state.contentLibraries ??= {};
    if (!Array.isArray(state.contentLibraries[k]))
        state.contentLibraries[k] = [];
    return state.contentLibraries[k];
}

// Regiões da biblioteca: o Mercado real continua sendo a única fonte dos dados.
// Padrão e os quatro comerciantes fixos não fazem parte da exportação.
function libMarketRegions() {
    const m = market();
    return m.regions.filter(r => r !== 'Padrão').map(name => ({
        id: name, name, merchants: m.npcs.filter(n => n.region === name && !fixedMerchant(n))
    }));
}
function libMarketExport() {
    return libMarketRegions().map(r => ({ name: r.name, merchants: r.merchants.map(n => cloneItem(n)) }));
}
function libMarketName(value) {
    const name = String(value || '').trim();
    if (!name || name.length > 60 || /[<>]/.test(name) || name.toLocaleLowerCase('pt-BR') === 'padrão')
        throw Error('Nome de região inválido.');
    return name;
}
function libMarketValidate(doc) {
    if (!Array.isArray(doc.entries) || doc.entries.length > 1000) throw Error('Regiões inválidas.');
    const namesSeen = new Set();
    return doc.entries.map(region => {
        if (!region || typeof region !== 'object' || Array.isArray(region)) throw Error('Região inválida.');
        const name = libMarketName(region.name), key = name.toLocaleLowerCase('pt-BR');
        if (namesSeen.has(key) || !Array.isArray(region.merchants) || region.merchants.length > 200)
            throw Error('Regiões ou comerciantes duplicados/inválidos.');
        namesSeen.add(key);
        const merchants = region.merchants.map(n => {
            if (!n || typeof n !== 'object' || Array.isArray(n) || typeof n.name !== 'string' || !n.name.trim() || n.name.length > 120 || !merchantTypes.includes(n.type))
                throw Error('Comerciante inválido.');
            if (n.photo && (typeof n.photo !== 'string' || !safeArt(n.photo))) throw Error('Imagem de comerciante inválida.');
            if (!Array.isArray(n.stock) || n.stock.length > 10000 || !n.stock.every(x => x === null || x && typeof x === 'object' && !Array.isArray(x)))
                throw Error('Estoque inválido.');
            if (!Array.isArray(n.coins) || n.coins.length !== 3 || !n.coins.every(v => Number.isSafeInteger(v) && v >= 0))
                throw Error('Moedas inválidas.');
            const plain = cloneItem(n);
            function check(v, depth=0) {
                if (depth > 30) throw Error('Estrutura muito profunda.');
                if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
                    if (['__proto__','constructor','prototype'].includes(k)) throw Error('Conteúdo inválido.');
                    if (typeof x === 'string' && x.length > 6000000) throw Error('Texto ou imagem muito grande.');
                    check(x, depth+1);
                }
            }
            check(plain);
            return { id: itemId(), name: n.name.trim(), type: n.type, region: name,
                policy25:shopPolicy25(plain),photo: n.photo || '', stock: plain.stock, prices: plain.prices && typeof plain.prices === 'object' && !Array.isArray(plain.prices) ? plain.prices : {},
                coins: n.coins, guards: Array.isArray(n.guards) ? n.guards : [], guardRefs: Array.isArray(n.guardRefs) ? n.guardRefs : [] };
        });
        return {name, merchants};
    });
}
function libMarketImport(entries) {
    const existing = new Set(market().regions.map(r => r.toLocaleLowerCase('pt-BR')));
    let added = 0, ignored = 0;
    const regions = [];
    for (const r of entries) {
        if (existing.has(r.name.toLocaleLowerCase('pt-BR'))) {ignored++;continue;}
        existing.add(r.name.toLocaleLowerCase('pt-BR'));
        regions.push(r);added++;
    }
    if (regions.length && !commitMarket(s => {
        for (const r of regions) {
            s.market.regions.push(r.name);
            s.market.npcs.push(...r.merchants);
        }
    })) throw Error('Não foi possível salvar as regiões.');
    return {added,ignored};
}
const libMarketDialog = restDialogMake('libMarketRegionDialog');
let libMarketCurrent = '';
function libMarketRegionOpen(name = '') {
    const r = libMarketRegions().find(x => x.name === name);
    libMarketCurrent = r?.name || '';
    libMarketDialog.innerHTML = `<h2>${r ? 'Região: ' + esc(r.name) : 'Criar região comercial'}</h2>
        <form id="libMarketRegionForm"><label>Nome da região<input name="name" required maxlength="60" value="${esc(r?.name || '')}" placeholder="Nome da região"></label><button type="submit">${r ? 'Renomear região' : 'Criar região'}</button></form>
        ${r ? `<h3>Comerciantes (${r.merchants.length})</h3><div class="lib-market-merchants">${r.merchants.map(n => `<button type="button" data-lib-merchant="${esc(n.id)}">${esc(n.name)} · ${esc(n.type)}</button>`).join('') || '<p>Nenhum comerciante cadastrado.</p>'}</div><div class="lib-editor-actions"><button type="button" data-lib-merchant-new>+ Cadastrar comerciante</button><button type="button" data-lib-market-view>Gerenciar estoques no Mercado</button><button type="button" data-lib-region-duplicate>Duplicar região</button><button type="button" class="lib-editor-danger" data-lib-region-delete>Excluir região</button></div>` : ''}
        <p id="libMarketError" role="status"></p><button type="button" data-lib-region-close>Fechar</button>`;
    if (!libMarketDialog.open) libMarketDialog.showModal();
}
libMarketDialog.addEventListener('submit', e => {
    if (e.target.id !== 'libMarketRegionForm') return;
    e.preventDefault();
    try {
        const name = libMarketName(e.target.elements.name.value);
        const old = libMarketCurrent;
        if (market().regions.some(r => r.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR') && r !== old)) throw Error('Já existe uma região com esse nome.');
        if (!old || old !== name) {
            if (!commitMarket(s => {
                if (old) {
                    s.market.regions[s.market.regions.indexOf(old)] = name;
                    s.market.npcs.forEach(n => {if (n.region === old) n.region = name;});
                } else s.market.regions.push(name);
            })) throw Error('Falha ao salvar.');
        }
        libMarketRegionOpen(name);
        libDraw();
    } catch (err) {libMarketDialog.querySelector('#libMarketError').textContent = err.message;}
});
libMarketDialog.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-lib-region-close')) return libMarketDialog.close();
    const old = libMarketCurrent; if (!old) return;
    if (b.hasAttribute('data-lib-region-delete')) {
        if (await openSiteDialog({title:'Excluir região?',message:'Excluir ' + old + ' e todos os seus comerciantes?',confirm:true,danger:true}) !== true) return;
        if (commitMarket(s => {s.market.regions = s.market.regions.filter(r => r !== old);s.market.npcs = s.market.npcs.filter(n => n.region !== old);})) {
            libMarketDialog.close();libDraw();
        }
    } else if (b.hasAttribute('data-lib-region-duplicate')) {
        const r=libMarketRegions().find(x => x.name===old);
        if(!r)return;
        const taken=new Set(market().regions.map(x=>x.toLocaleLowerCase('pt-BR')));
        let name=old+' (cópia)', i=2;
        while(taken.has(name.toLocaleLowerCase('pt-BR'))){name=old+' ('+(i++)+')';}
        if(name.length>60)return libMarketDialog.querySelector('#libMarketError').textContent='Nome muito longo para duplicar.';
        if(commitMarket(s=>{s.market.regions.push(name);s.market.npcs.push(...r.merchants.map(n=>({...cloneItem(n),id:itemId(),region:name,week25:undefined,stock:[],prices:{}})));})){libMarketRegionOpen(name);libDraw();}
    } else if (b.hasAttribute('data-lib-merchant-new') || b.hasAttribute('data-lib-merchant')) {
        marketRegion=old;
        const n=b.dataset.libMerchant ? market().npcs.find(x=>x.id===b.dataset.libMerchant) : null;
        libMarketDialog.close();
        merchantForm(n || null);
    } else if (b.hasAttribute('data-lib-market-view')) {
        if(!travelAllowed(3))return toast('Mercado bloqueado pelo mestre.');
        marketRegion=old;
        marketView='npcs';marketNpc='';tab=3;
        libMarketDialog.close();libDialog.close();renderTab();
    }
});
function libTemplate(k, x) {
    const o = cloneItem(x);
    if (k === 'equipment') {
        o.quantity = 1;
        delete o.preparedSpells;
        delete o.ghost;
        delete o.owner;
        delete o.expires24;
        if (o.ammo?.enabled)
            o.ammo.current = o.ammo.max;
        if (o.charges?.enabled)
            o.charges.current = o.charges.max;
    }
    if (k === 'skills' || k === 'spells') {
        o.remaining = 0;
        o.active = false;
        delete o.cooldownRemaining;
        delete o.activeRemaining;
    }
    return o;
}

function libCanonical(x) {
    if (Array.isArray(x))
        return x.map(libCanonical);
    if (x && typeof x === 'object')
        return Object.fromEntries(Object.keys(x).filter(k => k !== 'id').sort().map(k => [k, libCanonical(x[k])]));
    return x;
}

function libSignature(k, x) {
    const obj=libTemplate(k,x);
    if(k==='battalions')delete obj.origin38;
    return JSON.stringify(libCanonical(obj));
}

function libValidate(k, x) {
    const bad = () => {
        throw Error('Conteúdo inválido em ' + LIB_INFO[k][0] + '.');
    };
    const obj = o => o && typeof o === 'object' && !Array.isArray(o), arr = o => Array.isArray(o) && o.length <= 10000, finite = Number.isFinite;
    function walk(o, depth = 0) {
        if (depth > 48)
            bad();
        if (!o || typeof o !== 'object')
            return;
        for (const [key, v] of Object.entries(o)) {
            if (['__proto__', 'prototype', 'constructor'].includes(key))
                bad();
            if (['image', 'photo', 'portrait'].includes(key) && (typeof v !== 'string' || v && !safeArt(v)))
                bad();
            if (key === 'id' && (typeof v !== 'string' || !/^[\w-]{1,150}$/.test(v)))
                bad();
            if (typeof v === 'number' && !finite(v))
                bad();
            if (typeof v === 'string' && /[<>]/.test(v) && !['name', 'description', 'details', 'ammoName', 'name'].includes(key))
                bad();
            if (typeof v === 'object')
                walk(v, depth + 1);
        }
    }
    const dice = d => obj(d) && Object.entries(d).every(([a, b]) => [...DICE_KINDS.map(String), 'fixed'].includes(a) && Number.isSafeInteger(b) && (a === 'fixed' || b >= 0 && b <= 40));
    const power = p => {
        if (!obj(p) || typeof p.name !== 'string' || !p.name.trim() || !obj(p.base) || !arr(p.progress) || typeof p.type !== 'string')
            bad();
        for (const q of [p.base, ...p.progress]) {
            if (!obj(q) || !arr(q.effects) || !finite(q.cost) || !finite(q.cooldown))
                bad();
            for (const e of q.effects)
                if (!obj(e) || typeof e.kind !== 'string' || typeof e.target !== 'string' || typeof e.trigger !== 'string' || !dice(e.dice))
                    bad();
        }
    };
    if (!obj(x) || typeof x.name !== 'string' || !x.name.trim() || x.name.length > 200)
        bad();
    walk(x);
    if(k==='battalions')return war37.validate(x);
    if(k==='forge'){
        const f=x.forgeRule;
        if(x.category!=='Utilidades'||x.treasureSack||!obj(f)||!Object.hasOwn(forgeTypes84,f.service))bad();
        x=normalize86(cloneItem(x));
        if(f.service==='jewel'&&!gemRule815(f))bad();
        if(f.service==='armor'&&!BONUS_KINDS.includes(f.kind))bad();
        if(f.service!=='magic'&&(!Number.isSafeInteger(x.forgeRule.value)||x.forgeRule.value<1||x.forgeRule.value>9999))bad();
        if(f.service==='magic')libValidate('spells',f.spell);
        return libValidate('equipment',x);
    }
    if (k === 'equipment') {
        if(x.lap815!=null&&(!Array.isArray(x.lap815)||steps815(x).length!==x.lap815.length||!mineral815(x)||!first815(x)))bad();
        if (!CATEGORIES.includes(x.category) || !RARITIES.includes(x.rarity) || !arr(x.effects) || !arr(x.bonuses) || typeof x.art !== 'string')
            bad();
        if (x.category === 'Armas' && (!dice(x.damage) || ![1, 2].includes(x.hands) || !obj(x.ammo) || !obj(x.charges) || !dice(x.charges.damage)))
            bad();
        if (x.category === 'Consumíveis' && (!obj(x.consumption) || !dice(x.consumption.amount)))
            bad();
        for (const e of x.effects)
            if (!obj(e) || typeof e.kind !== 'string' || typeof e.trigger !== 'string')
                bad();
        for (const b of x.bonuses)
            if (!obj(b) || typeof b.kind !== 'string' || !finite(b.value))
                bad();
    }
    else if (k === 'skills' || k === 'spells') {
        power(x);
        if (k === 'spells' && (!names.includes(x.attribute) || typeof x.target !== 'string'))
            bad();
    }
    else {
        if (!Number.isSafeInteger(x.hp) || x.hp < 1 || !Number.isSafeInteger(x.mp) || x.mp < 0 || !finite(x.ca) || !Array.isArray(x.attrs) || x.attrs.length !== 6 || !x.attrs.every(finite) || !arr(x.attacks) || !arr(x.learnedSkills) || !arr(x.learnedSpells))
            bad();
        for (const a of x.attacks) {
            if (!obj(a) || typeof a.name !== 'string' || !dice(a.dice) || !arr(a.effects))
                bad();
            for (const e of a.effects)
                if (!obj(e) || typeof e.kind !== 'string' || !dice(e.dice))
                    bad();
        }
        for (const a of [...x.learnedSkills, ...x.learnedSpells])
            power(a);
        if (x.equipment !== undefined) {
            if (!arr(x.equipment)) bad();
            for (const item of x.equipment) {
                if (!obj(item) || !CATEGORIES.includes(item.category) || typeof item.name !== 'string')
                    bad();
            }
        }
    }
    const savedTemplate=libTemplate(k,x);
    tidy87(savedTemplate);
    if(k==='bestiary')for(const field of ['attacks','equipment'])for(const entry of savedTemplate[field]||[])tidy87(entry);
    return savedTemplate;
}

function libCommit(k, next) {
    const old = libList(k);
    if (k === 'bestiary')
        state.bestiary = next;
    else
        state.contentLibraries[k] = next;
    try {
        Store.save();
        return true;
    }
    catch (e) {
        if (k === 'bestiary')
            state.bestiary = old;
        else
            state.contentLibraries[k] = old;
        libMessage('Não foi possível salvar. Verifique o espaço do navegador e exporte um backup.');
        return false;
    }
}

function libMessage(t) {
    const n = $('libMessage');
    if (n)
        n.textContent = t;
    else
        toast(t);
}

function libMerge(k, incoming) {
    const validated = incoming.map(x => libValidate(k, x)), next = libList(k).slice(), seen = new Set(next.map(x => libSignature(k, x))), ids = new Set(next.map(x => x.id));
    let added = 0, ignored = 0, targetId = null;
    for (const x of validated) {
        if (k==='spells') updateDomination36(x);
        if (k==='bestiary') x.learnedSpells?.forEach(updateDomination36);
        // v0.9.35: bibliotecas antigas não podem reintroduzir a aljava decorativa.
        if (k === 'equipment' && isDecorativeQuiverV0935(x)) { ignored++; continue; }
        const sig = libSignature(k, x);
        if (seen.has(sig)) {
            if (incoming.length === 1) targetId = next.find(row => libSignature(k, row) === sig)?.id;
            ignored++;
            continue;
        }
        if (!x.id || ids.has(x.id))
            x.id = itemId();
        seen.add(sig);
        ids.add(x.id);
        next.push(x);
        if (incoming.length === 1) targetId = x.id;
        added++;
    }
    if (added && !libCommit(k, next))
        return null;
    return { added, ignored, targetId };
}

function libRevealCopy(result) {
    libHidePreview();
    libSource = false;
    libQuery = '';
    libDraw();
    const tile = [...libDialog.querySelectorAll('[data-lib-edit]')].find(el => el.dataset.libEdit === String(result.targetId));
    const message = result.added ? 'Modelo copiado.' : 'Já existe um modelo idêntico na biblioteca.';
    libMessage(message);
    if (!tile) {
        $('libMessage')?.scrollIntoView({block:'nearest'});
        return;
    }
    tile.dataset.copyNotice = result.added ? 'Copiado' : 'Já existe';
    tile.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
    setTimeout(() => { delete tile.dataset.copyNotice; }, 3000);
}

function libArt(k, x) {
    if(k==='battalions')return safeArt(x.image);
    if(k==='forge')return itemArt(x);
    return k === 'market' ? (x.merchants[0] ? (safeArt(x.merchants[0].photo) || localArt(bregMerchantArt[x.merchants[0].name]) || merchantPortraits[x.merchants[0].type]) : '') : k === 'equipment' ? itemArt(x) : k === 'skills' ? skillImage(x) : k === 'spells' ? spellImage(x) : beastImage(x);
}

function libDescription(k, x) {
    if(k==='forge')return x.description;
    return k === 'market' ? `${x.merchants.length} comerciante(s)` : k === 'equipment' ? itemDetails(x) : k === 'skills' ? `${x.type} · ${x.reference}` : k === 'spells' ? `${x.type} · ${x.attribute}` : `Nível ${x.level} · ${rank213(x)} · PV ${x.hp} · CA ${x.ca}`;
}

// A opção "Copiar modelos" consulta somente os catálogos padrão, nunca
// os pertences das fichas nem os estoques dos mercadores.
function libSources(k) {
    if(k==='battalions')return war37.models().map(x=>({x}));
    if(k==='forge')return forgeStandard86().map(x=>({x,origin:'Modelo padrão'}));
    if (k === 'market') return [{x: {name:'Região comercial padrão',merchants:market().npcs.filter(fixedMerchant)}, origin:'Modelo padrão (cópia independente)'}];
    const originals = k === 'equipment' ? BAG_BASIC_MODELS.filter(x=>!isHiddenLegendaryTreasure(x))
        : k === 'skills' ? SKILL_LIBRARY
        : k === 'spells' ? SPELL_LIBRARY : beastStandardModels();
    return originals.map(x => ({ x, origin: 'Modelo padrão' }));
}

// Prévia visual ampliada, dentro da própria biblioteca, como nas habilidades.
// Não usar title: ele produz apenas a dica pequena nativa do navegador.
function libPreviewLines(k, x) {
    if(k==='battalions')return war37.preview(x);
    if(k==='forge'){
 const f=x.forgeRule;
 return f.service==='magic'?[x.name==='Pergaminho · '+f.spell.name?'':f.spell.name,powerSummary89(f.spell),f.spell.description].filter(Boolean):[effect86(f)];
}
    if (k === 'market') return [libDescription(k,x), ...x.merchants.map(n => n.name + ' · ' + n.type)];
    if (k === 'bestiary') return [
        `Nível ${x.level} · ${rank213(x)} · PV ${x.hp} · PM ${x.mp} · CA ${x.ca}`,
        `Iniciativa ${x.initiative >= 0 ? '+' : ''}${x.initiative} · Deslocamento ${x.movement} m`,
        Array.isArray(x.attrs) ? names.map((n, i) => `${n.slice(0,3).toUpperCase()} ${x.attrs[i]}`).join(' · ') : '',
        x.attacks?.length ? 'Ataques: ' + x.attacks.map(a => a.name).join(', ') : '',
        x.equipment?.length ? 'Equipamentos: ' + x.equipment.map(a => a.name).join(', ') : '',
        x.learnedSkills?.length ? 'Habilidades: ' + x.learnedSkills.map(a => a.name).join(', ') : '',
        x.learnedSpells?.length ? 'Magias: ' + x.learnedSpells.map(a => a.name).join(', ') : ''
    ];
    if (k === 'skills') return skillDescription(x);
    if (k === 'spells') return spellDetails(x);
    if (k === 'equipment') return [itemDetails({...x,description:''})];
    return [];
}
function libHidePreview() {
    const preview = document.getElementById('libHoverPreview');
    if (!preview) return;
    if (preview.matches(':popover-open')) preview.hidePopover();
    preview.remove();
}
function libShowPreview(tile) {
    if (!tile || !libDialog.open) return;
    const k = libKind, srcIndex = tile.dataset.libCopy;
    const x = srcIndex !== undefined ? libShownSources[Number(srcIndex)]?.x
        : libList(k).find(z => z.id === tile.dataset.libEdit);
    if (!x) return libHidePreview();
    const art = libArt(k, x), title = itemName813(x);
    const lines = libPreviewLines(k, x).filter(Boolean);
    libHidePreview();
    const preview = document.createElement('div');
    preview.id = 'libHoverPreview';
    preview.className = 'lib-expanded-preview';
    preview.setAttribute('role', 'tooltip');
    preview.setAttribute('popover', 'manual');
    if(k==='forge'){
        preview.classList.add('forge-preview87');
        const color=['#80bbff','#d5a5ff','#ffd272'][tier86(x.rarity)];
        preview.innerHTML=`${art?`<img src="${esc(art)}" alt="">`:''}<div><strong>${esc(title)}</strong><b style="color:${color}">${esc(x.rarity)}</b>${lines.map(t=>`<p>${esc(String(t))}</p>`).join('')}</div>`;
    }else{
        const desc=x.description&&!(k==='equipment'&&x.description==='Arma lendária única'&&(x.legendaryKey||x.uniqueArtifact))?x.description:'';
        preview.innerHTML = `<div class="lib-preview-head">${art ? `<img src="${esc(art)}" alt="">` : ''}<strong>${esc(title)}</strong></div>${desc ? `<p class="lib-preview-description">${esc(desc)}</p>` : ''}${lines.map(t => `<p>${inscription813(String(t),x.forgeSpell?.name)}</p>`).join('')}`;
    }
    // A preview is a top-layer popover: it stays visible even when the modal scrolls.
    document.body.append(preview);
    preview.showPopover();
    const r = tile.getBoundingClientRect(), w = preview.offsetWidth, h = preview.offsetHeight;
    const left = r.right + w + 12 <= innerWidth - 10 ? r.right + 12 : r.left - w - 12;
    preview.style.left = Math.max(8, Math.min(innerWidth - w - 8, left)) + 'px';
    preview.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top)) + 'px';
}
libDialog.addEventListener('pointerover', e => {
    const tile = e.target.closest('.lib-content-tile');
    if (tile && !tile.contains(e.relatedTarget)) libShowPreview(tile);
});
libDialog.addEventListener('pointerout', e => {
    const tile = e.target.closest('.lib-content-tile');
    if (tile && !tile.contains(e.relatedTarget)) libHidePreview();
});
libDialog.addEventListener('focusin', e => {
    const tile = e.target.closest('.lib-content-tile');
    if (tile) libShowPreview(tile);
});
libDialog.addEventListener('focusout', e => {
    if (e.target.closest('.lib-content-tile')) libHidePreview();
});
libDialog.addEventListener('scroll', e => {
    if (e.target.id === 'libRows' || e.target === libDialog) libHidePreview();
}, true);
libDialog.addEventListener('close', libHidePreview);

let libShownSources = [];
function libTile(k, x, origin = '', index = null) {
    const source = libSource;
    const src = libArt(k, x);
    const action = source ? `data-lib-copy="${index}"` : `data-lib-edit="${esc(x.id)}"`;
    return `<button type="button" class="lib-content-tile" ${action} aria-label="${source ? 'Copiar' : 'Editar'} ${esc(x.name)}${k==='forge'?' · '+esc(x.rarity)+' · '+esc(effect86(x.forgeRule)):''}">
        <span class="lib-content-art">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '<span class="lib-no-art" aria-hidden="true">✦</span>'}</span>
        <span class="lib-content-name">${esc(x.name)}</span>

    </button>`;
}
function libRows() {
    const host = $('libRows');
    if (!host) return;
    const k = libKind, query = libQuery.toLocaleLowerCase('pt-BR');
    host.className = 'lib-content-grid';
    libShownSources = libSource ? libSources(k) : [];
    const rows = libSource ? libShownSources.map((v, i) => ({ ...v, index: i })) : libList(k).map(x => ({ x }));
    if(k==='bestiary')rows.sort((a,b)=>compareBeasts213(a.x,b.x));
    if(k==='forge')return forgeRows84(host,rows,query);
    host.innerHTML = rows.filter(({x})=>k!=='equipment'||!isHiddenLegendaryTreasure(x)).filter(({ x, origin }) => (x.name + ' ' + (origin || '') + ' ' + (x.category || '') + (k === 'market' ? ' ' + x.merchants.map(n => n.name).join(' ') : '')).toLocaleLowerCase('pt-BR').includes(query))
      .map(({x, origin, index}) => libTile(k, x, origin, index)).join('') || `<p class="empty-note">${libSource ? 'Nenhum modelo padrão disponível.' : 'Nenhum conteúdo encontrado.'}</p>`;
}

function libraryOpen(k = libKind) {
    libKind = k;
    libQuery = '';
    libSource = false;
    libDraw();
    if (!libDialog.open)
        libDialog.showModal();
}

function libDraw() {
    const k = libKind;
    libDialog.dataset.category = k;
    if (k === 'chests') return chestLibraryDraw();
    libDialog.innerHTML = `<div class="lib-page-head"><div><h2>Bibliotecas</h2></div><button type="button" data-lib-close aria-label="Fechar biblioteca">✕ Fechar</button></div>
    <nav class="lib-tabs" aria-label="Categorias da biblioteca">${Object.entries(LIB_INFO).sort((a,b)=>a[1][0].localeCompare(b[1][0],'pt-BR')).map(([id, v]) => `<button type="button" data-lib-tab="${id}" aria-pressed="${k === id}" class="${k === id ? 'selected' : ''}">${v[0]} <small>${libList(id).length}</small></button>`).join('')}</nav>
    <div class="lib-toolbar"><button type="button" data-lib-new class="lib-primary">+ ${{ battalions: 'Criar batalhão', bestiary: 'Criar criatura', equipment: 'Cadastrar equipamento', skills: 'Cadastrar habilidade', spells: 'Cadastrar magia', forge:'Criar material', market: 'Criar região' }[k]}</button><button type="button" data-lib-source>${libSource ? '← Voltar à biblioteca' : 'Copiar modelos padrão'}</button><div class="lib-toolbar-files"><button type="button" data-lib-import>⇧ Importar JSON</button><button type="button" data-lib-export>⇩ Exportar JSON</button></div><input id="libFile" type="file" accept=".json,application/json" hidden></div>
    <input id="libSearch" type="search" placeholder="${{ battalions: 'Pesquisar batalhão ou categoria', bestiary: 'Pesquisar criatura', equipment: 'Pesquisar equipamento', skills: 'Pesquisar habilidade', spells: 'Pesquisar magia', forge:'Pesquisar material, efeito ou raridade', market: 'Pesquisar região ou comerciante' }[k]}" value="${esc(libQuery)}" aria-label="Pesquisar na biblioteca"><p id="libMessage" role="status" aria-live="polite"></p><div id="libRows"></div>`;
    libRows();
}

function libEdit(k,x,template){
    if(k==='battalions')return war37.open(x);
    if(k==='forge')return forgeEditor84(x);
    if(!x&&template===undefined&&['skills','spells'].includes(k))return powerPicker81(k,copy=>{
       if(copy)copy.name=copy.name.slice(0,110)+' (cópia)';
       libEdit(k,null,copy);
    });
    if (k === 'market') return libMarketRegionOpen(x?.name || '');
    if (k === 'equipment') {
        libItemEditing = true;
        libItemId = x?.id || null;
        if (x)
            openItemForm(x, -1, true);
        else
            categoryMenu(-1);
        return;
    }
    if (k === 'skills' || k === 'spells') {
        const owner = { learnedSkills: k === 'skills' ? libList(k) : [], learnedSpells: k === 'spells' ? libList(k) : [] };
        if (k === 'skills') {
            openSkillForm(x || template || skillBlank(), x?.id || null);
            skillOwner = owner;
            skillDialog.dataset.libraryOwner = '1';
            libEditorActions();
        }
        else {
            openSpellForm(x || template || spellBlank(), x?.id || null);
            spellOwner = owner;
            spellDialog.dataset.libraryOwner = '1';
            libEditorActions();
        }
        return;
    }
    beastDraft = x ? cloneItem(x) : blankBeast();
    beastDialog.dataset.libraryOwner = '1';
    beastForm();
    if (!beastDialog.open)
        beastDialog.showModal();
}

// Ações de gerenciamento só aparecem em editores abertos a partir desta biblioteca.
function libEditorActions() {
    for (const [kind, dialog, active] of [
        ['equipment', itemDialog, libItemEditing],
        ['skills', skillDialog, skillDialog.dataset.libraryOwner === '1'],
        ['spells', spellDialog, spellDialog.dataset.libraryOwner === '1']
    ]) {
        const id = kind === 'equipment' ? libItemId : kind === 'skills' ? skillEditId : spellEditId;
        if (!active || !id || !libList(kind).some(x => x.id === id)) continue;
        const form = dialog.querySelector('form');
        if (!form || form.querySelector('.lib-editor-actions')) continue;
        const bar = document.createElement('div');
        bar.className = 'lib-editor-actions';
        bar.innerHTML = `<button type="button" data-lib-editor-duplicate="${kind}">Duplicar modelo</button><button type="button" data-lib-editor-delete="${kind}" class="lib-editor-danger">Excluir modelo</button>`;
        form.append(bar);
    }
}
// Formulários de magia/habilidade podem ser redesenhados a cada etapa.
const libEditorObserver = new MutationObserver(() => libEditorActions());
for (const dlg of [itemDialog, skillDialog, spellDialog]) {
    libEditorObserver.observe(dlg, {childList:true, subtree:true});
    dlg.addEventListener('click', async e => {
        const btn = e.target.closest('[data-lib-editor-duplicate],[data-lib-editor-delete]');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const kind = btn.dataset.libEditorDuplicate || btn.dataset.libEditorDelete;
        const id = kind === 'equipment' ? libItemId : kind === 'skills' ? skillEditId : spellEditId;
        const x = libList(kind).find(z => z.id === id);
        if (!x) return;
        if (btn.hasAttribute('data-lib-editor-duplicate')) {
            const q = cloneItem(x);
            q.id = itemId();
            q.name += ' (cópia)';
            try {
                const r = libMerge(kind, [q]);
                if (r) {
                    dlg.close();
                    libDraw();
                    libMessage('Modelo duplicado.');
                }
            } catch (err) { alert(err.message || 'Não foi possível duplicar.'); }
        } else {
            if (await openSiteDialog({title:'Excluir modelo?',message:x.name+' — as cópias nas fichas não serão alteradas.',confirm:true,danger:true}) !== true) return;
            if (libCommit(kind, libList(kind).filter(z => z.id !== x.id))) {
                dlg.close();
                libDraw();
                libMessage('Modelo excluído.');
            }
        }
    });
}

function libSaveModel(k, x, id) {
    let d;
    try {
        d = libValidate(k, x);
    }
    catch (e) {
        return e.message;
    }
    const next = libList(k).slice(), i = next.findIndex(z => z.id === id);
    d.id = i >= 0 ? next[i].id : itemId();
    if (i >= 0)
        next[i] = d;
    else
        next.push(d);
    return libCommit(k, next) ? '' : 'Não foi possível salvar.';
}

function libGive(k, x) {
    const d = restDialogMake('libraryGiveDialog');
    d.innerHTML = `<h2>${k === 'equipment' ? 'Entregar item' : 'Ensinar'}: ${esc(x.name)}</h2><form id="libGiveForm"><label>Personagem<select name="player" required>${state.characters.map(p => `<option value="${esc(p.marketId)}" ${p === c() ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>${k === 'equipment' ? field('Quantidade', 'quantity', 1, 'number', 'min="1" max="1000000" required step="1"') : ''}<p id="libGiveError" role="alert"></p><button type="submit">Confirmar</button><button type="button" id="libGiveCancel">Cancelar</button></form>`;
    $('libGiveCancel').onclick = () => d.close();
    $('libGiveForm').onsubmit = e => {
        e.preventDefault();
        const f = e.target, p = state.characters.find(z => z.marketId === f.elements.player.value), err = t => $('libGiveError').textContent = t;
        if (!p)
            return err('Escolha um personagem.');
        if (state.combatActive || arenaState())
            return err('Encerre a batalha antes de distribuir conteúdo.');
        const q = libTemplate(k, x);
        q.id = itemId();
        const key = k === 'equipment' ? 'bagSlots' : k === 'skills' ? 'learnedSkills' : 'learnedSpells', old = cloneItem(p[key] || []);
        if (k === 'equipment') {
            q.quantity = Number(f.elements.quantity.value);
            if (!Number.isSafeInteger(q.quantity) || q.quantity < 1 || q.quantity > 1000000)
                return err('Quantidade inválida.');
            const pile=q.forgeRule&&bag(p).find((a,i)=>i<Rules.capacity(p)&&canMerge(a,q,true)&&a.quantity+q.quantity<=1000000);
            if(pile)pile.quantity+=q.quantity;
            else if (!bagPlace(p, q))return err('Mochila sem espaço suficiente.');
        }
        else {
            const list = k === 'skills' ? skills(p) : spells(p);
            if (list.some(z => libSignature(k, z) === libSignature(k, q)))
                return err('Este personagem já conhece esse conteúdo.');
            list.push(q);
        }
        try {
            Store.save();
        }
        catch (e) {
            p[key] = old;
            return err('Não foi possível salvar.');
        }
        d.close();
        render();
        libMessage('Cópia entregue a ' + p.name + '.');
    };
    if (!d.open)
        d.showModal();
}
libDialog.addEventListener('input', e => {
    if (e.target.id === 'libSearch') {
        libQuery = e.target.value;
        clearTimeout(libDialog.filterTimer25);
        const kind=libKind,source=libSource;
        libDialog.filterTimer25=setTimeout(()=>{if(libDialog.open&&kind===libKind&&source===libSource)libRows()},90);
    }
});
libDialog.addEventListener('change', async (e) => {
    if (e.target.id !== 'libFile')
        return;
    const f = e.target.files[0], k = libKind;
    if (!f)
        return;
    try {
        if (f.size > 40 * 1024 * 1024)
            throw Error('Arquivo maior que 40 MiB. Divida a biblioteca.');
        const doc = JSON.parse(await f.text());
        if (k === 'market') {
            if (doc.schema !== 'bregathyel-library-1' || doc.category !== 'market') throw Error('Selecione um JSON da biblioteca Mercado.');
            const r = libMarketImport(libMarketValidate(doc));
            libSource = false; libDraw();
            return libMessage(`${r.added} região(ões) importada(s); ${r.ignored} já existente(s).`);
        }
        if (doc.schema !== 'bregathyel-library-1' || doc.category !== k || !Array.isArray(doc.entries) || doc.entries.length > 10000)
            throw Error('Selecione um JSON da biblioteca ' + LIB_INFO[k][0] + '.');
        const r = libMerge(k, doc.entries);
        if (r) {
            libKind = k;
            libSource = false;
            libDraw();
            libMessage(`${r.added} adicionado(s); ${r.ignored} idêntico(s) ignorado(s).`);
        }
    }
    catch (e) {
        libMessage(e.message || 'Arquivo inválido.');
    }
    finally {
        e.target.value = '';
    }
});
libDialog.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b)
        return;
    const d = b.dataset, k = libKind, has = a => a in d;
    if (d.libTab)
        return libraryOpen(d.libTab);
    if (has('libClose'))
        return libDialog.close();
    if (has('libSource')) {
        libSource = !libSource;
        libDraw();
        return;
    }
    if (has('libNew'))
        return libEdit(k, null);
    if (has('libImport'))
        return $('libFile').click();
    if (has('libExport'))
        return downloadJSON({ schema: 'bregathyel-library-1', version: APP_VERSION, category: k, entries: k === 'market' ? libMarketExport() : libList(k).map(x => libTemplate(k, x)) }, LIB_INFO[k][1]);
    if (has('libCopy')) {
        try {
            const model = libShownSources[+d.libCopy]?.x;
            if (!model) return libMessage('Modelo indisponível.');
            if (k === 'market') {
                const taken = new Set(market().regions.map(x => x.toLocaleLowerCase('pt-BR')));
                let name = 'Região comercial (cópia)', i = 2;
                while (taken.has(name.toLocaleLowerCase('pt-BR'))) name = 'Região comercial (' + (i++) + ')';
                const r = libMarketImport(libMarketValidate({entries:[{name,merchants:model.merchants}]}));
                if (r.added) {libSource=false;libDraw();libMarketRegionOpen(name);libMessage('Região padrão copiada para edição.');}
                return;
            }
            const copy = cloneItem(model);
            copy.id = itemId();
            const r = libMerge(k, [copy]);
            if (r && r.targetId != null) libRevealCopy(r);
            else if (r) libMessage('Modelo indisponível para cópia.');
        }
        catch (e) {
            libMessage(e.message);
        }
        return;
    }
    const x = libList(k).find(z => z.id === (d.libEdit || d.libDuplicate || d.libGive || d.libDelete));
    if (!x)
        return;
    if (d.libEdit)
        return libEdit(k, x);
    if (d.libGive)
        return libGive(k==='forge'?'equipment':k, x);
    if (d.libDuplicate) {
        if (k === 'market') return libMarketRegionOpen(x.name);
        const q = cloneItem(x);
        q.id = itemId();
        q.name += ' (cópia)';
        try {
            const r = libMerge(k, [q]);
            if (r) {
                libDraw();
                libMessage('Modelo duplicado.');
            }
        }
        catch (e) {
            libMessage(e.message);
        }
        return;
    }
    if (d.libDelete) {
        if (k === 'market') return libMarketRegionOpen(x.name);
        if (k === 'bestiary' && (market().npcs.some(n => guardRoster(n).some(g => g.b.id === x.id)) || arenaState()?.participants?.some(p => p.beastId === x.id)))
            return libMessage('Criatura vinculada a comerciante ou batalha. Remova a associação primeiro.');
        if (await openSiteDialog({ title: 'Excluir modelo?', message: x.name + ' — as cópias nas fichas não serão alteradas.', confirm: true, danger: true }) !== true)
            return;
        if (libCommit(k, libList(k).filter(z => z.id !== x.id))) {
            libDraw();
            libMessage('Modelo excluído.');
        }
    }
});
itemDialog.addEventListener('close', () => {
    libItemEditing = false;
    libItemId = null;
    if (libDialog.open)
        libDraw();
});
for (const d of [skillDialog, spellDialog, beastDialog])
    d.addEventListener('close', () => {
        delete d.dataset.libraryOwner;
        if (libDialog.open)
            libDraw();
    });
document.addEventListener('click', e => {
    const b = e.target.closest('[data-library-open]');
    if (b)
        libraryOpen(b.dataset.libraryOpen);
});
// Resumo de batalha e recompensas manuais — v0.8.4.


// Ao fechar o editor de comerciante, a aba Mercado reflete o estado salvo.
marketDialog.addEventListener('close', () => { if (libDialog.open && libKind === 'market') libDraw(); });


