

// ==============================================================================
// DIÁRIO E MISSÕES
// ==============================================================================
const journalKinds = ['Acontecimento', 'Lugar', 'Informação'];
const journalStatuses = { active: 'Em andamento', pending: 'Pendente', done: 'Concluída', failed: 'Fracassada' };
let journalTab = 'campaign', journalFilter = 'all', journalQuery = '';
function journalValidate(j) {
    if (!j || !Array.isArray(j.notes) || !Array.isArray(j.quests) || j.notes.length > 10000 || j.quests.length > 10000)
        throw Error('Estrutura do diário inválida.');
    const ids = new Set(), str = (v, n) => typeof v === 'string' && v.length <= n, identifier = v => typeof v === 'string' && /^[\w-]{1,150}$/.test(v), stamp = v => str(v, 40) && Number.isFinite(Date.parse(v));
    for (const n of j.notes) {
        if (!n || !identifier(n.id) || ids.has(n.id) || !str(n.title, 120) || !n.title.trim() || !str(n.body, 20000) || !stamp(n.created) || !stamp(n.updated) || !['campaign', 'personal'].includes(n.scope) || !(journalKinds.includes(n.kind)||n.kind==='NPC') || !str(n.ownerName, 200) || !(n.scope === 'campaign' ? n.ownerId === '' : identifier(n.ownerId)))
            throw Error('Anotação inválida.');
        ids.add(n.id);
    }
    if(j.npcs!==undefined){
        if(!Array.isArray(j.npcs)||j.npcs.length>10000)throw Error('Lista de NPCs inválida.');
        for(const n of j.npcs){
            if(!n||!identifier(n.id)||ids.has(n.id)||!str(n.name,120)||!n.name.trim()||!str(n.description,20000)||!stamp(n.created)||!stamp(n.updated)||!['civil','fighter'].includes(n.npcRole)||!Number.isSafeInteger(n.level)||n.level<1||!Number.isFinite(n.initiative)||!Number.isFinite(n.movement))throw Error('Confira os dados do NPC.');
            libValidate('bestiary',n);
            ids.add(n.id);
        }
    }
    for (const q of j.quests) {
        if (!q || [q.startDay,q.dueDay].some(v=>v!==undefined&&(!Number.isSafeInteger(v)||v<0)) || q.startDay>q.dueDay || !identifier(q.id) || ids.has(q.id) || !str(q.title, 120) || !q.title.trim() || !str(q.body, 20000) || !str(q.reward, 2000) || !stamp(q.created) || !stamp(q.updated) || !Object.hasOwn(journalStatuses, q.status) || !['Principal', 'Secundária', 'Pessoal'].includes(q.kind) || !Array.isArray(q.members) || q.members.length > 10000 || !q.members.every(m => m && identifier(m.ownerId) && str(m.name, 200)) || new Set(q.members.map(m => m.ownerId)).size !== q.members.length || !Array.isArray(q.objectives) || q.objectives.length > 100 || !q.objectives.every(o => o && str(o.text, 300) && o.text.trim() && typeof o.done === 'boolean'))
            throw Error('Missão inválida.');
        ids.add(q.id);
    }
    return j;
}

function journalCommit(next) {
    journalValidate(next);
    const old = state.journal, had = Object.hasOwn(state, 'journal');
    state.journal = next;
    try {
        Store.save();
    }
    catch (e) {
        if (had)
            state.journal = old;
        else
            delete state.journal;
        throw Error('Não foi possível salvar. As alterações não foram registradas.');
    }
}

function journalChange(fn) {
    const next = cloneItem(journalData());
    fn(next);
    journalCommit(next);showCampaignLabel();
}

function journalDate(t) {
    return new Date(t).toLocaleDateString('pt-BR');
}

function journalOwner(m) {
    return state.characters.find(p => p.marketId === m.ownerId)?.name || m.name || m.ownerName || 'Personagem removido';
}

function journalError(e) {
    const el = $('journalError');
    if (el)
        el.textContent = e.message || 'Não foi possível realizar a operação.';
}

function journalOpen(t = 'campaign') {
    journalExpanded='';
    journalTab = t;
    journalFilter = 'all';
    journalQuery = '';
    journalDraw();
    const d = $('journalDialog');
    if (!d.open)
        d.showModal();
}

function journalData(s=state){
 const j=s.journal??={notes:[],quests:[]};
 j.npcs??=[];
 if(j.notes.some(n=>n.kind==='NPC'||n.scope==='personal')){
   const notes=[];
   for(const n of j.notes){
     const author=n.scope==='personal'?(n.ownerName||s.characters?.find(p=>p.marketId===n.ownerId)?.name||'Personagem removido'):'';
     if(n.kind==='NPC'){
       const b=blankBeast('');
       Object.assign(b,{id:n.id,name:n.title,description:n.body,npcRole:'civil',created:n.created,updated:n.updated,formerAuthor:author});
       j.npcs.push(b);
     }else notes.push(author?{...n,scope:'campaign',ownerName:author,ownerId:''}:n);
   }
   j.notes=notes;
 }
 return j;
}
function npcSort31(a,b){return a.name.trim().localeCompare(b.name.trim(),'pt-BR',{sensitivity:'base',numeric:true})}
function npcTitle31(n){return window.guildTitles31?.('npc:'+n.id)||''}
function npcName31(n){return [npcTitle31(n),n.name].filter(Boolean).join(' ')}
function npcSummary31(n){
 const title=npcTitle31(n)
 return '<span>'+(title?'<span class="rank31">'+esc(title)+'</span> ':'')+esc(n.name)+'</span>'
}
function npcRoster(){return journalData().npcs;}
function deployed42(key,history=false){return !!key&&state.realm?.war?.sides.some(s=>s.cards.some(x=>x.hero===key&&(history||!x.removed46)))}
function npcActive(id){return deployed42('npc:'+id)||!!arenaState()?.participants.some(x=>x.npcId===id);}
function npcForBattle(n){
 const b=cloneItem(n);
 b.npcId=n.id;
 b.id=n.id.length<=146?"npc-"+n.id:n.id;
 delete b.updated;delete b.created;
 if(n.npcRole==='civil'){
    b.attacks=[];b.learnedSkills=[];b.learnedSpells=[];b.equipment=[];
    b.mp=0;b.level=1;b.attrs=[10,10,10,10,10,10];b.initiative=0;b.movement=9;b.ca=10;
 }
 return b;
}
function npcEdit(n){
 if(n&&npcActive(n.id))return journalError(Error('Este NPC está na Arena. Encerre a batalha antes de editar.'));
 beastDraft=n?cloneItem(n):{...blankBeast(''),npcRole:'civil'};
 beastDialog.dataset.npcEditor='1';
 delete beastDialog.dataset.libraryOwner;
 beastForm();
 if(!beastDialog.open)beastDialog.showModal();
}
function npcEditorSetup(x){
 const f=$('beastForm'),civil=x.npcRole==='civil';
 f.classList.add('npc-form');
 f.querySelector('h2').textContent=npcRoster().some(n=>n.id===x.id)?'Editar NPC':'Novo NPC';
 f.querySelector('[type=submit]').textContent='Salvar NPC';
 f.elements.description.maxLength=20000;
 f.elements.description.rows=4;
 f.elements.description.parentElement.firstChild.textContent='Informações';
 f.elements.hp.parentElement.firstChild.textContent='Pontos de vida (HP)';
 const heading=f.querySelector('.beast-heading');
 heading.insertAdjacentHTML('afterend',`<div class="npc-mode"><label>Participação na Arena<select id="npcRole"><option value="civil" ${civil?'selected':''}>Indefeso</option><option value="fighter" ${civil?'':'selected'}>Combatente</option></select></label></div>`);
 const mode=f.querySelector('.npc-mode');
 if(civil){
    mode.append(f.elements.hp.parentElement);
    for(const el of f.querySelectorAll(':scope > .beast-fields,:scope > .beast-balance-tools,:scope > .beast-section,:scope > h3')){
      el.hidden=true;
      el.querySelectorAll('input,select,textarea').forEach(control=>control.disabled=true);
    }
 }else{
   const models=[...bestiary(),...beastStandardModels()];
   mode.insertAdjacentHTML('beforeend',`<label>Usar ficha do Bestiário<select id="npcTemplate"><option value="">Escolher modelo…</option>${models.map((b,i)=>`<option value="${i}">${esc(b.name)} · Nv. ${b.level}</option>`).join('')}</select></label>`);
   $('npcTemplate').onchange=async e=>{
      const select=e.target;if(!select.value)return;
      const model=models[Number(select.value)];select.value='';
      beastRead();
      if(!model||!await openSiteDialog({title:'Usar esta ficha?',message:'Os PV, atributos, equipamentos, ataques e poderes serão substituídos pelos de '+model.name+'.',confirm:true,okText:'Usar ficha'}))return;
      if(beastDraft!==x)return;
      beastDraft={...cloneItem(model),id:x.id,npcRole:'fighter',name:x.name||model.name,description:x.description||model.description||'',image:x.image||(!x.art?model.image:'')||'',art:x.art||model.art||'',created:x.created,formerAuthor:x.formerAuthor};
      beastForm();
   };
 }
 $('npcRole').onchange=e=>{
   beastRead();x.npcRole=e.target.value;beastForm();
 };
}
async function npcPersist(n,remove=false){
 if(npcActive(n.id))throw Error('Este NPC está participando de uma batalha.');
 const old=journalData(),next={...old,npcs:old.npcs.filter(b=>b.id!==n.id)};
 if(!remove){
   const now=new Date().toISOString();
   next.npcs.push({...cloneItem(n),created:n.created||now,updated:now});
 }
 journalValidate(next);state.journal=next;
 try{await Store.flush();}catch(e){state.journal=old;throw Error('Não foi possível salvar o diário.');}
}
async function npcSave(x){
 const f=$('beastForm');if(f.inert)return;
 f.inert=true;
 try{
   await npcPersist(x);
   beastDialog.close();
   journalQuery='';journalFilter='all';journalExpanded="";journalDraw();
   toast('NPC salvo.');
 }catch(err){$('beastError').textContent=err.message;}
 finally{f.inert=false;}
}
beastDialog.addEventListener('cancel',e=>{if(beastDialog.dataset.npcEditor&&$('beastForm')?.inert)e.preventDefault()});
beastDialog.addEventListener('close',()=>{delete beastDialog.dataset.npcEditor});
function npcDetails(n){
 const fighter=n.npcRole==='fighter';
 const sections=[['Equipamentos',n.equipment],['Ataques',n.attacks],['Habilidades',n.learnedSkills],['Magias',n.learnedSpells]];
 return `<article class="journal-card"><div class="npc-profile"><img src="${esc(beastImage(n))}" alt="Retrato de ${esc(n.name)}"><div><strong>${fighter?'Combatente':'Indefeso'}</strong><p>${n.hp} PV${fighter?' · '+n.mp+' PM · CA '+n.ca+' · Nv. '+n.level:''}</p><small>${journalDate(n.updated)}${n.formerAuthor?' · '+esc(n.formerAuthor):''}</small></div></div><div class="journal-body">${esc(n.description)}</div>${fighter?sections.filter(([,list])=>list?.length).map(([label,list])=>`<p><b>${label}</b> · ${list.map(v=>esc(v.name)).join(', ')}</p>`).join(''):''}<div class="journal-actions"><button data-j-edit="${esc(n.id)}">Editar</button><button data-j-delete="${esc(n.id)}">Excluir</button></div></article>`;
}
let journalExpanded='';
function journalDraw(){
 const d=restDialogMake('journalDialog'),quest=journalTab==='quests',npc=journalTab==='npcs';
 const filters=npc?[['civil','Indefesos'],['fighter','Combatentes']]:quest?Object.entries(journalStatuses):journalKinds.map(k=>[k,k]);
 d.innerHTML=`<div class="journal-heading"><div><small>O TOMO DOS AVENTUREIROS</small><h2>Diário e missões</h2></div><button type="button" data-j-close>Fechar</button></div>
 <div class="journal-tabs">${[['campaign','Diário de campanha'],['quests','Missões'],['npcs','NPCs']].map(([k,t])=>`<button type="button" data-j-tab="${k}" aria-pressed="${journalTab===k}">${t}</button>`).join('')}</div>
 <div class="journal-toolbar"><button type="button" data-j-new>+ ${npc?'Novo NPC':quest?'Nova missão':'Nova anotação'}</button><input type="search" id="journalSearch" aria-label="Pesquisar" placeholder="Pesquisar" value="${esc(journalQuery)}"><select id="journalFilter" aria-label="Filtrar registros"><option value="all">${quest?'Situações':npc?'Tipos':'Categorias'}</option>${filters.map(([k,v])=>`<option value="${esc(k)}" ${journalFilter===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div><p id="journalError" role="alert"></p><div id="journalRows"></div>`;
 d.querySelector('[data-j-close]').onclick=()=>d.close();
 d.querySelectorAll('[data-j-tab]').forEach(b=>b.onclick=()=>journalOpen(b.dataset.jTab));
 d.querySelector('[data-j-new]').onclick=()=>npc?npcEdit():quest?journalQuestEdit():journalNoteEdit();
 $('journalFilter').onchange=e=>{journalFilter=e.target.value;journalRows()};
 $('journalSearch').oninput=e=>{journalQuery=e.target.value;journalRows()};
 journalRows();
}
function journalRows(){
 const j=journalData(),quest=journalTab==='quests',npc=journalTab==='npcs',key=npc?'npcs':quest?'quests':'notes';
 const query=journalQuery.trim().toLocaleLowerCase('pt-BR');
 const rows=j[key].filter(x=>(journalFilter==='all'||(npc?x.npcRole:quest?x.status:x.kind)===journalFilter)&&[x.title,x.body,npc?npcName31(x):x.name,x.description,x.kind,x.reward,x.ownerName,x.formerAuthor,...(x.objectives||[]).map(o=>o.text),...(x.members||[]).map(journalOwner)].join(' ').toLocaleLowerCase('pt-BR').includes(query)).slice().sort(npc?npcSort31:(a,b)=>b.updated.localeCompare(a.updated));
 const openQuest=$('journalRows').querySelector('.journal-entry[open] .quest-fold[open]')?.closest('.journal-entry')?.dataset.entry;
 const detail=x=>npc?npcDetails(x):quest ? `<article class="journal-card"><div class="journal-card-top"><div><small>${esc(x.kind)} · ${journalDate(x.updated)}${x.ownerName?' · '+esc(x.ownerName):''}</small></div><span class="journal-status" data-status="${x.status}">${journalStatuses[x.status]}</span></div>${window.questCalendar.info(x)}${x.body ? `<div class="journal-body">${esc(x.body)}</div>` : ''}<small>Participantes: ${x.members.length ? x.members.map(m => esc(journalOwner(m))).join(', ') : 'Grupo / não especificados'}</small>${x.objectives.length ? `<details class="quest-fold" ${openQuest===x.id?"open":""}><summary class="journal-progress"><span>${x.objectives.filter(o => o.done).length} de ${x.objectives.length} objetivos</span><progress value="${x.objectives.filter(o => o.done).length}" max="${x.objectives.length}"></progress></summary><div class="journal-objectives">${x.objectives.map((o, i) => `<label><input type="checkbox" data-j-objective="${i}" data-j-id="${esc(x.id)}" ${o.done ? 'checked' : ''} ${['done', 'failed'].includes(x.status) ? 'disabled' : ''}><span>${esc(o.text)}</span></label>`).join('')}</div></details>` : ''}${x.reward ? `<div class="journal-reward"><b>Recompensa prevista</b><div class="journal-body">${esc(x.reward)}</div></div>` : ''}<div class="journal-actions"><button data-j-edit="${esc(x.id)}">Editar</button><label class="situ81">Situação <select data-j-status="${esc(x.id)}">${Object.entries(journalStatuses).map(([k, v]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label><button data-j-delete="${esc(x.id)}">Excluir</button></div></article>` : `<article class="journal-card"><div class="journal-card-top"><div><small>${esc(x.kind)} · ${journalDate(x.updated)}${x.ownerName?' · '+esc(x.ownerName):''}</small></div></div><div class="journal-body">${esc(x.body)}</div><div class="journal-actions"><button data-j-edit="${esc(x.id)}">Editar</button><button data-j-delete="${esc(x.id)}">Excluir</button></div></article>`;
 const host=$('journalRows');
 host.innerHTML=rows.map(x=>`<details class="journal-entry" name="journal-entry" data-entry="${esc(x.id)}" ${journalExpanded===x.id?'open':''}><summary>${npc?npcSummary31(x):esc(x.title)}</summary><div class="entry-detail">${journalExpanded===x.id?detail(x):''}</div></details>`).join('')||'<p class="journal-empty">Nenhum registro encontrado.</p>';
 host.querySelectorAll('details.journal-entry').forEach((el,i)=>el.ontoggle=()=>{
    if(!el.isConnected)return;
    if(el.open){
      journalExpanded=el.dataset.entry;
      host.querySelectorAll('details.journal-entry[open]').forEach(other=>{if(other!==el)other.open=false});
      const box=el.querySelector('.entry-detail');
      if(!box.childElementCount)box.innerHTML=detail(rows[i]);
    }else if(journalExpanded===el.dataset.entry)journalExpanded='';
 });
    host.onclick = async (e) => {
        const b = e.target.closest('button');
        if (!b)
            return;
        try {
            if (b.dataset.jEdit) {
                const x = journalData()[key].find(x => x.id === b.dataset.jEdit);
                if (x)
                    npc ? npcEdit(x) : quest ? journalQuestEdit(x) : journalNoteEdit(x);
            }
            else if (b.dataset.jDelete) {
                const id = b.dataset.jDelete;
                if (await openSiteDialog({ title: 'Excluir registro?', message: npc?'Este NPC será removido do diário.':'Este registro será removido do diário.', confirm: true, danger: true }) !== true)
                    return;
                if(npc)await npcPersist({id},true);
                else journalChange(j=>{j[key]=j[key].filter(x=>x.id!==id)});
                journalExpanded='';
                journalRows();
            }
        }
        catch (err) {
            journalError(err);
        }
    };
    host.onchange = e => {
        const f = e.target;
        try {
            if (f.dataset.jStatus) {
                journalChange(j => {
                    const q = j.quests.find(x => x.id === f.dataset.jStatus);
                    if (!q)
                        throw Error('Missão indisponível.');
                    q.status = f.value;
                    q.updated = new Date().toISOString();
                });
            }
            else if (f.dataset.jId) {
                journalChange(j => {
                    const q = j.quests.find(x => x.id === f.dataset.jId);
                    if (!q || ['done', 'failed'].includes(q.status) || !q.objectives[Number(f.dataset.jObjective)])
                        throw Error('Objetivo indisponível.');
                    q.objectives[Number(f.dataset.jObjective)].done = f.checked;
                    q.updated = new Date().toISOString();
                });
            }
            else
                return;
            journalRows();
        }
        catch (err) {
            journalRows();
            journalError(err);
        }
    };
}

function journalEditor(title, markup, save) {
    const d = restDialogMake('journalEditDialog');
    d.innerHTML = `<h2>${esc(title)}</h2><form class="journal-form">${markup}<p class="journal-edit-error" role="alert"></p><div class="journal-actions"><button type="submit">Salvar</button><button type="button" data-j-cancel>Cancelar</button></div></form>`;
    const f = d.querySelector('form');
    f.querySelector('[data-j-cancel]').onclick = () => d.close();
    f.onsubmit = e => {
        e.preventDefault();
        if (!f.reportValidity())
            return;
        try {
            save(f);
            d.close();
            journalRows();
            toast('Registro salvo.');
        }
        catch (err) {
            f.querySelector('.journal-edit-error').textContent = err.message || 'Não foi possível salvar.';
        }
    };
    d.showModal();
    return f;
}

function journalText(label, name, value, max, required = false) {
    return `<label>${label}<textarea name="${name}" maxlength="${max}" rows="5" ${required ? 'required' : ''}>${esc(value || '')}</textarea></label>`;
}

function journalTitle(x) {
    return `<label>Título<input name="entryTitle" maxlength="120" value="${esc(x?.title || '')}" required></label>`;
}

function journalNoteEdit(n) {
    const scope='campaign';
    journalEditor(n ? 'Editar anotação' : 'Nova anotação', journalTitle(n) + `<label>Categoria<select name="kind">${journalKinds.map(k => `<option ${n?.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` + journalText('Anotação', 'body', n?.body, 20000, true), f => {
        const now = new Date().toISOString(), entry = {
            id: n?.id || itemId(), scope, ownerId:'', ownerName:n?.ownerName||'', kind: f.elements.kind.value, title: f.elements.entryTitle.value.trim(), body: f.elements.body.value.trim(), created: n?.created || now, updated: now
        };
        if (!entry.title || !entry.body)
            throw Error('Preencha título e anotação.');
        journalChange(j => {
            const i = j.notes.findIndex(x => x.id === entry.id);
            if (i < 0)
                j.notes.push(entry);
            else
                j.notes[i] = entry;
        });
    });
}

function journalQuestEdit(q) {
    const members = state.characters.map(p => ({ ownerId: p.marketId, name: String(p.name || '').slice(0, 200) }));
    for (const m of q?.members || [])
        if (!members.some(p => p.ownerId === m.ownerId))
            members.push(m);
    journalEditor(q ? 'Editar missão' : 'Nova missão', journalTitle(q) + `<div class="journal-form-grid"><label>Tipo<select name="kind">${['Principal', 'Secundária', 'Pessoal'].map(k => `<option ${q?.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>Situação<select name="status">${Object.entries(journalStatuses).map(([k, v]) => `<option value="${k}" ${(q?.status || 'pending') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>` + window.questCalendar.fields(q) + journalText('Descrição', 'body', q?.body, 20000) + `<fieldset><legend>Participantes (opcional)</legend><div class="journal-objectives">${members.map(m => `<label><input type="checkbox" name="members" value="${esc(m.ownerId)}" ${q?.members.some(z => z.ownerId === m.ownerId) ? 'checked' : ''}> ${esc(journalOwner(m))}</label>`).join('') || '<small>Nenhum personagem cadastrado.</small>'}</div></fieldset>` + journalText('Objetivos (um por linha)', 'objectives', q?.objectives.map(o => o.text).join('\n'), 30100) + journalText('Recompensa prevista (XP, moedas, itens ou outras)', 'reward', q?.reward, 2000) + '<small>O mestre conclui a missão e entrega as recompensas manualmente.</small>', f => {
        const now = new Date().toISOString(), lines = f.elements.objectives.value.split('\n').map(x => x.trim()).filter(Boolean);
        if (lines.length > 100 || lines.some(x => x.length > 300))
            throw Error('Até 100 objetivos, com 300 caracteres cada.');
        const previous = (q?.objectives || []).slice(), objectives = lines.map(text => {
            const i = previous.findIndex(o => o.text === text);
            return { text, done: i >= 0 ? previous.splice(i, 1)[0].done : false };
        });
        const ids = new Set(new FormData(f).getAll('members'));
        const entry = {
            ...window.questCalendar.read(f), id: q?.id || itemId(), title: f.elements.entryTitle.value.trim(), kind: f.elements.kind.value, status: f.elements.status.value, body: f.elements.body.value.trim(), reward: f.elements.reward.value.trim(), members: members.filter(m => ids.has(m.ownerId)), objectives, created: q?.created || now, updated: now
        };
        if (!entry.title)
            throw Error('Preencha o título.');
        if (entry.kind === 'Pessoal' && !entry.members.length)
            throw Error('Selecione ao menos um personagem para uma missão pessoal.');
        journalChange(j => {
            const i = j.quests.findIndex(x => x.id === entry.id);
            if (i < 0)
                j.quests.push(entry);
            else
                j.quests[i] = entry;
        });
    });
}
async function bootBregathyel() {
    const indicator = document.getElementById('storageStatus');
    try {
        const loaded = await Store.init();
        adoptLoadedState(loaded);migrateForge86();
        // Migração única: versões anteriores gravavam os catálogos prontos nas
        // bibliotecas de Equipamentos e Magias. Nesta campanha não há modelos
        // próprios a conservar nessas duas áreas; ambas começam vazias.
        // O marcador impede que cópias feitas posteriormente sejam apagadas.
        let librariesReset = false;
        if (!state.librarySeparationV0942) {
            state.contentLibraries ??= {};
            state.contentLibraries.equipment = [];
            state.contentLibraries.spells = [];
            state.librarySeparationV0942 = true;
            librariesReset = true;
        }
        if (indicator) { indicator.textContent = ''; indicator.hidden = true; }
        if (Store.backend !== 'indexedDB') toast('IndexedDB indisponível: armazenamento limitado. Exporte um backup regularmente.');
        marketInit();
        // Desenvolvimento: os itens das fichas são apenas testes e não
        // precisam ser preservados quando seus modelos forem substituídos.
        const replacedModels = purgeRetiredArmorsV0931(state) + replaceLegacyShieldsV0932(state) + updateAccessoriesV0933(state) + updateConsumablesV0934(state) + purgeDecorativeQuiverV0935(state);
        if (replacedModels || librariesReset) {
            try { await Store.save(); }
            catch (e) { toast('Não foi possível salvar a atualização dos equipamentos antigos.'); }
        }
        render();
        Store.startAutosave();
    } catch (err) {
        console.error(err);
        if (indicator) { indicator.hidden = false; indicator.textContent = 'Falha na abertura do banco local'; }
        toast('Não foi possível abrir os dados da campanha. Abra Backup completo para recuperar os dados originais.');
        // Não inicializar com uma ficha vazia para evitar sobrescrever informações existentes.
        Store.blocked = true;
        marketInit();
        render();
    } finally {
        document.body.removeAttribute('data-app-loading');
        document.getElementById('storageLoading')?.remove();
    }
}
function travelAllowed(n,s=state){
 return n===3?s.travelAccess?.market===true:n===4?s.travelAccess?.wagon===true:true;
}
function refreshTravelAccess(){
 document.querySelectorAll('#travelFan [data-tab]').forEach(b=>{
   const n=Number(b.dataset.tab), locked=!travelAllowed(n);
   const name=n===3?'Mercado':'Carroça';
   b.disabled=locked;
   b.setAttribute('aria-label',name+(locked?' · bloqueado pelo mestre':''));
   b.removeAttribute('title');
 });
}
function openTravelAccess(){
 const d=$('gmTravel');
 d.innerHTML=`<form><h2>Acessos da campanha</h2>${[[3,'market','Mercado','mercado'],[4,'wagon','Carroça','carroca']].map(([n,key,title,art])=>`<label><img alt="" src="assets/images/menu_${art}.png"><strong>${title}</strong><input type="checkbox" name="${key}" ${travelAllowed(n)?'checked':''}><span></span></label>`).join('')}<small role="alert"></small><div><button type="button" data-dismiss>Cancelar</button><button type="submit">Salvar</button></div></form>`;
 const f=d.querySelector('form');
 f.querySelector('[data-dismiss]').onclick=()=>d.close();
 f.onsubmit=async e=>{
   e.preventDefault();
   if(f.inert)return;
   const prev=state.travelAccess;
   f.inert=true;
   state.travelAccess={market:f.elements.market.checked,wagon:f.elements.wagon.checked};
   try{await Store.flush();}
   catch(err){state.travelAccess=prev;f.inert=false;f.querySelector('small').textContent='Não foi possível salvar os acessos.';return;}
   refreshTravelAccess();d.close();toast('Acessos atualizados.');
 };
 d.oncancel=e=>{if(f.inert)e.preventDefault()};
 d.showModal();
}
let roadBusy=false,roadPerson='';
function roadChest(){return state.roadChests?.[0];}
function roadResume(){
 if(!roadChest()||!state.characters.length||roadBusy)return;
 if(chestSecurityNeedsAttention(roadChest()))chestSecurityOpenDialog(-1);
 else roadShow();
}
function roadWindow(html){
 caravanDialog.dataset.road='1';
 caravanDialog.innerHTML=html+'<p role="status" id="roadStatus"></p><div class="cv-dialog-actions"><button type="button" data-road-end>Encerrar saque</button></div>';
 if(!caravanDialog.open)caravanDialog.showModal();
}
function roadShow(){
 const ch=roadChest();if(!ch)return;
 const players=state.characters;
 const p=players.find(v=>v.marketId===roadPerson)||players.find(v=>v===c())||players[0];
 if(!p)return;
 roadPerson=p.marketId;
 const st=chestSecurityStatus(ch),sec=chestSecurityConfig(ch);
 const trap=sec.trap&&sec.trapTrigger==='manual'&&!st.triggered&&!st.disarmed;
 roadWindow(`<div class="roadHeading"><img src="${esc(chestArt(ch))}" alt=""><div><small>Sem carroça · ${state.roadChests.length} baú(s) restante(s)</small><h2>${esc(ch.name)}</h2></div></div>
 <label>Quem recebe?<select id="cvChestActor" data-road-person>${players.map(v=>`<option value="${esc(v.marketId)}" ${v===p?'selected':''}>${esc(v.name)} · ${bagCount(v)}/${Rules.capacity(v)} espaços</option>`).join('')}</select></label>
 ${trap?'<button data-cv-security-action="trap" data-cv-security-slot="-1">Acionar armadilha no personagem selecionado</button>':''}
 <p>Ao encerrar, o que ficar neste baú será perdido.</p>
 <div class="roadDrops">${ch.contents.map((drop,i)=>`<div title="${esc(drop.item?itemDetails(drop.item):chestDropName(drop))}" class="roadDrop ${chestDropUnique(drop)?'cv-unique-drop':''}"><img alt="" src="${esc(chestDropArt(drop)||chestArt(ch))}"><div><strong>${esc(chestDropName(drop))}</strong><small>${drop.item?esc(drop.item.rarity||'Comum')+' · '+esc(drop.item.category):'Saco de moedas'}</small></div>${drop.item?.quantity>1?`<input aria-label="Quantidade a retirar" type="number" min="1" max="${Number(drop.item.quantity)}" value="${Number(drop.item.quantity)}">`:''}<button type="button" data-road-take="${i}">Levar</button></div>`).join('')||'<p>Baú vazio.</p>'}</div>`);
 caravanDialog.querySelector('[data-road-end]').textContent=ch.contents.length?'Encerrar saque':state.roadChests.length>1?'Próximo baú':'Concluir';
}
function roadNotice(msg){const el=$('roadStatus');if(el)el.textContent=msg;}
async function roadTake(i,qty){
 const ch=roadChest(),p=state.characters.find(v=>v.marketId===roadPerson);
 if(roadBusy||chestSecurityBusy||!ch||!p||chestSecurityNeedsAttention(ch))return;
 const drop=ch.contents[i];if(!drop)return;
 const x=drop.type==='sack'?chestSackEquipment(drop):drop.type==='item'?cloneItem(drop.item):null;
 if(!x)return;
 const total=x.quantity;
 if(!Number.isSafeInteger(qty)||qty<1||qty>total)return roadNotice('Confira a quantidade.');
 if(qty<total)x.id=itemId();
 x.quantity=qty;
 const oldBag=bag(p).slice(),oldDrops=ch.contents.slice();
 if(!bagPlace(p,x))return roadNotice('Sem espaço suficiente. Escolha outro personagem ou retire menos itens.');
 if(qty===total)ch.contents.splice(i,1);
 else ch.contents[i]={...drop,item:{...drop.item,quantity:total-qty}};
 roadBusy=true;
 try{await Store.flush();}
 catch(err){p.bagSlots=oldBag;ch.contents=oldDrops;roadNotice('Não foi possível salvar. O item continua no baú.');return;}
 finally{roadBusy=false;}
 render();roadShow();roadNotice(p.name+' recebeu '+qty+' × '+x.name+'.');
}
function roadAdvance(){
 caravanDialog.close();delete caravanDialog.dataset.road;
 roadPerson='';render();
 if(roadChest())roadResume();
}
async function roadEnd(){
 const ch=roadChest();if(!ch||roadBusy||chestSecurityBusy)return;
 roadBusy=true;
 try{
   if(ch.contents.length&&await openSiteDialog({title:'Deixar o baú para trás?',message:'Tudo o que ainda estiver neste baú será perdido definitivamente.',confirm:true,danger:true})!==true)return;
   if(ch!==roadChest())return;
   const before=state.roadChests;
   state.roadChests=before.slice(1);
   try{await Store.flush();}catch(err){state.roadChests=before;roadNotice('Não foi possível salvar. O baú foi mantido.');return;}
 }finally{roadBusy=false;}
 roadAdvance();
}
function roadInit(){
 caravanDialog.addEventListener('cancel',e=>{
  if(caravanDialog.dataset.road){e.preventDefault();void roadEnd();}
 });
 caravanDialog.addEventListener('change',e=>{
  if(e.target.hasAttribute('data-road-person'))roadPerson=e.target.value;
 });
 caravanDialog.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||!caravanDialog.dataset.road)return;
  if(roadBusy||chestSecurityBusy){e.stopPropagation();return;}
  if(b.hasAttribute('data-road-end'))void roadEnd();
  if(b.hasAttribute('data-road-take'))void roadTake(Number(b.dataset.roadTake),Number(b.parentElement.querySelector('input')?.value??1));
 });
 roadResume();
}

document.addEventListener('DOMContentLoaded',()=>bootBregathyel().then(()=>{
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',roadInit,{once:true});
 else roadInit();
 if(document.body.hasAttribute("data-demo25"))demoBattle25();
}),{once:true});

