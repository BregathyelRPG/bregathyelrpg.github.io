
'use strict';
// v1.1.14 — Proteções independentes dos conteúdos do baú.
// O teste só passa se resultado > CD; d20 natural 1 ao arrombar destrói tudo.
function chestSecurityDefaults(){return {locked:false,lockKind:'physical',lockCD:15,forceAllowed:true,forceCD:18,trap:false,trapCD:14,trapDamage:'2d6',trapTrigger:'opening'};}
function chestSecurityConfig(chest){return {...chestSecurityDefaults(),...(chest?.security||{})};}
function chestSecurityStatus(chest){
 if(!chest.securityStatus||typeof chest.securityStatus!=='object')chest.securityStatus={unlocked:false,disarmed:false,triggered:false,opened:false};
 return chest.securityStatus;
}
function chestSecurityDamageValid(s){
 return typeof s==='string' && (/^(?:[1-9]|[12]\d|30)d(?:4|6|8|10|12|20)(?:\+(?:[1-9]|[1-9]\d))?$/.test(s) || /^(?:[1-9]\d{0,3}|0)$/.test(s));
}
function chestSecurityValid(s){
 if(s===undefined)return true;
 if(!s||typeof s!=='object'||Array.isArray(s)||typeof s.locked!=='boolean'||typeof s.trap!=='boolean')return false;
 if(s.locked && (!['physical','magical'].includes(s.lockKind)||!Number.isInteger(s.lockCD)||s.lockCD<1||s.lockCD>50||typeof s.forceAllowed!=='boolean'||(s.forceAllowed&&(!Number.isInteger(s.forceCD)||s.forceCD<1||s.forceCD>50))))return false;
 if(s.trap && (!Number.isInteger(s.trapCD)||s.trapCD<1||s.trapCD>50||!chestSecurityDamageValid(s.trapDamage)||!['opening','unlock','force','manual'].includes(s.trapTrigger)))return false;
 return true;
}
function chestSecurityDescription(chest){
 const s=chestSecurityConfig(chest),parts=[];
 if(s.locked)parts.push(`${s.lockKind==='magical'?'Tranca mágica':'Tranca comum'} (CD ${s.lockCD})${s.forceAllowed?' · Força CD '+s.forceCD:' · sem arrombamento'}`);
 if(s.trap)parts.push(`Armadilha CD ${s.trapCD} · ${s.trapDamage}`);
 return parts.join(' | ')||'Sem trancas ou armadilhas';
}
function chestSecurityEditorMarkup(chest){
 const s=chestSecurityConfig(chest);
 return `<fieldset class="chest-security-fields"><legend>🔒 Proteções do baú</legend>
 <label class="chest-security-toggle"><input id="chestLockEnabled" type="checkbox" ${s.locked?'checked':''}> Trancado</label>
 <div class="chest-security-grid" id="chestLockFields">
 <label>Tipo de tranca<select id="chestLockKind"><option value="physical" ${s.lockKind==='physical'?'selected':''}>Comum (Destreza)</option><option value="magical" ${s.lockKind==='magical'?'selected':''}>Mágica (Inteligência)</option></select></label>
 <label>CD para destrancar<input type="number" id="chestLockCD" min="1" max="50" step="1" value="${Number(s.lockCD)||15}"></label></div>
 <div class="chest-security-force" id="chestForceFields"><label class="chest-security-toggle"><input id="chestForceEnabled" type="checkbox" ${s.forceAllowed?'checked':''}> Permitir arrombamento pela Força</label>
 <label>CD de arrombamento<input type="number" id="chestForceCD" min="1" max="50" step="1" value="${Number(s.forceCD)||18}"></label><small>Falha comum: continua fechado. D20 natural 1: destruição definitiva do baú e de todas as recompensas, inclusive lendárias únicas.</small></div>
 <label class="chest-security-toggle"><input id="chestTrapEnabled" type="checkbox" ${s.trap?'checked':''}> Armadilha</label>
 <div class="chest-security-grid" id="chestTrapFields"><label>CD para desarmar<input type="number" id="chestTrapCD" min="1" max="50" step="1" value="${Number(s.trapCD)||14}"></label>
 <label>Dano definido pelo mestre<input type="text" id="chestTrapDamage" maxlength="12" value="${esc(s.trapDamage||'2d6')}" placeholder="2d6 ou 8"></label>
 <label>Ativação da armadilha<select id="chestTrapTrigger"><option value="opening" ${s.trapTrigger==='opening'?'selected':''}>Ao abrir</option><option value="unlock" ${s.trapTrigger==='unlock'?'selected':''}>Ao tentar destrancar</option><option value="force" ${s.trapTrigger==='force'?'selected':''}>Ao tentar arrombar</option><option value="manual" ${s.trapTrigger==='manual'?'selected':''}>Somente pelo mestre</option></select></label>
 <small>Falhar ao desarmar ativa a armadilha independentemente do gatilho escolhido. Cada armadilha dispara no máximo uma vez.</small></div>
 <small>Ladino +3 em fechaduras comuns e armadilhas; Mago +3 em trancas mágicas; Guerreiro/Bárbaro +3 ao arrombar. 1d20 + modificador. Empatar com CD é falha.</small>
 </fieldset>`;
}
function chestSecuritySync(chest,dialog){
 const el=id=>dialog.querySelector('#'+id);
 if(!chest||!el('chestLockEnabled'))return;
 chest.security={locked:el('chestLockEnabled').checked,lockKind:el('chestLockKind').value,lockCD:Number(el('chestLockCD').value),forceAllowed:el('chestForceEnabled').checked,forceCD:Number(el('chestForceCD').value),trap:el('chestTrapEnabled').checked,trapCD:Number(el('chestTrapCD').value),trapDamage:el('chestTrapDamage').value.trim(),trapTrigger:el('chestTrapTrigger').value};
}
function chestSecurityUpdateControls(dialog){
 const locked=dialog.querySelector('#chestLockEnabled')?.checked,trap=dialog.querySelector('#chestTrapEnabled')?.checked,force=dialog.querySelector('#chestForceEnabled')?.checked;
 const toggle=(id,show)=>{const x=dialog.querySelector('#'+id);if(x)x.hidden=!show;};
 toggle('chestLockFields',locked);toggle('chestForceFields',locked);toggle('chestTrapFields',trap);
 const forceCD=dialog.querySelector('#chestForceCD');if(forceCD)forceCD.disabled=!locked||!force;
}
function chestSecurityNeedsAttention(chest){
 if(!chest)return false;
 const s=chestSecurityConfig(chest),st=chest.securityStatus||{};
 return !!((s.locked&&!st.unlocked)||(s.trap&&!st.opened));
}
function chestSecurityActor(p){return (state.characters||[]).includes(p) && !!p.marketId;}
function chestSecurityOpenDialog(slot){
 const field=slot===-1;
 const entry=field?{kind:'chest',chest:roadChest()}:caravanInit().slots[slot];if(!entry?.chest||entry.kind!=='chest'||(!field&&caravanSlotBlocked(slot)))return;
 const chest=entry.chest,s=chestSecurityConfig(chest),st=chestSecurityStatus(chest),locked=s.locked&&!st.unlocked,trap=s.trap&&!st.disarmed&&!st.triggered;
 const people=(state.characters||[]).filter(chestSecurityActor),defaultId=people.some(p=>p.marketId===st.lastActor)?st.lastActor:(people.find(p=>p===c())||people[0])?.marketId;
 const buttons=[];
 if(locked)buttons.push(`<button type="button" data-cv-security-action="unlock" data-cv-security-slot="${slot}">🔑 Destrancar (CD ${s.lockCD})</button>`);
 if(locked&&s.forceAllowed)buttons.push(`<button type="button" data-cv-security-action="force" data-cv-security-slot="${slot}">🔨 Arrombar (CD ${s.forceCD})</button>`);
 if(trap)buttons.push(`<button type="button" data-cv-security-action="disarm" data-cv-security-slot="${slot}">🛠️ Desarmar (CD ${s.trapCD})</button>`);
 if(trap&&s.trapTrigger==='manual')buttons.push(`<button type="button" data-cv-security-action="trap" data-cv-security-slot="${slot}">⚠️ Acionar armadilha</button>`);
 if(!locked)buttons.push(`<button type="button" data-cv-security-action="open" data-cv-security-slot="${slot}">📦 Abrir baú</button>`);
 (field?roadWindow:caravanDialogOpen)(`<h2>${esc(chest.name)}</h2><div class="cv-dialog-item"><img src="${esc(chestArt(chest))}" alt="Arte do baú"><div><strong>${locked?'🔒 Trancado':'🔓 Destrancado'}</strong><small>${s.locked?(s.lockKind==='magical'?'Tranca mágica':'Tranca comum'):'Sem tranca'}${trap?' · Armadilha ativa':''}</small></div></div><div class="cv-security-note">${locked?'É necessário destrancar ou arrombar antes de acessar o conteúdo.':'O baú pode ser aberto.'} ${trap?'A armadilha é independente da fechadura.':''} Em todos os testes, somente um resultado maior que a CD tem sucesso.</div>
 <label class="cv-security-actor">Personagem que tentará a ação<select id="cvChestActor">${people.map(p=>`<option value="${esc(p.marketId)}" ${p.marketId===defaultId?'selected':''}>${esc(p.name||'Personagem')} · ${esc(p.class||'Sem classe')}</option>`).join('')}</select></label>
 <div class="cv-security-buttons">${buttons.join('')}${field?'':`<button type="button" class="cv-delete-chest" data-cv-delete-chest="${slot}">Excluir baú</button>`}</div>
 ${st.lastResult?`<p class="cv-security-last" role="status">${esc(st.lastResult)}</p>`:''}`);
}
// v1.1.15 — rolagem animada, com confirmação, sem aplicar o resultado
// até o mestre visualizar os dados. A mesa é compartilhada com a Arena.
let chestSecurityDicePending=null,chestSecurityDiceFinishing=null;
function chestSecurityDiceDone(){
 const task=chestSecurityDicePending;
 if(!task||task.ready||!tableDice.length||tableDice.some(x=>!x.done))return;
 task.ready=true;
 const faces=tableDice.map(x=>x.n);
 task.result=task.evaluate(faces);
 const panel=document.createElement('div');
 panel.id='chestSecurityDiceDecision';panel.className='dice-inline-decision';
 const summary=document.createElement('div');summary.className='dice-inline-text';
 const line=document.createElement('strong');line.textContent=task.result.label;
 summary.append(line);
 const actions=document.createElement('div');actions.className='dice-inline-actions';
 const btn=document.createElement('button');btn.type='button';btn.className='dice-confirm-primary';
 btn.dataset.chestSecurityConfirm='1';btn.textContent=$('diceDialog').classList.contains('warDice46')?'Continuar':'Confirmar resultado';
 actions.append(btn);panel.append(summary,actions);
 $('diceSummary').after(panel);
}
function chestSecurityDiceVisual(title,types,evaluate,faces46){
 return new Promise((resolve,reject)=>{
   if(chestSecurityDicePending||$('diceDialog').open){reject(Error('Aguarde a rolagem anterior terminar.'));return;}
   try{
     openRoll();
     if(!$('diceDialog').open)throw Error('Não foi possível abrir a janela de rolagem.');
     $('diceTitle').textContent=title;
     $('dicePick').hidden=true;$('diceClear').hidden=true;$('diceRoll').hidden=true;
     $('diceClose').disabled=true;$('arenaDamageNext').hidden=true;
     chestSecurityDicePending={resolve,reject,evaluate,ready:false,result:null};
     // appendDie é o lançador animado real da Arena. Não sorteamos novamente
     // nos cálculos do baú: os resultados são os dados exibidos ao jogador.
     types.forEach((d,i)=>appendDie(d,faces46?{face46:faces46[i]}:null));
     if(!types.length)throw Error('Nenhum dado configurado.');
   }catch(err){
     chestSecurityDicePending=null;$('diceClose').disabled=false;
     if($('diceDialog').open)$('diceDialog').close();
     reject(err);
   }
 });
}
$('diceDialog').addEventListener('click',e=>{
 if(!e.target.closest('[data-chest-security-confirm]'))return;
 const task=chestSecurityDicePending;
 if(!task||!task.ready)return;
 // Só continue a mecânica após o evento "close" da mesa de dados:
 // o próprio jogo precisa limpar a rolagem anterior antes da próxima
 // (por exemplo, d20 de desarme seguido por 2d6 de dano).
 chestSecurityDiceFinishing=task;
 chestSecurityDicePending=null;
 $('chestSecurityDiceDecision')?.remove();
 $('diceClose').disabled=false;
 $('diceDialog').close();
});
$('diceDialog').addEventListener('cancel',e=>{
 if(chestSecurityDicePending)e.preventDefault();
});
$('diceDialog').addEventListener('close',()=>{
 if(chestSecurityDiceFinishing){
   const finished=chestSecurityDiceFinishing;
   chestSecurityDiceFinishing=null;
   finished.resolve(finished.result.value);
   return;
 }
 const task=chestSecurityDicePending;
 if(!task)return;
 chestSecurityDicePending=null;$('chestSecurityDiceDecision')?.remove();
 task.reject(Error('Rolagem interrompida; nenhuma alteração foi aplicada.'));
});
async function chestSecurityRollDamage(str,actor){
 if(!chestSecurityDamageValid(str))throw Error('Dano inválido.');
 if(/^\d+$/.test(str))return Number(str);
 const match=/^(\d+)d(4|6|8|10|12|20)(?:\+(\d+))?$/.exec(str);
 const count=Number(match[1]),sides=Number(match[2]),fixed=Number(match[3]||0);
 return chestSecurityDiceVisual('Armadilha — dano em '+actor.name,Array(count).fill(sides),faces=>{
   const amount=faces.reduce((sum,n)=>sum+n,0)+fixed;
   return {value:amount,label:`Dano: ${faces.join(' + ')}${fixed?' + '+fixed:''} = ${amount} PV. Confirme para aplicar.`};
 });
}
function chestSecurityTest(actor,kind,dc,die=rollValue(20)){
 const i=kind==='force'?0:kind==='magic'?3:1;
 const bonus=kind==='force'&&['Guerreiro','Bárbaro'].includes(actor.class)?3:kind==='magic'&&actor.class==='Mago'?3:(kind==='lock'||kind==='disarm')&&actor.class==='Ladino'?3:0;
 const mod=Rules.mod(effectiveAttrs(actor)[i]),total=die+mod+bonus;
 return {die,mod,bonus,total,success:total>dc};
}
function chestSecurityRollTest(actor,kind,dc){
 const names={force:'Arrombamento · Força',magic:'Tranca mágica · Inteligência',lock:'Tranca comum · Destreza',disarm:'Desarmar armadilha · Destreza'};
 return chestSecurityDiceVisual(`${names[kind]} — ${actor.name} (CD ${dc})`,[20],faces=>{
   const r=chestSecurityTest(actor,kind,dc,faces[0]);
   const critical=kind==='force'&&r.die===1;
   const outcome=critical?'FALHA CRÍTICA: destruição total do baú!':r.success?'Sucesso!':'Falha.';
   return {value:r,label:`D20 ${r.die} ${r.mod<0?'-':'+'} ${Math.abs(r.mod)} atributo + ${r.bonus} classe = ${r.total}; CD ${dc}. ${outcome}`};
 });
}
async function chestSecurityApplyTrap(chest,actor){
 const s=chestSecurityConfig(chest),st=chestSecurityStatus(chest);
 if(!s.trap||st.triggered||st.disarmed)return {text:'',damage:0};
 const damage=await chestSecurityRollDamage(s.trapDamage,actor),prev=Math.max(0,Number(actor.hp)||0);
 actor.hp=Math.max(0,prev-damage);st.triggered=true;
 return {damage:prev-actor.hp,text:` ⚠️ Armadilha ativada: ${actor.name} sofreu ${prev-actor.hp} PV de dano (${prev} → ${actor.hp}).`};
}
function chestSecurityDamageFeedback(actor,damage){
 if(damage<=0)return;
 // O mesmo áudio da Arena, respeitando o volume definido no jogo.
 playResourceSound('damage');
 if(!caravanDialog.open)return;
 const art=actor.photo||racePortrait(actor.race,actor.sex);
 const safe=(typeof safeArt==='function'&&safeArt(art))?art:racePortrait(actor.race,actor.sex);
 const info=document.createElement('div');info.className='cv-security-hit';
 const portrait=document.createElement('img');portrait.src=safe;portrait.alt='Personagem atingido';
 const label=document.createElement('strong');label.textContent=`💥 ${actor.name}: -${damage} PV`;
 info.append(portrait,label);
 const section=caravanDialog.querySelector('.cv-security-note')||caravanDialog.firstElementChild;
 if(section)section.after(info);else caravanDialog.append(info);
}
let chestSecurityBusy=false;
async function chestSecurityAction(slot,action){
 const field=slot===-1,oldRoad=state.roadChests;
 if(chestSecurityBusy||$('diceDialog').open||!['unlock','force','disarm','trap','open'].includes(action)||(!field&&caravanSlotBlocked(slot)))return;
 const w=caravanInit(),entry=field?{kind:'chest',chest:roadChest()}:w.slots[slot];if(!entry?.chest||entry.kind!=='chest')return;
 const chest=entry.chest,s=chestSecurityConfig(chest),st=chestSecurityStatus(chest);
 const selected=caravanDialog.querySelector('#cvChestActor')?.value,actor=(state.characters||[]).find(p=>p.marketId===selected);
 if(!chestSecurityActor(actor)){toast('Selecione um personagem para tentar abrir o baú.');return;}
 const locked=s.locked&&!st.unlocked,armed=s.trap&&!st.disarmed&&!st.triggered;
 if(action==='unlock'&&!locked||action==='force'&&(!locked||!s.forceAllowed)||action==='disarm'&&!armed||action==='trap'&&(!armed||s.trapTrigger!=='manual')||action==='open'&&locked)return;
 chestSecurityBusy=true;
 const before=cloneItem(chest),oldHp=actor.hp,oldLegend=state.legendaryTreasuresFound;
 try{
   st.lastActor=actor.marketId;
   let result='',destroyed=false,actualDamage=0;
   const applyTrap=async()=>{const hit=await chestSecurityApplyTrap(chest,actor);actualDamage+=hit.damage;return hit.text;};
   if(action==='unlock'){
      const magic=s.lockKind==='magical',r=await chestSecurityRollTest(actor,magic?'magic':'lock',s.lockCD);
      if(r.success)st.unlocked=true;
      result=`${actor.name}: ${r.die} no d20 ${r.mod>=0?'+':''}${r.mod} atributo +${r.bonus} classe = ${r.total} contra CD ${s.lockCD}. ${r.success?'Tranca aberta.':'Falha; pode tentar novamente.'}`;
   }else if(action==='force'){
      const r=await chestSecurityRollTest(actor,'force',s.forceCD);
      if(r.die===1){
          destroyed=true;chestRememberLegendaries([chest]);if(field)state.roadChests=oldRoad.slice(1);else w.slots[slot]=null;
          result=`${actor.name} tirou 1 natural ao arrombar: o baú e TODO seu conteúdo foram destruídos definitivamente.`;
      }else{
          if(r.success)st.unlocked=true;
          result=`${actor.name}: ${r.die} no d20 ${r.mod>=0?'+':''}${r.mod} atributo +${r.bonus} classe = ${r.total} contra CD ${s.forceCD}. ${r.success?'Baú arrombado.':'Falha; baú permanece intacto.'}`;
      }
   }else if(action==='disarm'){
      const r=await chestSecurityRollTest(actor,'disarm',s.trapCD);
      if(r.success)st.disarmed=true;
      result=`${actor.name}: ${r.die} no d20 ${r.mod>=0?'+':''}${r.mod} atributo +${r.bonus} classe = ${r.total} contra CD ${s.trapCD}. ${r.success?'Armadilha desarmada.':'Falha ao desarmar.'}`;
      if(!r.success)result+=await applyTrap();
   }else if(action==='trap'){
      result='Armadilha ativada pelo mestre.'+await applyTrap();
   }else if(action==='open'){
      if(armed&&s.trapTrigger==='opening')result+=await applyTrap();
      st.opened=true;result+='Baú aberto.';
   }
   if(!destroyed&&armed&&((action==='unlock'&&s.trapTrigger==='unlock')||(action==='force'&&s.trapTrigger==='force')))
       result+=await applyTrap();
   if(!destroyed)st.lastResult=result;
   await Store.flush();
   if(destroyed){if(field)roadAdvance();else{caravanDialog.close();caravanRefresh();}toast(result);}
   else{
      // A tela principal e o histórico do personagem refletem o dano imediatamente.
      if(actor.hp!==oldHp)render();
      if(!chestSecurityNeedsAttention(chest)){if(field)roadShow();else caravanSlotMenu(slot);}
      else chestSecurityOpenDialog(slot);
      chestSecurityDamageFeedback(actor,actualDamage);
      toast(result);
   }
 }catch(err){
   if(field)state.roadChests=[before,...oldRoad.slice(1)];else w.slots[slot]={kind:'chest',chest:before};actor.hp=oldHp;state.legendaryTreasuresFound=oldLegend;
   toast('Não foi possível salvar. O baú e o personagem foram restaurados.');
   chestSecurityOpenDialog(slot);
 }finally{chestSecurityBusy=false;}
}

