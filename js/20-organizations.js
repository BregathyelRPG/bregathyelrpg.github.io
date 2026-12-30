
(()=>{
document.addEventListener('cancel',e=>{if(e.target.matches?.('#forgeDialog.fg-working'))e.preventDefault()},true)
const dlg=document.createElement('dialog');dlg.id='realm';document.body.append(dlg)
const E=esc,id=itemId,people=()=>state.characters||[],find=(a,k)=>a.find(x=>x.id===k),person=k=>people().find(p=>p.marketId===k),name=k=>identity(k)?.name||'Ausente'
const W=()=>migrateRealm23(state.realm??={day:0,era:'',months:'Germinal Floreal Pradial Solidor Termidor Frutidor Dourário Folhário Brumário Nivoso Glacioso Ventoso'.split(' '),seasons:['Primavera','Verão','Outono','Inverno'],events:[],bank:{title:'Banco Real',cash:100000000,accounts:[],loans:[],history:[]},orgs:[],wars:[]})
function migrateRealm23(w){
 if(!w.economy23){
  const old=[450,425,425,415,440,410,440,485,410];
  for(const o of w.orgs||[])if(Number.isInteger(o.preset27)&&o.preset27>=0&&o.preset27<9&&o.income===old[o.preset27]&&!o.policies?.some(Boolean))o.income-=43;
  w.economy23=true;
 }
 return w;
}
let direct47=false
let panel="",gm=false,tab=0,day=0,pid='',oid='',edit='',left=0,notice='',lock=false
const titles=['Calendário','Banco','Organizações','Arena de Guerra','Organizações']
const date=d=>`${d%30+1} de ${W().months[Math.floor(d/30)%12]} · ${Math.floor(d/360)+1} ${W().era}`.trim()
function holidays(){
 const w=W()
 W().holidays??=[[0,'Ano Novo'],[44,'Festa das Flores'],[90,'Festival do Sol'],[195,'Festa da Colheita'],[270,'Noite das Lanternas']].map(([day,title])=>({day,title,id:'holiday-'+day}))
 if(!w.yearEnd22){
    if(!w.holidays.some(h=>h.id==='holiday-359'||(h.day===359&&/fim de ano|réveillon|véspera de ano novo/i.test(h.title))))
        w.holidays.push({day:359,title:'Fim de Ano',id:'holiday-359'})
    w.yearEnd22=true
 }
 return w.holidays
}
const missions=()=>(state.journal?.quests||[]).filter(q=>!['done','failed'].includes(q.status))
const events=(at=W().day)=>{
 const base=at-at%360, quests=missions()
 const milestones=quests.flatMap(q=>[['startDay','Início'],['dueDay','Prazo']].filter(([key])=>Number.isSafeInteger(q[key])).map(([key,label])=>({day:q[key],quest:q.id,title:label+' · '+q.title})))
 return [...W().events.filter(x=>(gm||!x.secret)&&(!x.quest||quests.some(q=>q.id===x.quest))).map(x=>({...x,title:(x.secret?'◆ Reservado · ':'')+x.title})),...milestones,...training38(),...sales39(),
 ...holidays().flatMap(h=>[base,base+360].map(y=>({...h,holiday:true,day:y+h.day}))),
 ...W().bank.loans.filter(l=>!frozen44()&&!l.paid&&(!l.org40||gm||!org(l.org40)?.secret)).map(l=>({day:l.day,title:'Vencimento · '+borrower40(l)}))]
}
window.realmDate=()=>{
 const w=W(),s=Math.floor(w.day/90)%4
 document.body.dataset.season=s
 const el=$('realmDateLink');el.textContent=date(w.day)+(events().some(x=>x.day===w.day&&!x.secret)?' ◆':'');el.title='Abrir calendário'
}
window.advanceRest=()=>{let w=W();const summary=month28(w.day,w.day+1);w.day++;const m=events().filter(x=>x.day===w.day&&!x.secret);const msg=[summary,...m.map(x=>x.title)].filter(Boolean).join(' · ');if(msg)setTimeout(()=>toast(msg),400)}
window.smithSound=()=>{
 const volume=Math.min(1,Math.max(0,(state.volume??70)/100)),play=k=>{let a=new Audio(localArt('assets/audio/'+k+'.mp3'));a.volume=volume;return a}
 const a=play('enchanting'),end=new Promise(done=>{a.onended=done;a.onerror=done;if(volume){a.play().catch(()=>setTimeout(done,850));setTimeout(done,5900)}else setTimeout(done,850)})
 return {stop:()=>a.pause(),async finish(win){await end;a.pause();if(volume)play(win?'success':'failed').play().catch(()=>{})}}
}
const btn=(t,a,k='',cls='')=>`<button type="button" class="${cls}" data-r="${a}" data-k="${E(k)}">${E(t)}</button>`
const label=(t,h)=>`<label>${E(t)}${h}</label>`,num=(t,n,v,min=0,max=999999999)=>label(t,`<input type="number" name="${n}" min="${min}" max="${max}" value="${v}" required>`),str=(t,n,v='',req=true)=>label(t,`<input name="${n}" maxlength="150" value="${E(v)}" ${req?'required':''}>`),check=(t,n,v)=>`<label class="tick"><input type="checkbox" name="${n}" ${v?'checked':''}>${E(t)}</label>`
const sel=(t,n,a,v)=>label(t,`<select name="${n}">${a.map(([k,s])=>`<option value="${E(k)}" ${String(k)===String(v)?'selected':''}>${E(s)}</option>`).join('')}</select>`)
const row=h=>`<div class="line">${h}</div>`,box=h=>`<section>${h}</section>`,form=(a,h,t)=>`<form data-f="${a}">${h}<button class="lit" type="submit">${t}</button></form>`,more=(t,h)=>`<details><summary>${t}</summary>${h}</details>`,head=t=>`<h3>${E(t)}</h3>`,photo=t=>label(t,'<input type=file name="pic" accept="image/*">')
const dates=d=>num('Dia','d',d%30+1,1,30)+sel('Mês','m',W().months.map((m,i)=>[i,m]),Math.floor(d/30)%12)+num('Ano','y',Math.floor(d/360)+1,1,99999999)
const parse=f=>(f.y-1)*360+Number(f.m)*30+Number(f.d)-1,fail=t=>{throw Error(t)}
window.questCalendar={
 fields(q){
 return [['startDay','Início'],['dueDay','Prazo']].map(([key,label])=>{
 const enabled=Number.isSafeInteger(q?.[key]),d=enabled?q[key]:W().day
 return `<fieldset class="qdates" ${enabled?'':'disabled'}><legend><label><input type="checkbox" name="${key}" ${enabled?'checked':''}> ${label}</label></legend><div>${dates(d).replaceAll('name="','name="'+key+'_')}</div></fieldset>`
 }).join('')
 },
 read(f){
 const result={}
 for(const k of ['startDay','dueDay'])if(f.elements[k].checked){
 const v=t=>f.elements[k+'_'+t].value
 result[k]=parse({d:v('d'),m:v('m'),y:v('y')})
 }
 if(result.startDay>result.dueDay)fail('O prazo deve ser igual ou posterior ao início.')
 return result
 },
 info(q){return [['startDay','Início'],['dueDay','Prazo']].filter(([k])=>Number.isSafeInteger(q[k])).map(([k,t])=>'<div class="qdateinfo">'+t+' · '+E(date(q[k]))+'</div>').join('')}
}
document.addEventListener('change',e=>{if(e.target.matches('.qdates input[type=checkbox]'))e.target.closest('fieldset').disabled=!e.target.checked})
function calendar(){
 const w=W(),base=day-day%30,ev=events(day),s=Math.floor(day/90)%4
 const qs=(state.journal?.quests||[]).filter(q=>!['done','failed'].includes(q.status))
 const current=ev.filter(x=>x.day===day)
 const kind=x=>x.secret?'reserved':x.sale?'sale':x.training?'training':x.holiday?'holiday':x.quest?'mission':!x.id?'debt':'story'
 const dot=t=>`<i class="caldot ${t}"></i>`
 const cell=i=>{
 const d=base+i,items=ev.filter(x=>x.day===d)
 return `<button type="button" data-r="day" data-k="${d}" aria-pressed="${day===d}" title="${E([date(d),...items.map(x=>x.title)].join(' · '))}" class="${day===d?'lit':''} ${w.day===d?'today':''}">${i+1}<span>${[...new Set(items.map(kind))].map(dot).join('')}</span></button>`
 }
 const settings=gm?more('Personalizar calendário',form('clock',str('Era','era',w.era,false)+w.seasons.map((v,i)=>row(str('Estação '+(i+1),'s'+i,v)+w.months.slice(i*3,i*3+3).map((m,j)=>str('Mês '+(i*3+j+1),'m'+(i*3+j),m)).join(''))).join(''),'Salvar calendário')):''
 const agenda=current.map(x=>`<div class="calentry">${dot(kind(x))}<span>${E(x.title)}</span>${gm&&x.id?btn('Excluir',x.holiday?'delHoliday':'delEvent',x.id):''}</div>`).join('')
 const festival=current.filter(x=>x.holiday).map(x=>more('Editar feriado',form('holiday','<input type="hidden" name="hid" value="'+E(x.id)+'">'+str('Nome','title',x.title)+num('Dia','d',x.day%30+1,1,30)+sel('Mês','m',w.months.map((m,i)=>[i,m]),Math.floor(x.day/30)%12),'Salvar'))).join('')
 const create=gm?festival+more('+ Evento',form('event',str('Título','title','',false)+sel('Prazo de missão','quest',[['','Nenhuma'],...qs.map(q=>[q.id,q.title])])+check('Somente mestre','secret')+check('Feriado anual','annual'),'Adicionar')):''
 const controls=left?btn('Continuar · '+left+(left===1?' dia':' dias'),'continue','','lit')+btn('Parar aqui','stop'):
 day===w.day?btn('Definir data','panel','date',panel==='date'?'lit':'')+btn('Avançar tempo','panel','time',panel==='time'?'lit':''):
 btn('Hoje','today')+(day>w.day?btn('Avançar até a data selecionada','jump','','lit'):btn('Definir data','panel','date',panel==='date'?'lit':''))
 return `<div class="calnow">${controls}</div>
 ${panel==='date'?form('setDate',dates(day),'Aplicar data'):panel==='time'?form('advance',num('Período','n',1,1,36000)+sel('Unidade','unit',[[1,'Dias'],[7,'Semanas']]),'Avançar'):''}
 <div class="almanac"><div><div class="monthnav season${s}">${btn('‹','month',-30)}<div><small>${E(w.seasons[s])} · Ano ${Math.floor(day/360)+1} ${E(w.era)}</small>${head(w.months[base/30%12])}</div>${btn('›','month',30)}</div>
 <div class="days">${Array.from({length:30},(_,i)=>cell(i)).join('')}</div>
 <div class="calkey">${[['story','Evento'],['holiday','Feriado'],['mission','Missão'],['debt','Vencimento'],['training','Recrutamento'],['sale','Venda'],...(gm?[['reserved','Reservado']]:[])].map(([k,t])=>'<span>'+dot(k)+t+'</span>').join('')}</div></div>
 ${agenda||gm?`<aside>${agenda?`<div class="calentries">${agenda}</div>`:''}${create}</aside>`:''}</div>${settings}`
}
function advance(n){
 let w=W(),from=w.day,end=from+n;w.day=day=Math.min(end,w.orgs.length?from+36000:end,...w.events.filter(x=>x.secret&&(!x.quest||missions().some(q=>q.id===x.quest))&&x.day>w.day).map(x=>x.day),...events().filter(x=>x.day>w.day&&!x.done).map(x=>x.day));left=end-day
 notice=[month28(from,day),!gm&&w.events.some(x=>x.day===day&&x.secret)?'Consulte o mestre.':''].filter(Boolean).join(' · ')
}
const money=b=>moneyText(coinSplit(BigInt(b))),balance=p=>coinTotal(coinsOf(p)),units=(t,n,v,min=0)=>num(t,n,v,min).replace('type="number"','type="number" step="0.0001"'),bronze=v=>Math.round(v*10000)
const due=l=>l.sum+(bankDay44()>l.day?Math.round(l.sum*l.fine/100):0)
const picker=()=>gm?sel('Personagem','who',people().map(p=>[p.marketId,p.name]),pid):head(name(pid))

function cash40(w,n){
 if(!Number.isSafeInteger(n)||n<0)throw Error('Confira o saldo do Banco Real.')
 w.bank.cash=n
 const o=w.orgs.find(v=>v.preset27===9)
 if(o){o.gold=Math.floor(n/10000);o.change39=n%10000}
}
function sync40(o){
 if(o?.preset27===9)cash40(W(),o.gold*10000+(o.change39||0))
}
let mode40='player',target40=''
const lender40=()=>W().orgs.find(bank38)
const borrower40=l=>l.org40?(org(l.org40)?.title||l.title40):name(l.pid)
const active40=o=>W().bank.loans.filter(l=>!l.paid&&l.org40===o.id)
function loans40(o){
 const b=W().bank,ls=active40(o),history=b.history.filter(h=>h.org40===o.id).reverse()
 return ls.map(l=>`<section class="debt40${wLate(l)?' late40':''}"><small>${frozen44()?'Prazo suspenso':(wLate(l)?'Em atraso · Crédito bloqueado':l.day===W().day?'Vence hoje':'Vencimento')+' · '+E(date(l.day))}</small>
 ${head(coins39(due(l)))}<div>${E(coins39(l.amount))} · Juros ${l.rate}% · Multa ${l.fine}%</div>
 ${!frozen44()&&W().day>=l.day&&allowed28(o,'vault')&&!mourning39(o)?btn('Quitar pela tesouraria','orgPay40',l.id,'lit'):''}</section>`).join('')+
 (!ls.length?'<p>Sem dívida em aberto.</p>':'')+
 (history.length?more('Extrato de crédito',history.map(h=>row(E(date(h.day)+' · '+h.msg))).join('')):'')
}
function orgDesk40(){
 const all=W().orgs.filter(o=>!bank38(o)).sort((x,y)=>x.title.localeCompare(y.title,'pt-BR'))
 if(!all.length)return box('Cadastre uma organização para conceder crédito.')
 const o=find(all,target40)||all[0]
 target40=o.id
 const grant=!active40(o).some(wLate)&&!mourning39(o)&&!mourning39(lender40())
 return box(sel('Organização','borrower40',all.map(x=>[x.id,x.title]),o.id)+
 `<div class="borrow40">${insignia(o)}<div><small>Tesouraria</small>${head(funds39(o))}</div></div>`+
 (grant?form('issue40',hidden39('target40',o.id)+units('Valor em ouro','amount',1000,.0001)+units('Juros (%)','rate',10)+units('Multa (%)','fine',5)+row('Vencimento')+dates(W().day+30)+'<output id="total40"></output>','Conceder empréstimo'):'') )+head('Contratos')+loans40(o)
}
function bank(){
 const w=W(),b=w.bank,admin=gm&&mode40==='org'
 const open=b.loans.filter(l=>!l.paid)
 return (gm?row(btn('Personagens','mode40','player',admin?'':'lit')+btn('Organizações','mode40','org',admin?'lit':'')):'')+
 `<div class="columns"><div><img class="bank" alt="" src="${E(b.pic||'assets/images/bank.webp')}">${head(b.title)}
 ${frozen44()?'<div class="bankPause44">'+black44+'<p>Vencimentos suspensos · Saques disponíveis</p></div>':''}
 ${gm?box('<small>Caixa disponível</small>'+head(coins39(b.cash))+(frozen44()?'':more('Editar banco',form('bank',str('Nome','title',b.title)+units('Caixa em ouro','cash',b.cash/10000)+photo('Nova imagem'),'Salvar')))+
 more('Contratos abertos · '+open.length,open.sort((a,b)=>a.day-b.day).map(l=>row(btn(borrower40(l),'contract40',l.id)+E(deadline44(l)+' · '+coins39(due(l)))+(wLate(l)?' • Em atraso':''))).join('')||'Nenhum')):''}</div>
 <div>${admin?orgDesk40():personal40()}</div></div>`
}
function terms40(f){
 const amount=bronze(f.amount),rate=+f.rate,fine=+f.fine,d=parse(f)
 const sum=amount+Math.round(amount*rate/100)
 if(!Number.isSafeInteger(amount)||amount<1||![rate,fine].every(v=>Number.isFinite(v)&&v>=0)||!Number.isSafeInteger(d)||d<=W().day||!Number.isSafeInteger(sum+Math.round(sum*fine/100)))fail('Confira o valor, os juros, a multa e o vencimento.')
 return {amount,sum,day:d,rate,fine}
}
function preview40(form){
 const out=form.querySelector('output')
 try{
 const t=terms40(Object.fromEntries(new FormData(form)))
 out.textContent=t.amount>W().bank.cash?'Caixa insuficiente.':'Total no vencimento · '+coins39(t.sum)
 }catch{out.textContent='Confira os valores e a data.'}
}
function book40(o,msg){
 const w=W(),b=w.bank
 b.history.push({day:w.day,org40:o.id,msg})
 record(o,b.title+' · '+msg)
 const bankOrg=lender40()
 if(bankOrg)record(bankOrg,o.title+' · '+msg)
}
async function issue40(f){
 const w=W(),b=w.bank,o=org(f.target40),t=terms40(f)
 if(!gm||!o||bank38(o)||mourning39(o)||mourning39(lender40())||active40(o).some(wLate))fail('Crédito indisponível.')
 if(t.amount>b.cash)fail('Caixa insuficiente.')
 if(!await openSiteDialog({title:'Conceder empréstimo?',message:o.title+' · '+coins39(t.amount)+' · Total de '+coins39(t.sum)+' em '+date(t.day),confirm:true,okText:'Conceder'}))return
 putFunds39(o,treasury39(o)+BigInt(t.amount))
 cash40(w,b.cash-t.amount)
 b.loans.push({...t,id:id(),org40:o.id,title40:o.title,issued40:w.day})
 notice='Crédito recebido · '+coins39(t.amount)
 book40(o,notice+' · Vencimento em '+date(t.day)+' · '+coins39(t.sum))
}
async function pay40(l){
 const w=W(),o=org(l?.org40)
 if(frozen44()||!o||!l?.org40||bank38(o)||l.paid||w.day<l.day||mourning39(o)||(!gm&&(o.id!==oid||!visible(o)||!grant28(o,'vault'))))fail('Contrato indisponível.')
 const value=due(l)
 if(treasury39(o)<BigInt(value))fail('Tesouraria insuficiente para a quitação integral.')
 if(!await openSiteDialog({title:'Quitar empréstimo?',message:o.title+' · '+coins39(value),confirm:true,okText:'Quitar'}))return
 cash40(w,w.bank.cash+value)
 putFunds39(o,treasury39(o)-BigInt(value))
 l.paid=true;l.paidDay40=w.day;l.total40=value
 notice='Empréstimo quitado · '+coins39(value)
 book40(o,notice)
}

function personal40(){
 const b=W().bank,p=person(pid),ls=b.loans.filter(l=>!l.org40&&l.pid===pid&&!l.paid)
 return p?box(picker()+row('Mochila · '+E(money(balance(p))))+head('Depósito · '+money(find(b.accounts,pid)?.sum||0))+form('move',sel('Operação','op',frozen44()?[[-1,'Sacar']]:[[1,'Depositar'],[-1,'Sacar']])+num('Ouro','g',0)+num('Prata','s',0)+num('Bronze','b',0),'Confirmar'))+head('Empréstimos')+
 (ls.map(l=>box(head(money(due(l)))+E(money(l.amount)+' + '+l.rate+'% · multa de '+l.fine+'%')+row(frozen44()?'Prazo suspenso':'Vence em '+E(date(l.day)))+(wLate(l)?'<strong>Em atraso · Crédito bloqueado</strong>'+row(l.hunt?'Caçado por mercenários':'')+(gm&&!frozen44()?btn(l.hunt?'Encerrar caçada':'Iniciar caçada','hunt',l.id):''):'')+(!frozen44()&&W().day>=l.day?btn('Quitar pela mochila','pay',l.id):''))).join('')||'<p>Sem dívida.</p>')+
 (gm&&!mourning39(lender40())&&!ls.some(wLate)?more('Conceder empréstimo',form('loan',units('Valor em ouro','amount',10,0.0001)+units('Juros (%)','rate',10)+units('Multa (%)','fine',5)+row('Vencimento')+dates(W().day+30)+'<output id="total40"></output>','Conceder')):'')+
 more('Extrato',b.history.filter(x=>x.pid===pid).slice().reverse().map(x=>row(E(date(x.day)+' · '+x.msg))).join('')||'Sem movimentações.'):'Crie uma ficha para abrir uma conta.'
}
function wLate(l){return !l.paid&&l.day<bankDay44()}

const org=k=>find(W().orgs,k),visible=o=>gm||!o.secret,member=(o,k)=>o.members.find(m=>m.pid===k),insignia=o=>o.pic?`<img class="crest" src="${E(o.pic)}" alt="">`:'<img class="crest" src="assets/images/menu_organizacoes.png" alt="">'
const active=o=>!!o&&!!coalition42(W().war,o.id)
let orgPage='about',scope='all',query=''
const requests=o=>(o.requests||[]).filter(k=>person(k)&&!member(o,k))
const conflict=(o,k)=>o.conflicts.some(z=>org(z)?.members.some(m=>m.pid===k&&!m.spy))
const record=(o,msg,secret=false)=>{(o.records??=[]).unshift({day:W().day,msg,...(secret?{secret:true}:{})})}
const records43=o=>(o.records||[]).filter(r=>gm||!r.secret)
const atWar=o=>active(o)&&(gm||!W().war.secret)
const houses27=[
['Igreja da Luz','Ordem religiosa','Catedral da Aurora','Abriga peregrinos, cura viajantes e guarda as relíquias dos primeiros tempos.','Pontífice|Cardeal|Arcebispo|Bispo|Sacerdote','Aurélio IV|Serafina Vale|Frei Bento|Liora Alva|Téo'],
['Coroa Real','Monarquia','Palácio das Escarpas','Da fortaleza sobre o rio, a corte rege as províncias e recebe os emissários do reino.','Rei ou Rainha|Regente|Chanceler|Condestável|Arauto','Isadora II|Otávio Lume|Naíra Vilar|Garran|Rui Trigo'],
['Conselho dos Nobres','Conselho','Solar dos Cisnes','As casas antigas se reúnem à margem do lago para arbitrar disputas de terra e sucessão.','Duque ou Duquesa|Marquês ou Marquesa|Conde ou Condessa|Visconde ou Viscondessa|Barão ou Baronesa','Valério Nival|Odara de Lys|Gaspar Veiga|Helena Mora|Bela Aris'],
['Liga dos Mercadores','Liga comercial','Porto das Sete Velas','Controla os armazéns do porto e mantém rotas comerciais entre as cidades livres.','Decano dos Mercadores|Mestre Mercador|Guardião|Oficial|Aprendiz','Samir Qadir|Borin Cobre|Mei Lan|Iara Ruiva|Élio'],
['Guilda dos Aventureiros','Guilda','Refúgio dos Pinheiros','Ponto de encontro para quem procura trabalho, companhia e mapas de terras esquecidas.','Mestre da Guilda|Capitão|Guia|Veterano|Recruta','Dorin Machado|Mara Vento|Lyss|Gorun|Nilo'],
['Irmandade das Sombras','Sociedade clandestina','Galerias do Véu','Seus agentes negociam segredos nas passagens sob a cidade velha.','Mestre da Irmandade|Tenente|Agente|Informante|Noviço','Rask|Véspera|Névar|Sira|Talin'],
['Ordem dos Cavaleiros','Ordem militar','Fortaleza da Vigília','Juramentados à proteção das estradas, os cavaleiros mantêm postos nas fronteiras do reino.','Marechal|Capitão|Comandante|Cavaleiro|Escudeiro','Aldren|Thorgal|Amara Sol|Cedric|Brina'],
['Academia Arcana','Academia','Torres do Firmamento','Acolhe estudiosos da magia e conserva o maior arquivo de saber arcano das montanhas.','Reitor|Decano|Mestre|Licenciado|Aprendiz','Erasmo Orbe|Vanya|Malik|Iris Dourada|Elian'],
['Companhia dos Mercenários','Companhia','Acampamento da Brasa','Uma companhia itinerante que aceita contratos de escolta e proteção de fronteiras.','Capitão-General|Capitão|Tenente|Sargento|Soldado','Brakk|Tara Rocha|Silas|Yara Cinza|Rurik'],
['Banco Real','Instituição financeira','Casa da Moeda','Guarda os depósitos dos viajantes e administra os contratos de crédito do reino.','Mestre da Moeda|Tesoureiro-Mor|Cambista|Escrivão|Aprendiz','Augusto Vell|Dália Jade|Baldur|Tobias|Lina']
]
const slot29=(i,t)=>[4,5].includes(i)&&t<2?1-t:t
const art27=(type,n)=>'assets/images/guild27_'+type+n+'.webp'
const npc27=k=>k?.startsWith('npc:')?find(state.journal?.npcs||[],k.slice(4)):null
const identity=k=>npc27(k)||person(k)
const face=k=>{const x=identity(k);return x?(npc27(k)?beastImage(x):safeArt(x.photo)||racePortrait(x.race,x.sex)):art27('crest',11)}
const avatar=k=>`<img class="face27" alt="" src="${E(face(k))}">`
const top=o=>o.ranks.length-1
const parent27=(o,i)=>i===top(o)?null:Number.isInteger(o.bosses?.[i])&&o.bosses[i]>i&&o.bosses[i]<=top(o)?o.bosses[i]:i+1
const roster=o=>o.members.filter(m=>identity(m.pid))
const atRank=(o,i)=>roster(o).filter(m=>m.rank===i)
const chief=o=>atRank(o,top(o))[0]
const lead=o=>chief(o)?name(chief(o).pid):'Cargo vago'
const background=(o)=>`<img class="hall27" src="${E(o.hall||art27('hall',4))}" alt="">`
const existing27=i=>W().orgs.find(o=>o.preset27===i||o.title.trim().toLowerCase()===houses27[i][0].toLowerCase())
// Profiles are tied to the original journal ID, never to the member's current rank.
const feminine30={'Guardião':'Guardiã','Mestre da Guilda':'Mestra da Guilda','Capitão':'Capitã','Escudeiro':'Escudeira','Cavaleiro':'Cavaleira','Mestre':'Mestra','Reitor':'Reitora','Licenciado':'Licenciada','Tesoureiro-Mor':'Tesoureira-Mor','Escrivão':'Escrivã','Sacerdote':'Sacerdotisa','Bispo':'Bispa','Decano':'Decana','Veterano':'Veterana','Noviço':'Noviça','Rei ou Rainha':'Rainha','Duque ou Duquesa':'Duquesa','Marquês ou Marquesa':'Marquesa','Conde ou Condessa':'Condessa','Visconde ou Viscondessa':'Viscondessa','Barão ou Baronesa':'Baronesa'}
const male30={'Rei ou Rainha':'Rei','Duque ou Duquesa':'Duque','Marquês ou Marquesa':'Marquês','Conde ou Condessa':'Conde','Visconde ou Viscondessa':'Visconde','Barão ou Baronesa':'Barão'}
function rankTitle30(rank,k){
 const person=identity(k)
 const sex=person?.sex
 if(sex)return (/^f/i.test(sex)?feminine30:male30)[rank]||rank
 if(!/^npc:guild27-\d-\d$/.test(k))return rank
 const [,h,t]=k.split('-')
 return (['01010','10101','01011','00110','10100','10010','00101','01010','01010','01001'][+h]?.[+t]==='1'?feminine30:male30)[rank]||rank
}
const build30=(style,level,hp,mp,ca,armor,weapon,dice,skills=[],shield='',spells=[])=>({style,level,hp,mp,ca,armor,weapon,dice,skills,shield,spells})
const cleric30=(lv,hp,mp,ca,heal)=>({...build30('Curandeiro',lv,hp,mp,ca,'Vestes do Arcanista'),heal})
const mage30=(lv,hp,mp,ca,spells,skills=[])=>build30('Arcanista',lv,hp,mp,ca,lv>8?'Manto do Estudioso':'Vestes do Arcanista','',null,skills,'',spells)
const knight30=(lv,hp,mp,ca,armor,shield,dice,skills)=>build30('Cavaleiro',lv,hp,mp,ca,armor,lv>=10?'Espada de Aço Temperado':'Espada',dice,skills,shield)
const roster30=[
 [
 cleric30(17,131,105,14,[[2,50],[2,20],[2,10]]),
 cleric30(14,108,85,13,[[3,20],[2,12],[2,8]]),
 cleric30(11,86,68,12,[[2,20],[2,10],[2,6]]),
 cleric30(8,66,46,11,[[2,12],[2,8],[1,10]]),
 cleric30(4,37,26,10,[[2,8],[1,10],[1,6]])
 ],
 [
 build30('Espadachim',14,156,52,13,'Armadura do Colosso','Espada de Aço Temperado',[3,12],['Golpe Poderoso','Postura Defensiva']),
 21,19,
 build30('Guerreiro',12,142,44,12,'Couraça do Guardião','Espada de Aço Temperado',[2,10],['Contra-ataque','Postura Defensiva'],'Escudo de Ferro'),
 16
 ],
 [24,18,23,17,15],
 [
 build30('Espadachim',5,45,14,11,'Couro Reforçado','Cimitarra',[1,6],['Esquiva']),
 20,
 build30('Guarda',8,84,25,11,'Armadura de Escamas','Espada',[2,6],['Postura Defensiva','Golpe Poderoso'],'Escudo de Ferro'),
 17,13
 ],
 [
 build30('Guerreiro',12,135,45,12,'Couraça do Guardião','Machado de Guerra',[2,10],['Golpe Poderoso','Segundo Fôlego']),
 build30('Espadachim',10,111,36,12,'Armadura de Escamas','Cimitarra',[2,8],['Esquiva','Contra-ataque']),
 build30('Arqueiro',7,70,26,12,'Couro Reforçado','Arco Recurvo',[1,10],['Tiro Preciso','Tiro Perfurante']),
 build30('Guerreiro',9,105,31,11,'Armadura de Placas','Martelo',[2,8],['Golpe Brutal']),
 build30('Guerreiro',2,24,7,10,'Gibão de Couro','Espada',[1,4])
 ],
 [
 build30('Ladino',15,124,56,14,'Traje do Predador','Adaga Serrilhada',[2,8],['Ataque Furtivo','Golpe Venenoso','Esquiva']),
 build30('Ladino',13,111,48,13,'Traje do Predador','Adaga Serrilhada',[2,6],['Emboscada','Esquiva','Golpe Venenoso']),
 build30('Ladino',8,71,28,12,'Couro Reforçado','Adaga',[1,8],['Ataque Furtivo','Esquiva']),
 15,13
 ],
 [
 knight30(18,230,74,13,'Armadura do Colosso','Bastião do Rei',[3,12],['Golpe Poderoso','Contra-ataque','Postura Defensiva']),
 knight30(15,188,58,13,'Armadura Negra','Escudo da Sentinela',[3,10],['Golpe Poderoso','Contra-ataque']),
 knight30(12,153,46,12,'Armadura de Placas','Escudo da Sentinela',[2,12],['Postura Defensiva','Golpe Poderoso']),
 knight30(9,107,35,12,'Armadura de Escamas','Escudo de Ferro',[2,8],['Contra-ataque']),
 knight30(4,49,16,11,'Cota de Malha','Escudo de Madeira',[1,8],['Postura Defensiva'])
 ],
 [
 mage30(18,143,132,14,['Míssil Arcano','Lança de Gelo','Escudo Protetor','Fonte de Mana'],['Escudo Arcano']),
 mage30(14,113,104,13,['Faísca Elétrica','Rajada de Vento','Bênção Espiritual'],['Recuperação Arcana']),
 mage30(12,94,79,12,['Pedra Cortante','Jato de Água','Escudo Protetor']),
 mage30(8,61,48,11,['Espinho Natural','Toque Restaurador','Bênção Espiritual']),
 mage30(3,26,19,10,['Chama Fugaz','Escudo Protetor'])
 ],
 [
 build30('Bárbaro',17,211,67,13,'Armadura Negra','Machado de Guerra',[3,12],['Golpe Brutal','Fúria','Segundo Fôlego']),
 build30('Guerreiro',14,168,51,13,'Armadura de Placas','Lança de Guerra',[3,10],['Golpe Poderoso','Postura Defensiva']),
 build30('Arqueiro',11,116,40,12,'Couro Reforçado','Besta Reforçada',[2,10],['Tiro Preciso','Tiro Perfurante']),
 build30('Espadachim',8,91,27,11,'Armadura de Escamas','Cimitarra',[2,8],['Esquiva','Contra-ataque']),
 build30('Guerreiro',4,43,13,11,'Cota de Malha','Maça',[1,6],['Golpe Poderoso'])
 ],
 [22,18,20,15,12]
]
function profile30(i,t){
 const a=roster30[i][t]
 if(typeof a==='number')return {hp:a,npcRole:'civil'}
 const {level,hp,mp,ca,style}=a,main=13+Math.floor(level/2),minor=10+Math.floor(level/4)
 const agile=['Arqueiro','Ladino'].includes(style),magic=style==='Arcanista',healer=!!a.heal
 const attrs=healer?[10,minor,minor,minor,main,15]:magic?[9,minor,minor,main,minor+2,12]:agile?[minor,main,minor,13,14,11]:[main,minor,main-2,10,12,12]
 const equipment=[],learnedSkills=[],learnedSpells=[]
 for(const key of [a.weapon,a.armor,a.shield,i===1&&t===0?'Coroa dourada':null,magic?'Grimório Rúnico':null].filter(Boolean)){
  const item=cloneItem(BAG_BASIC_MODELS.find(m=>m.name===key))
  item.id=id();item.arenaGear=true
  if(key===a.weapon){
   item.damage={[a.dice[1]]:a.dice[0]}
   item.attribute=agile?'Destreza':'Força'
   item.hit=Math.ceil(level*.55)
   item.description=''
   item.rarity=level>=14?'Épico':level>=9?'Raro':level>=5?'Incomum':'Comum'
   if(i===1&&t===0)item.name='Espada da Coroa'
  }
  tidy87(item)
  equipment.push(item)
 }
 function copy(n,spell=false){
  const catalog=spell?SPELL_LIBRARY:SKILL_LIBRARY
  const source=catalog.find(x=>x.name===n)
  const power=spell?beastTuneSpell(source,level):beastTuneSkill(source,level)
  power.id=id()
  ;(spell?learnedSpells:learnedSkills).push(power)
  return power
 }
 for(const skill of a.skills)copy(skill)
 for(const spell of a.spells){
  const p=copy(spell,true),e=p.base.effects[0]
  if(e.kind==='Bônus de atributo/estatística')e.amount=beastSkillTier(level).bonus
  if(['Restaurar PV','Restaurar PM'].includes(e.kind))e.dice={...skillDice(),...beastSkillTier(level).heal}
 }
 if(healer){
  for(const [j,n] of ['Cura Divina','Imposição das Mãos','Toque Restaurador'].entries()){
   const p=copy(n,j===2),[amount,sides]=a.heal[j]
   p.description='Recupera pontos de vida.'
   Object.assign(p.base,{costType:'PM',cost:[Math.ceil(level*.85),Math.ceil(level*.45),Math.ceil(level*.2)][j],cooldown:[5,2,0][j],cooldownUnit:'Turnos'})
   p.base.effects[0].dice={...skillDice(),[sides]:amount}
  }
 }
 return {npcRole:'fighter',level,balanceLevel:level,hp,mp,ca,attrs,initiative:Math.floor((attrs[1]-10)/2),movement:agile?12:9,equipment,learnedSkills,learnedSpells,attacks:[]}
}
function kit30(n){
 if(n.npcRole!=='fighter')return ''
 const item=(img,title,detail)=>`<div>${img?'<img alt="" src="'+E(img)+'">':''}<span><b>${E(title)}</b><small>${E(detail)}</small></span></div>`
 const gear=(n.equipment||[]).filter(v=>v.arenaGear).map(v=>item(itemArt(v),itemName813(v),v.category==='Armas'&&v.basicAttack!==false?diceText(v.damage):v.ca?'CA +'+v.ca:v.rarity))
 const powers=[...(n.learnedSkills||[]).map(p=>[p,skillImage(p)]),...(n.learnedSpells||[]).map(p=>[p,spellImage(p)])].map(([p,img])=>{
  const q=skillCurrent(p,n),e=q.effects?.[0]
  const value=e?.dice&&diceText(e.dice)
  return item(img,p.name,[value&&value!=='0'?(e.kind==='Restaurar PV'?'Cura ':'')+value:'',q.cost?q.cost+' '+q.costType:'',q.cooldown?clockText(q.cooldown,q.cooldownUnit):'Sem recarga'].filter(Boolean).join(' · '))
 })
 const attacks=(n.attacks||[]).map(a=>item('',a.name,diceText(a.dice)))
 if(!gear.length&&!powers.length&&!attacks.length)return ''
 return '<div class="kit30">'+[...gear,...attacks,...powers].join('')+'</div>'
}
function tagline30(i,t){
 const a=roster30[i][t]
 return typeof a==='number'?'Indefeso':(a.heal?'Cura':a.style)+' · Nv. '+a.level
}

function template27(i){
 const [title,type,land,desc,r]=houses27[i]
 return {id:id(),title:i===9?W().bank.title:title,type,land,desc,ranks:r.split('|').reverse(),command:2,bosses:[2,3,4,4,null],members:[],pic:art27('crest',i),hall:art27('hall',i),preset27:i,gold:i===9?Math.floor(W().bank.cash/10000):(money38[i]??10000),change39:i===9?W().bank.cash%10000:0,income:income38[i]??3000,count:(troops38[i]||[]).reduce((a,b)=>a+b,0),conflicts:[],secret:false}
}
function adopt27(i){
 if(existing27(i))return
 const o=template27(i),now=new Date().toISOString(),j=journalData()
 houses27[i][5].split('|').forEach((n,t)=>{
 const uid='guild27-'+i+'-'+slot29(i,t)
 let x=find(j.npcs,uid)
 if(!x){
 x={...blankBeast(''),id:uid,name:n,image:art27('person',5*i+slot29(i,t)),...profile30(i,t),description:o.type+' · '+o.land,created:now,updated:now}
 j.npcs.push(x)
 }
 if(!lost44('npc:'+uid))o.members.push({pid:'npc:'+uid,rank:4-t,spy:false})
 })
 if(!bank38(o))quarter38(o)
 W().orgs.push(o)
 return o
}
const icon27=k=>k==='store39'?`<img class="gicon31" src="${TREASURE_ASSETS.bau_6}" alt="" draggable="false">`:`<img class="gicon31" src="assets/images/ui31_${k}.webp" alt="" draggable="false">`
const iconBtn=(t,k,a,v,lit=false)=>`<button type="button" data-r="${a}" data-k="${E(v)}" class="nav27 ${lit?'lit':''}">${icon27(k)}${E(t)}</button>`
let zoom27=1,expanded27=new Set(),focus27='',chosen27='',preview27=-1
function catalog27(){
 const cards=houses27.map(([title,type,land],i)=>`<button type="button" class="house landscape27" data-r="preview27" data-k="${i}"><img class="hall27" src="${art27('hall',i)}" alt=""><img class="crest" src="${art27('crest',i)}" alt=""><span><small>${existing27(i)?'Na campanha':E(type)}</small><strong>${E(title)}</strong></span></button>`).join('')
 const back=btn('‹ Organizações','catalogBack')
 if(preview27<0)return row(back+btn('Copiar todos os disponíveis','all27','','lit'))+'<div class="houses">'+cards+'</div>'
 const i=preview27,o=template27(i),old=existing27(i)
 return row(btn('‹ Modelos','catalog27')+(old?btn('Abrir organização','org',old.id):btn('Copiar para a campanha','copy27',i,'lit')))+banner27(o)+`<div class="roster27">${houses27[i][5].split('|').map((n,t)=>`<div><img class="face27" src="${art27('person',i*5+slot29(i,t))}" alt=""><strong>${E(n)}</strong><small>${E(rankTitle30(o.ranks[4-t],'npc:guild27-'+i+'-'+slot29(i,t)))}</small><small class="tag30">${E(tagline30(i,t))}</small></div>`).join('')}</div>`
}
function banner27(o){
 return `<div class="banner27">${background(o)}${insignia(o)}<div><small>${E(o.type)}${o.secret?' · Secreta':''}</small>${head(o.land||o.title)}<p>${E(o.desc||'')}</p></div></div>`
}

function profile27(o,k,tree=false){
 const m=member(o,k)
 if(!m||!identity(k))return ''
 return `<button type="button" class="profile27 ${tree?'node27':''} ${m.rank===top(o)?'chief27':''}" data-r="profile27" data-k="${E(k)}">${avatar(k)}<strong>${E(name(k))}</strong><small>${E(rankTitle30(o.ranks[m.rank],k))}</small></button>`
}
function chart27(o){
 const branch=i=>{
 const a=atRank(o,i),kids=o.ranks.map((_,r)=>r).filter(r=>parent27(o,r)===i)
 let card
 if(mourning39(o)&&!a.length&&i===top(o))card=`<button type="button" class="profile27 node27 emptyCrown44" data-r="heirs44" ${gm?'':'disabled'}>${crown44}<strong>${E(o.ranks[i])}</strong><small>${gm?'Nomear sucessor':'Cargo vago'}</small></button>`
 else if(!a.length)card=`<button type="button" class="profile27 node27" data-r="vacancy27" data-k="${i}" ${gm&&!mourning39(o)?'':'disabled'}><span class="face27 vacant27">${gm&&!mourning39(o)?'+':'–'}</span><strong>${E(o.ranks[i])}</strong><small>Cargo vago</small></button>`
 else if(a.length===1)card=profile27(o,a[0].pid,true)
 else card=`<button type="button" class="profile27 node27" data-r="group27" data-k="${i}"><div class="faces27">${a.slice(0,3).map(m=>avatar(m.pid)).join('')}</div><strong>${E(o.ranks[i])}</strong><small>${a.length} membros ${expanded27.has(i)?'▴':'▾'}</small></button>`+(expanded27.has(i)?'<div class="group27">'+a.map(m=>profile27(o,m.pid)).join('')+'</div>':'')
 return `<li><div>${card}</div>${kids.length?'<ul>'+kids.map(branch).join('')+'</ul>':''}</li>`
 }
 const controls=row(btn('−','zoom27',-1)+btn(Math.round(zoom27*100)+'%','zoom27',0)+btn('+','zoom27',1)+(gm&&!mourning39(o)?btn('Superiores','toggleParents27'):''))
 const parents=gm&&focus27==='parents'?box(form('parents27',o.ranks.slice(0,-1).map((r,i)=>sel('Superior de '+r,'up'+i,o.ranks.map((n,k)=>[k,n]).slice(i+1),parent27(o,i))).join(''),'Salvar hierarquia')):''
 return controls+parents+`<div class="viewport27"><div class="tree27" style="zoom:${zoom27}"><ul>${branch(top(o))}</ul></div></div>`
}
function memberList27(o,pending){
 const members=roster(o).sort((a,b)=>b.rank-a.rank)
 const all=[...people().map(p=>[p.marketId,p.name]),...(state.journal?.npcs||[]).slice().sort(npcSort31).map(n=>['npc:'+n.id,npcName31(n)+' · NPC'])].filter(([k])=>!lost44(k))
 if(gm&&lost44(pid))pid=all[0]?.[0]||''
 const m=member(o,pid)
 const inbox=gm&&pending.length?box(head('Pedidos de entrada')+pending.map(k=>row(btn(name(k),'who',k,k===pid?'lit':'')+btn('Recusar','reject',k))).join('')):''
 const manage=gm&&all.length?box(sel('Personagem ou NPC','who',all,pid)+(conflict(o,pid)?'<p>Há um vínculo incompatível.</p>':'')+
 form('member',sel('Cargo','rank',o.ranks.map((r,i)=>[i,r]),chosen27!==''?+chosen27:m?.rank??0)+check('Permitir infiltração','spy',m?.spy),m?'Salvar cargo':pending.includes(pid)?'Aprovar entrada':'Admitir')+(m?btn('Retirar membro','remove'):'')):''
 return '<div class="'+(gm?'columns':'')+'"><div class="roster27">'+(members.map(a=>profile27(o,a.pid)).join('')||'Sem membros.')+'</div><div>'+inbox+manage+'</div></div>'+(!gm?manage28(o,pending):'')
}
function dossier27(o){
 const k=focus27.slice(5),x=identity(k),m=member(o,k)
 if(!x||!m)return ''
 const npc=npc27(k)
 return box(row(btn('‹ Voltar','dismiss27')+head(rankTitle30(o.ranks[m.rank],k)))+`<div class="bio27">${avatar(k)}<div>${head(name(k))}${E(npc?npc.npcRole==='civil'?'Indefeso':(npc.learnedSkills?.length||npc.learnedSpells?.length)&&[...npc.learnedSkills,...npc.learnedSpells].every(p=>p.base?.effects?.every(e=>e.kind==='Restaurar PV'))?'Curandeiro':'Combatente':[x.race,x.class].filter(Boolean).join(' · '))}${row('Nível '+E(x.level||1)+' · PV '+E(x.hp??0)+' · PM '+E(x.mp??0))}<p>${E(x.description||'')}</p>${!mourning39(o)&&rule28(o,m.rank).rights.includes('command')?'Comando autorizado':''}${gm&&m.spy?' · Infiltrado':''}</div></div>`+(npc?kit30(npc):'')+(gm&&!mourning39(o)?row(btn('Gerenciar cargo','who',k)+(npc?iconBtn('Editar NPC','edit','npc27',k):'')):''))
}
let pan27=null
dlg.addEventListener('pointerdown',e=>{
 const view=e.target.closest('.viewport27')
 if(!view||e.pointerType==='touch'||e.button!==0||e.target.closest('button'))return
 pan27={view,x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop};view.setPointerCapture(e.pointerId)
})
dlg.addEventListener('pointermove',e=>{if(pan27){pan27.view.scrollLeft=pan27.x-e.clientX;pan27.view.scrollTop=pan27.y-e.clientY}})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])dlg.addEventListener(ev,()=>pan27=null)


const rights28={withdraw39:'Retirar do Armazém',admit:'Admitir',expel:'Expulsar',promote:'Promover',demote:'Rebaixar',vault:'Tesouraria',recruit:'Recrutar',command:'Comandar tropas',diplomacy:'Diplomacia',declare:'Declarar guerra'}
const wages28=[10,20,40,70,100]
const revenue28=['Dízimos e doações','Impostos','Tributos e propriedades','Comércio','Contratos','Atividades clandestinas','Financiamento real','Ensino e pesquisas','Contratos militares','Serviços financeiros']
const rule28=(o,i)=>o.policies?.[i]||{pay:wages28[o.ranks.length===1?4:Math.round(i*4/top(o))],rights:Object.keys(rights28).filter(k=>k==='command'?i>=o.command:i===top(o))}
const actor28=()=>c()?.marketId
function grant28(o,key,who=actor28()){
 const m=o&&member(o,who)
 return !mourning39(o)&&!!m&&!!person(who)&&rule28(o,m.rank).rights.includes(key)
}
const allowed28=(o,key)=>!mourning39(o)&&(gm||grant28(o,key))
const num28=v=>{if(!Number.isSafeInteger(+v)||v===''||+v<0||+v>999999999)fail('Confira os valores em ouro.');return +v}
const funds28=v=>{if(!Number.isSafeInteger(v)||v<0)fail('Saldo insuficiente ou fora do limite.');return v}
const gold28=n=>n.toLocaleString('pt-BR')+' ouros'

// Quartel • os índices seguem a ordem da Biblioteca de Batalhões.
const troops38=[
 [40,20,0,20,0,20],[40,20,20,15,0,5],[40,15,15,25,0,5],
 [40,25,0,25,0,10],[40,25,10,10,10,5],[35,40,5,10,10,0],
 [35,15,25,20,0,5],[35,20,0,15,25,5],[45,25,15,10,0,5]
]
const money38=[11000,13600,13800,14000,12800,14850,12650,10350,14550]
const income38=[4070,3820,3820,3720,3970,3670,3970,4420,3670]
const defaults38=war37.models()
const bank38=o=>o?.preset27===9
const key38=i=>'base-'+i
function catalog38(){
 const list=defaults38.map((m,i)=>({key:key38(i),m}))
 for(const m of state.contentLibraries?.battalions||[]){
  const i=Number.isInteger(m.origin38)?m.origin38:defaults38.findIndex(d=>d.name===m.name&&d.category===m.category)
  if(list[i]&&list[i].m===defaults38[i])list[i]={key:key38(i),m}
  else list.push({key:'lib-'+m.id,m})
 }
 return list
}
window.originBattalion38=uid=>catalog38().findIndex(x=>x.m.id===uid)
window.battalionInUse38=uid=>{
 const key='lib-'+uid
 return W().orgs.some(o=>o.quarter38?.stock.some(x=>x.key===key&&x.n>0)||o.quarter38?.jobs.some(j=>j.key===key&&!j.done))||
 !!W().war?.sides.some(x=>x.cards.some(r=>r.key===key))
}
const sum38=a=>a.reduce((t,x)=>t+x.n,0)
function quarter38(o){
 if(!o.quarter38){
  const quantities=troops38[o.preset27]||[o.count||0]
  const stock=quantities.map((n,i)=>({key:key38(i),n})).filter(r=>r.n)
  o.quarter38={stock,jobs:[],blocked:[]}
 }
 return o.quarter38
}
function stock38(o,key,n){
 const q=quarter38(o),r=q.stock.find(s=>s.key===key)
 if(!Number.isSafeInteger(n)||n<0)fail('Confira a reserva.')
 if(r)r.n=n
 else if(n)q.stock.push({key,n})
 q.stock=q.stock.filter(x=>x.n>0)
 o.count=sum38(q.stock)
}
function increase38(o,key,delta){
 const prev=quarter38(o).stock.find(x=>x.key===key)?.n||0
 stock38(o,key,prev+delta)
}
function survivors41(side){
 return side?side.cards.filter(field41).map(x=>({key:x.key,n:living41(x)})):[]
}
function upkeep38(o,side){
 if(bank38(o))return 0
 const costs=new Map(catalog38().map(v=>[v.key,v.m.upkeep]))
 return [...quarter38(o).stock,...survivors41(side)].reduce((v,r)=>v+r.n*(o.upkeep??costs.get(r.key)??10),0)
}
function training38(){
 return W().orgs.flatMap(o=>bank38(o)||mourning39(o)||(!gm&&o.secret)?[]:(o.quarter38?.jobs||[]).map(j=>({
 day:j.day,training:true,done:j.done,secret:!!o.secret,
 title:o.title+' · '+j.label+' × '+j.n+(j.done?' · concluído':' · fim do treinamento')
 })))
}
function settle38(to){
 for(const o of W().orgs){
 if(bank38(o)||mourning39(o)||!o.quarter38)continue
 for(const j of o.quarter38.jobs){
 if(j.done||j.day>to)continue
 increase38(o,j.key,j.n)
 j.done=true
 ;(o.records??=[]).unshift({day:j.day,msg:'Na reserva · '+j.label+' × '+j.n})
 }
 }
}
// Fechar os meses anteriores à entrega sem cobrar manutenção de tropas em treino.
function month28(from,to){
 if(to>from&&Math.floor(to/7)>Math.floor(from/7))shopCycle25(market(),to,from);
 if(to<=from)return payroll38(from,to)
 const deadlines=new Set([to])
 for(const o of W().orgs)if(!mourning39(o))for(const lot of o.warehouse39?.slots||[])if(scheduled39(lot)&&lot.due>from&&lot.due<to)deadlines.add(lot.due)
 for(const o of W().orgs)if(!mourning39(o))for(const j of o.quarter38?.jobs||[])if(!j.done&&j.day>from&&j.day<to)deadlines.add(j.day)
 let info=[]
 for(const t of [...deadlines].sort((a,b)=>a-b)){
 const msg=payroll38(from,t);if(msg)info.push(msg)
 perishSweep24(state,t);settle38(t);sell39(t);from=t
 }
 return info.join(' · ')
}
let chosen38='',filter38='',mode38='reserve'
function room38(o,qty){
 const pending=sum38(quarter38(o).jobs.filter(j=>!j.done))
 const side=force42(o)
 if(qty+pending+(side?side.cards.reduce((n,x)=>n+(x.retired?0:x.initial),0):0)>999999999)fail('A reserva não comporta essa quantidade.')
}
function recruit38(o,f){
 if(!o||bank38(o)||!visible(o)||!allowed28(o,'recruit'))fail('Sem autorização para recrutar.')
 const q=quarter38(o),unit=catalog38().find(v=>v.key===f.unit)
 if(!unit||q.blocked.includes(f.unit))fail('Modelo indisponível para esta organização.')
 const m=unit.m,n=num28(f.n),total=m.cost*n
 if(!n||!Number.isSafeInteger(total)||total>o.gold)fail('Confira a quantidade e o tesouro.')
 room38(o,o.count+n)
 const days=gm?num28(f.days):m.days
 if(days>999999)fail('Prazo inválido.')
 const job={key:unit.key,n,label:m.name,start:W().day,day:W().day+days,done:false,cost:total}
 o.gold-=total
 record(o,'Recrutamento · '+m.name+' × '+n+' · −'+gold28(total))
 q.jobs.push(job)
 if(!days)settle38(W().day)
 return m.name+' × '+n+' · '+(days?'Conclusão em '+date(job.day):'Na reserva')
}
function adjust38(o,f){
 if(!gm||bank38(o))fail('Apenas o mestre.')
 const q=quarter38(o),list=catalog38()
 const unit=list.find(v=>v.key===f.unit)
 if(!unit)fail('Modelo indisponível.')
 const n=num28(f.n),old=q.stock.find(x=>x.key===unit.key)?.n||0
 room38(o,o.count+n-old)
 stock38(o,unit.key,n)
 if(old!==n)record(o,'Ajuste de reserva · '+unit.m.name+' · '+old+' → '+n)
}


function barracks38(o,side){
 const q=quarter38(o),list=catalog38(),jobs=q.jobs.filter(j=>!j.done).sort((a,b)=>a.day-b.day)
 const may=allowed28(o,'recruit'),vault=allowed28(o,'vault'),activeSide=side&&atWar(o)?side:null
 const stock=new Map(q.stock.map(x=>[x.key,x.n]))
 const allowed=({key})=>!q.blocked.includes(key)
 const visibleUnits=list.filter(u=>gm||allowed(u)||stock.has(u.key))
 const categories=[...new Set(visibleUnits.map(u=>u.m.category))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
 if(visibleUnits.length<=7||!categories.includes(filter38))filter38=''
 const units=visibleUnits.filter(u=>!filter38||u.m.category===filter38)
 const filter=visibleUnits.length>7?sel('Categoria','categoryFilter38',[['','Todas as categorias'],...categories.map(c=>[c,c])],filter38):''
 const selected=units.find(u=>u.key===chosen38)||units.find(u=>stock.has(u.key))||units[0]
 chosen38=selected?.key||''
 const header=`<div class="band38">${insignia(o)}<div><small>Reserva</small><b>${o.count}</b></div>${activeSide?`<div><small>Em campo</small><b>${count(activeSide)}</b></div>`:''}<div><small>Em treinamento</small><b>${sum38(jobs)}</b></div>${vault?`<div><small>Tesouro</small><b>${funds39(o)}</b></div>`:''}<div><small>Manutenção mensal</small><b>${gold28(upkeep38(o,activeSide))}</b></div></div>`
 const tabs=row([['reserve','Batalhões'],['queue','Treinamento'+(jobs.length?' · '+jobs.length:'')],...(gm?[['rules','Permissões']]:[])].map(([k,t])=>btn(t,'qm38',k,k===mode38?'lit':'')).join('')+(vault?btn('Tesouraria','orgPage','vault'):''))
 const start=header+tabs
 if(mode38==='rules'&&gm)return start+head('Modelos disponíveis para recrutamento')+
 form('access38','<div class="perm38">'+list.map(u=>`<label><img src="${E(safeArt(u.m.image))}" alt=""><span>${E(u.m.name)}<small>${E(u.m.category)}</small></span><input type="checkbox" name="allow-${E(u.key)}" ${allowed(u)?'checked':''}></label>`).join('')+'</div>','Salvar permissões')
 const queue=jobs.map(j=>{
 const m=list.find(u=>u.key===j.key)?.m,days=j.day-W().day
 const pct=Math.max(0,Math.min(100,Math.floor(100*(W().day-j.start)/(j.day-j.start))))
 return `<section class="job38"><img alt="" src="${E(safeArt(m?.image)||'assets/images/batalhao37_7.webp')}"><div><strong>${E(j.label)} × ${j.n}</strong><small>${E(date(j.day))} · ${days} ${days===1?'dia restante':'dias restantes'}</small><progress value="${pct}" max="100"></progress></div><strong>${pct}%</strong></section>`
 }).join('')
 if(mode38==='queue')return start+(queue||box('Nenhum batalhão em treinamento.'))+
 (q.jobs.some(j=>j.done)?more('Lotes concluídos',q.jobs.filter(j=>j.done).sort((a,b)=>b.day-a.day).map(j=>row(E(j.label+' × '+j.n+' · '+date(j.day)))).join('')):'')
 if(!selected)return start+box('Nenhum batalhão disponível.')
 const {key,m}=selected,available=stock.get(key)||0,waiting=sum38(jobs.filter(j=>j.key===key))
 const cards=units.map(u=>`<button type="button" data-r="unit38" data-k="${E(u.key)}" aria-pressed="${u===selected}" class="unit38"><img alt="" src="${E(safeArt(u.m.image))}"><span>${stock.get(u.key)||0}</span><b>${E(u.m.name)}${allowed(u)?'':'<small>Bloqueado</small>'}</b></button>`).join('')
 const cost=m.cost?Math.floor(o.gold/m.cost):999999999
 const hidden=`<input type="hidden" name="unit" value="${E(key)}">`
 const enlist=may&&allowed(selected)?cost?form('recruit',hidden+num('Quantidade','n',1,1,Math.min(cost,999999999))+
 (gm?num('Dias por lote','days',m.days,0,999999):'')+
 `<output id="quote38"></output>`,'Recrutar'):'<p>Tesouro insuficiente.</p>':!allowed(selected)?'<p>Recrutamento bloqueado.</p>':''
 const stats=`<div class="info38"><small>${E(m.category)}</small>${head(m.name)}<p>${E(m.description)}</p>
 <div><span>Reserva</span><b>${available}${waiting?' · +'+waiting+' em treino':''}</b></div>
 <div><span>Formação</span><b>${m.min}–${m.max} unidades</b></div>
 <div><span>Recrutamento</span><b>${gold28(m.cost)} / un.</b></div>
 <div><span>Manutenção mensal</span><b>${gold28(o.upkeep??m.upkeep)} / un.</b></div>
 <div><span>Por unidade</span><b>${m.pv} PV · ${m.pm} PM</b></div></div>`
 return start+`<div class="layout38"><div style="min-width:0">${filter}<div class="cards38">${cards}</div></div><section id="detail38">${stats}${enlist}${gm?more('Ajustar reserva',form('adjust38',hidden+num('Unidades na reserva','n',available),'Aplicar')):''}</section></div>`
}
function quote38(form){
 const o=org(oid),m=catalog38().find(v=>v.key===form.elements.unit.value)?.m
 if(!o||!m)return
 const n=+form.elements.n.value,cost=n*m.cost,days=gm?+form.elements.days.value:m.days
 const valid=Number.isInteger(n)&&n>0&&n<=999999999&&cost<=o.gold&&Number.isInteger(days)&&days>=0&&days<=999999&&(!gm||form.elements.days.value!=='')
 form.querySelector('button[type=submit]').disabled=!valid
 form.querySelector('#quote38').innerHTML=valid?
 `<span>Custo · <b>${gold28(cost)}</b>${allowed28(o,'vault')?' · Saldo '+coins39(treasury39(o)-BigInt(cost)*10000n):''}</span><span>${(days?'Conclusão · '+E(date(W().day+days)):'Entrada imediata na reserva')}</span>`:'Confira o lote e o saldo disponível.'
}



// R8.39 • O saldo inteiro permanece compatível com o Quartel e o fechamento mensal.
const mourning39=o=>o?.succession39?.active===true
// Crise de sucessão. A confirmação é separada do cálculo de dano.
const lost44=k=>!!state.realm?.fallen44?.some(e=>e.pid===k)
const houses44=k=>(state.realm?.orgs||[]).filter(o=>!mourning39(o)&&chief(o)?.pid===k)
const pending44=k=>!!k&&!lost44(k)&&houses44(k).length>0
const crown44=`<svg class="crown44" viewBox="0 0 46 40" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3" aria-hidden="true"><path fill="#b9853e" fill-opacity=".27" d="M8 28 3 10l12 8 7-14 2 9-6 7 5 2-5 6ZM27 29l3-9-5-2 5-6 2 6 11-8-5 19Z"/><path d="m9 33 9 1m8 0 11-1M5 8h.1M42 8h.1"/></svg>`
const black44=`<span class="ribbon44">${crown44}Crise de sucessão</span>`
const frozen44=()=>mourning39(lender40())
const bankDay44=()=>frozen44()?lender40().succession39.day:W().day
const deadline44=l=>frozen44()?'Prazo suspenso':date(l.day)
function begin44(k,source){
 if(!pending44(k))fail('O cargo máximo mudou. Confira a liderança.')
 const w=W(),war=w.war,fallen={pid:k,name:name(k),day:w.day,source}
 const affected=houses44(k)
 if(war?.end?.startsWith('Vitória de '))war.winner44??=war.sides.findIndex(s=>s.cards.some(field41))
 ;(w.fallen44??=[]).push(fallen)
 for(const o of w.orgs){
  o.members=o.members.filter(m=>m.pid!==k)
  o.requests=(o.requests||[]).filter(id=>id!==k)
 }
 for(const o of affected){
  o.succession39={active:true,...fallen}
  record(o,'Crise de sucessão · '+fallen.name)
  if(war&&active(o)){
   const army=force42(o).cards.filter(x=>!x.retired)
   const n=army.reduce((count,x)=>count+living41(x),0)
   for(const x of army){if(x.hp)release41(null,x);else x.retired=true}
   log41(war,o.title+' · Crise de sucessão · '+n+' retornaram ao Quartel')
  }
 }
 if(war&&affected.some(active)){
  syncControl42(war);cleanGuard41(war)
  if(!war.end){
   conclude41(war)
   if(!war.end&&!field41(current41(war)))war.used=true
  }
 }
 return affected.map(o=>o.title)
}
function arenaKeys44(a){
 return [...new Set(a.participants.filter(x=>!arenaAlive(x)).map(x=>x.npcId?'npc:'+x.npcId:x.kind==='player'?x.playerId:null).filter(pending44))]
}
function offer44(k,button){
 const homes=houses44(k)
 return `<div class="fallen44">${avatar(k)}<div><b>${E(name(k))}</b><small>${E(homes.map(o=>o.title).join(' · '))}</small></div>${button}</div>`
}
function warChoice44(w){
 if(tab!==3)return ''
 return units41(w).filter(x=>!x.hp&&!x.retired&&pending44(x.hero)).map(x=>offer44(x.hero,btn('Confirmar morte','death44',x.id))).join('')
}
async function confirm44(keys){
 if(!keys.length)return true
 if(keys.some(k=>!pending44(k)))fail('Confira os líderes derrotados.')
 const lines=keys.map(k=>name(k)+' · '+houses44(k).map(o=>o.title).join(' / '))
 return !!await openSiteDialog({title:keys.length===1?'Confirmar morte definitiva?':'Confirmar mortes definitivas?',message:lines.join('\n')+'\nA liderança ficará vaga e as tropas em guerra vão recuar. A ficha será preservada, mas o falecido não poderá voltar ao combate ou assumir cargos.',confirm:true,danger:true,okText:'Confirmar morte'})
}
window.succession44={
 panel(a){
  const list=arenaKeys44(a)
  return list.length?`<details class="verdict44"><summary>Decisão do mestre · Líderes derrotados (${list.length})</summary>${list.map(k=>offer44(k,`<label><input type="checkbox" data-death44 value="${E(k)}"> Morte definitiva</label>`)).join('')}</details>`:''
 },
 async approve(a,form){
  const keys=Array.from(form.querySelectorAll('[data-death44]:checked'),el=>el.value)
  if(!keys.length)return []
  if(arenaState()!==a||keys.some(k=>!arenaKeys44(a).includes(k)))fail('Confira os líderes derrotados.')
  return await confirm44(keys)?keys:null
 },
 commit(a,keys){
  const valid=arenaKeys44(a)
  if(keys.some(k=>!valid.includes(k)))fail('A liderança mudou durante a batalha.')
  for(const k of keys)begin44(k,'arena')
 },
 lost:lost44
}
function reinstate44(o,k,spy){
 if(!gm||!mourning39(o)||chief(o)||!identity(k)||lost44(k))fail('Escolha um sucessor disponível.')
 const m=member(o,k)
 if(conflict(o,k)&&!spy&&!m?.spy)fail('Há vínculos conflitantes. O mestre pode autorizar a infiltração.')
 const w=W(),old=o.succession39,elapsed=Math.max(0,w.day-old.day)
 const resume=(t,from=old.day)=>funds28(t+Math.max(0,w.day-Math.max(from,old.day)))
 if(bank38(o))for(const l of w.bank.loans)if(!l.paid)l.day=resume(l.day)
 for(const j of o.quarter38?.jobs||[])if(!j.done)j.day=resume(j.day,j.start)
 for(const lot of o.warehouse39?.slots||[])if(scheduled39(lot))lot.due=resume(lot.due,lot.start)
 o.members=roster(o).filter(m=>m.pid!==k)
 o.members.push({pid:k,rank:top(o),spy:!!m?.spy||!!spy})
 o.requests=requests(o)
 ;(o.successionLog44??=[]).unshift({...old,active:false,until:w.day,successor:name(k),elapsed})
 delete o.succession39
 record(o,'Sucessão · '+name(k)+' · '+rankTitle30(o.ranks[top(o)],k))
}
function candidates44(o){
 const people44=[...people().map(p=>p.marketId),...(state.journal?.npcs||[]).map(n=>'npc:'+n.id)]
 const rows=people44.filter(k=>k&&!lost44(k)).sort((a,b)=>(member(o,b)?.rank??-1)-(member(o,a)?.rank??-1)||name(a).localeCompare(name(b),'pt-BR'))
 if(!rows.length)return box('Nenhum sucessor disponível.')
 return `<section class="choices44">${row(head('Nomear sucessor')+btn('Voltar','dismiss27'))}<input type="search" placeholder="Buscar por nome ou cargo" aria-label="Buscar sucessor" id="find44"><div class="list44">${rows.map(k=>{
  const m=member(o,k),title=m?rankTitle30(o.ranks[m.rank],k):'De fora'
  return `<button type="button" data-r="pick44" data-k="${E(k)}">${avatar(k)}<span>${E(name(k))}<small>${E(title)} · ${npc27(k)?'NPC':'Jogador'}</small></span></button>`
 }).join('')}</div><small class="empty44" hidden>Ninguém encontrado.</small></section>`
}
function crisisView44(o){
 const old=o.succession39
 const nav=`<div class="navs27">${iconBtn('Visão geral','about','orgPage','about',orgPage!=='hierarchy')}${iconBtn('Hierarquia','hierarchy','orgPage','hierarchy',orgPage==='hierarchy')}${bank38(o)?iconBtn('Banco','bank','tab',1):''}${atWar(o)&&gm?iconBtn('Ver batalha','war','tab',3):''}</div>`
 const banner=`<div class="banner27 mourning44">${background(o)}${insignia(o)}<div>${black44}${head(old.name)}<small>${E(date(old.day))} · ${E(o.ranks[top(o)])} em aberto</small></div></div>`
 if(gm&&focus27==='heir')return nav+banner+candidates44(o)
 if(focus27.startsWith('card:'))return nav+dossier27(o)
 if(orgPage==='hierarchy')return nav+chart27(o)
 const r=calc28(o)
 return nav+banner+row((gm?btn('Nomear sucessor','heirs44','','lit'):'')+btn('Ver organograma','orgPage','hierarchy'))+
 (gm?box(head('Pagamentos mensais')+row('Caixa · '+E(funds39(o)))+row('Manutenção · '+gold28(r.maintenance)+' · Salários · '+gold28(r.tot))+
 (o.gold<r.maintenance+r.tot?'<small class="warn28">Saldo insuficiente para o próximo fechamento.</small>':'')):'')+(!bank38(o)?history41():'')
}
dlg.addEventListener('input',e=>{
 if(e.target.id!=='find44')return
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const q=norm(e.target.value.trim())
 let found=false
 for(const b of dlg.querySelectorAll('.list44 button')){
  b.hidden=!norm(b.textContent).includes(q);if(!b.hidden)found=true
 }
 dlg.querySelector('.empty44').hidden=found
})

const access39=o=>!!o&&visible(o)&&!mourning39(o)&&(gm||!!member(o,actor28()))
const treasury39=o=>BigInt(o.gold)*10000n+BigInt(o.change39||0)
function putFunds39(o,v){
 const [g,s,b]=coinSplit(v)
 o.gold=g;o.change39=s*100+b;sync40(o)
}
function coins39(v){
 const parts=coinSplit(BigInt(v))
 return parts.map((n,i)=>n?n.toLocaleString('pt-BR')+' '+[n===1?'ouro':'ouros','prata','bronze'][i]:'').filter(Boolean).join(' · ')||'0 ouro'
}
const funds39=o=>coins39(treasury39(o))
function read39(f){
 const a=['g39','s39','b39'].map(k=>Number(f[k]??0))
 if(!validMoney(a))fail('Confira as moedas.')
 const sum=coinTotal(a);if(!sum)fail('Informe uma quantia.')
 return sum
}
function warehouse39(o){
 if(bank38(o))fail('O Banco Real não possui Armazém.')
 return o.warehouse39??={slots:Array(40).fill(null),days:7,rate:50,enabled:true}
}
function protected39(x){
 if(perishSpoiled24(x))return "Estragado"
 if(isHiddenLegendaryTreasure(x)||x.rarity==='Lendário')return 'Lendário'
 if(x.treasureSack||x.contents||x.questItem||x.bound||x.unique||x.special)return 'Item especial'
 if(x.forgeRule||forgeTint22(x)||x.preparedSpells?.length)return 'Forja ou magia'
 return ''
}
function marketPrice39(x){
 if(protected39(x))return 0n
 const same=y=>y&&y.name===x.name&&y.category===x.category&&y.rarity===x.rarity
 let price
 for(const shop of state.market?.npcs||[]){
  for(const item of shop.stock||[]){
   if(!same(item))continue
   const a=shop.prices?.[item.id]?.sell
   if(!Array.isArray(a)||!validMoney(a))continue
   const value=coinTotal(a)
   if(price===undefined||value<price)price=value
  }
 }
 if(price!==undefined)return price
 return coinTotal(marketShelfPrice(x))
}
function proceeds39(lot,qty=lot.item.quantity){
 return BigInt(lot.price)*BigInt(qty)*BigInt(lot.rate)/100n
}
function lot39(o,item,donor,keep=false){
 const w=warehouse39(o)
 perishStamp24(item);
 const lot={id:id(),item,donor,start:W().day,price:String(marketPrice39(item)),rate:w.rate,due:null}
 if(!keep&&w.enabled&&proceeds39(lot)>0n)lot.due=W().day+w.days
 return lot
}
function scheduled39(lot){
 return lot&&Number.isSafeInteger(lot.due)&&!protected39(lot.item)&&proceeds39(lot)>0n
}
function sales39(){
 const rows=[]
 for(const o of W().orgs){
  if(!o.warehouse39||bank38(o)||mourning39(o)||!visible(o))continue
  for(const lot of o.warehouse39.slots)if(scheduled39(lot))rows.push({day:lot.due,sale:true,secret:o.secret,title:o.title+' · Venda · '+itemName813(lot.item)+' × '+lot.item.quantity})
  for(const rec of o.records||[])if(rec.sale39)rows.push({day:rec.day,sale:true,done:true,secret:o.secret,title:o.title+' · '+rec.msg})
 }
 return rows
}
function sell39(to){
 for(const o of W().orgs){
  if(!o.warehouse39||bank38(o)||mourning39(o))continue
  const slots=o.warehouse39.slots
  for(const [i,lot] of slots.entries()){
   if(!scheduled39(lot)||lot.due>to)continue
   const value=proceeds39(lot)
   try{putFunds39(o,treasury39(o)+value)}
   catch{lot.due=null;continue}
   slots[i]=null
   ;(o.records??=[]).unshift({day:to,sale39:true,msg:'Vendido · '+itemName813(lot.item)+' × '+lot.item.quantity+' · +'+coins39(value)})
  }
 }
}
function setSale39(o,f){
 const w=warehouse39(o),days=num28(f.days),rate=num28(f.rate)
 if(days<1||days>36000||rate<1||rate>100)fail('Confira o prazo e o percentual.')
 Object.assign(w,{days,rate,enabled:!!f.enabled})
 if(f.pending)for(const lot of w.slots)if(scheduled39(lot)){
   lot.rate=rate
   lot.due=w.enabled&&proceeds39(lot)>0n?W().day+days:null
 }
}
let who39='',slot39=-1,pane39='stock'
function recipients39(o){
 return people().filter(p=>member(o,p.marketId)&&(gm||p.marketId===actor28()))
}
function actor39(o){
 const choices=recipients39(o)
 return choices.find(p=>p.marketId===who39)||choices.find(p=>p.marketId===actor28())||choices[0]
}
function validActor39(o,f){
 const p=actor39(o)
 if(!access39(o)||!p||p.marketId!==f.owner)fail('Escolha um personagem membro da organização.')
 return p
}
async function transfer39(o,f){
 const p=validActor39(o,f),sum=read39(f),out=f.direction==='out'
 if(out&&!allowed28(o,'vault'))fail('Sem permissão para retirar moedas.')
 const delta=out?-sum:sum
 const next=coinSplit(balance(p)-delta),cash=treasury39(o)+delta
 coinSplit(cash)
 const msg=(out?'Retirada':'Doação')+' · '+p.name+' · '+(out?'−':'+')+coins39(sum)
 if(!await openSiteDialog({title:out?'Retirar moedas?':'Doar moedas?',message:(out?o.title+' → '+p.name:p.name+' → '+o.title)+' · '+coins39(sum),confirm:true,okText:out?'Retirar':'Doar'}))return ''
 putFunds39(o,cash);p.coins=next;record(o,msg);o.records[0].storage39=true
 return msg
}
function quantity39(x,f){
 const n=num28(f.qty)
 if(!n||!Number.isSafeInteger(x.quantity)||n>x.quantity||(!stackable(x)&&n!==1))fail('Confira a quantidade.')
 return n
}
function place39(o,lot){
 const slots=warehouse39(o).slots,i=slots.indexOf(null)
 if(i<0)fail('Armazém cheio.')
 slots[i]=lot
 return i
}
async function move39(o,f,out){
 const p=validActor39(o,f),w=warehouse39(o),i=num28(f.slot)
 if(state.combatActive||arenaState())fail('Encerre a batalha antes de movimentar itens.')
 if(i>39||(!out&&i>=Rules.capacity(p)))fail('Espaço indisponível.')
 if(out&&!allowed28(o,'withdraw39'))fail('Seu cargo não permite retirar itens.')
 const lot=out?w.slots[i]:null,x=out?lot?.item:bag(p)[i]
 if(!x||!x.id||x.ghost||f.ref!==(out?lot.id:x.id))fail('O item não está mais disponível.')
 const n=quantity39(x,f),item={...cloneItem(x),quantity:n}
 if(!out&&!w.slots.includes(null))fail('Armazém cheio.')
 const entry=out?null:lot39(o,item,p.name,!!f.keep)
 const preview=out?'':scheduled39(entry)?' · Venda em '+date(entry.due)+' por '+coins39(proceeds39(entry)):' · Sem venda automática'
 const msg=itemName813(x)+' × '+n
 if(!await openSiteDialog({title:out?'Retirar do Armazém?':'Doar ao Armazém?',message:msg+' · '+(out?o.title+' → '+p.name:p.name+' → '+o.title)+preview,confirm:true,okText:out?'Retirar':'Doar'}))return ''
 if(out){
  if(!bagPlace(p,item))fail('Sem espaço na mochila.')
  if(n===x.quantity)w.slots[i]=null
  else{x.quantity-=n;if(!proceeds39(lot))lot.due=null}
 }else{
  place39(o,entry)
  if(n===x.quantity)bag(p)[i]=null
  else x.quantity-=n
 }
 const line=(out?'Retirada':'Doação')+' · '+p.name+' · '+msg
 record(o,line);o.records[0].storage39=true;slot39=-1
 return line
}


function quote39(lot,n,keep=false){
 const why=protected39(lot.item)
 if(!Number.isSafeInteger(n)||n<1||n>lot.item.quantity)return 'Confira a quantidade.'
 const val=proceeds39(lot,n)
 if(!keep&&scheduled39(lot)&&val>0n)return `<b>Venda em ${E(date(lot.due))}</b><span>${lot.rate}% · ${E(coins39(val))} pelo lote</span>`
 return `<b>Sem venda automática</b><span>${E(why||(!BigInt(lot.price)?'Sem preço conhecido':!val?'Valor inferior a um bronze':'Guardado'))}</span>`
}
function refreshQuote39(form){
 const o=org(oid),p=actor39(o)
 if(!p)return
 const x=bag(p)[slot39]
 if(!x)return
 const output=dlg.querySelector('#lot39 .quote39')
 if(output)output.innerHTML=quote39(lot39(o,x,p.name),Number(form.elements.qty.value),form.elements.keep?.checked)
}


const hidden39=(key,v)=>`<input type="hidden" name="${key}" value="${E(v)}">`
function person39(o,p){
 return gm&&p?sel('Personagem','who39',recipients39(o).map(x=>[x.marketId,x.name]),p.marketId):p?head(p.name):''
}
function donation39(o){
 const p=actor39(o)
 if(!p)return box('Adicione um personagem à organização para movimentar moedas.')
 return box(person39(o,p)+row('Carteira · '+E(coins39(balance(p))))+
 form('money39',hidden39('owner',p.marketId)+(allowed28(o,'vault')?sel('Movimento','direction',[['in','Doar à organização'],['out','Retirar do tesouro']]):hidden39('direction','in'))+
 num('Ouro','g39',0)+num('Prata','s39',0)+num('Bronze','b39',0),allowed28(o,'vault')?'Continuar':'Doar moedas'))
}
function tile39(x,i,lot){
 const color=x?RAR_COLORS[RARITIES.indexOf(x.rarity)]||RAR_COLORS[0]:'#65482f'
 const title=x?itemName813(x)+(scheduled39(lot)?' · Venda em '+date(lot.due):lot?' · Guardado':''):'Espaço livre'
 return `<button type="button" class="slot39${x?' filled39':''}" data-r="slot39" data-k="${i}" aria-label="${E(title)}" title="${E(title)}" aria-pressed="${slot39===i}" style="--rim39:${color}" ${x?'':'disabled'}>${x?imageMarkup(x)+(x.quantity>1?`<b>${x.quantity}</b>`:'')+(scheduled39(lot)?'<i aria-hidden="true"></i>':''):'·'}</button>`
}
function settings39(w){
 return more('Configurar vendas',form('policy39',
   num('Prazo em dias','days',w.days,1,36000)+num('% do valor comercial','rate',w.rate,1,100)+
   check('Venda automática de novas doações','enabled',w.enabled)+
   check('Aplicar também às vendas agendadas e reiniciar os prazos','pending',false),'Salvar'))
}
function store39(o){
 const w=warehouse39(o),p=actor39(o),take=pane39==='stock',used=w.slots.filter(Boolean).length,planned=w.slots.filter(scheduled39)
 const bar=`<div class="band38">${insignia(o)}<div><small>Armazém</small><b>${used} / 40</b></div><div><small>Vendas agendadas</small><b>${planned.length}</b></div><div><small>Venda automática</small><b>${w.enabled?w.rate+'% · '+w.days+(w.days===1?' dia':' dias'):'Desativada'}</b></div>${allowed28(o,'vault')?`<div><small>Tesouro</small><b>${E(funds39(o))}</b></div>`:''}</div>`+
 row([['stock','Estoque'],['bag','Doar itens'],['coins','Moedas'],['ledger','Histórico']].map(([k,t])=>btn(t,'pane39',k,pane39===k?'lit':'')).join('')+(allowed28(o,'vault')?btn('Tesouraria','orgPage','vault'):''))
 if(pane39==='coins')return bar+donation39(o)
 if(pane39==='ledger')return bar+box(records43(o).filter(x=>x.storage39||x.sale39).map(x=>row(E(date(x.day)+' · '+x.msg))).join('')||'Sem movimentações.')
 if(!p&&!take)return bar+box('Adicione um personagem à organização para doar itens.')
 const items=take?w.slots.map(v=>v?.item):bag(p).slice(0,Rules.capacity(p))
 const x=items[slot39],lot=take?w.slots[slot39]:null
 const grid=`<div><div class="grid39">${items.map((v,i)=>tile39(v,i,take?w.slots[i]:null)).join('')}</div>${take&&planned.length?'<small class="legend39">● Venda agendada</small>':''}${take&&gm?settings39(w):''}</div>`
 let panel=''
 if(!x)panel=`<div class="blank39"><img src="${TREASURE_ASSETS.bau_6}" alt="">${head(take?'Armazém':'Mochila')}<small>${items.some(Boolean)?'Selecione um item.':take?'Nenhum item armazenado.':'Mochila vazia.'}</small></div>`
 else{
  const preview=lot||lot39(o,x,p.name),why=protected39(x)
  const pending=scheduled39(preview)
  panel=`<div class="detail39">${imageMarkup(x)}${head(itemName813(x))}<small>${E(itemDetails(x))}</small></div>`
  if(lot&&(!lot.secret||gm))panel+=row('Origem · '+E(lot.donor))
  panel+=`<div class="quote39" aria-live="polite">${quote39(preview,x.quantity)}</div>`
  if(take&&gm&&!why&&BigInt(lot.price)>0n){
   if(pending)panel+=btn('Cancelar venda','hold39',lot.id)
   else if(w.enabled&&BigInt(lot.price)*BigInt(x.quantity)*BigInt(w.rate)>=100n)panel+=btn('Agendar venda','schedule39',lot.id)
  }
  if(take&&!allowed28(o,'withdraw39'))panel+='<p>Retirada restrita por cargo.</p>'
  else if(!p)panel+='<p>Sem personagem para receber.</p>'
  else if(!take&&used>=40)panel+='<p>Armazém cheio.</p>'
  else panel+=form(take?'take39':'give39',hidden39('owner',p.marketId)+hidden39('slot',slot39)+hidden39('ref',take?lot.id:x.id)+
   (stackable(x)&&x.quantity>1?num('Quantidade','qty',x.quantity,1,x.quantity):hidden39('qty',1))+
   (!take&&pending?check('Guardar sem vender','keep',false):''),take?'Retirar para a mochila':'Doar ao Armazém')
 }
 return bar+`<div class="layout39">${grid}<section id="lot39">${person39(o,p)}${panel}</section></div>`
}
function forecast39(o,r){
 const rows=(label,v)=>`<div class="amount28"><span>${E(label)}</span><b>${E(v)}</b></div>`
 const total=r.maintenance+r.tot,ratio=r.income?Math.min(100,100*total/r.income):0
 return `<div class="plan39"><div><small>Receita mensal</small><b>${gold28(r.income)}</b></div><div><small>Despesas</small><b>${gold28(total)}</b></div><div><small>Resultado</small><b class="${r.net<0?'negative39':'positive39'}">${r.net>0?'+':''}${gold28(r.net)}</b></div></div>
 <div class="meter39"><div style="width:${ratio}%;display:flex"><i style="width:${total?100*r.maintenance/total:0}%"></i></div></div>`+
 rows(o.source28||revenue28[o.preset27]||'Receita base',gold28(r.base))+
 (r.cut?rows('Crise · −'+r.cut+'%','− '+gold28(r.base-r.income)):'')+
 (r.extra?rows('Complemento automático','+ '+gold28(r.extra)):'')+
 (bank38(o)?'':rows('Manutenção · '+r.troops+' unidades','− '+gold28(r.maintenance)))+
 rows('Salários dos jogadores','− '+gold28(r.players))+rows('Salários dos NPCs','− '+gold28(r.npcs))
}


const calc28=o=>{
 const army=force42(o)
 const troops=bank38(o)?0:o.count+(army?count(army):0)
 const entries=roster(o).map(m=>({target:person(m.pid),pay:rule28(o,m.rank).pay}))
 const players=entries.reduce((n,x)=>x.target?n+x.pay:n,0),npcs=entries.reduce((n,x)=>x.target?n:n+x.pay,0)
 const base=o.income??3000,maintenance=upkeep38(o,army),total=players+npcs
 const cut=bank38(o)||mourning39(o)?0:o.recovery43?.[0]||0
 const income=mourning39(o)?0:bank38(o)?base:cut?Math.floor(base*(100-cut)/100):Math.max(base,maintenance+total+1000)
 return {cut,entries,players,npcs,maintenance,tot:total,troops,base,income,extra:Math.max(0,income-base),net:income-total-maintenance}
}
function status43(o,r=calc28(o)){
 const i=o.gold+r.net<0?3:r.cut?2:o.gold>=3*Math.max(1,r.maintenance+r.tot)&&r.net>=0?0:1
 const icons=['M3 19h18M4 15l6-6 4 3 7-8m-6 0h6v6','M12 3v17m-6 0h12M3 7l9-2 9 2M5 7l-4 8q4 4 8 0L5 7m14 0-4 8q4 4 8 0l-4-8','M3 5l7 6 4-3 7 11m-7 0h7v-7','M12 3L2 21h20zM12 9v5m0 3v.5']
 return `<span class="health43 h43${i}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${['Próspera','Estável','Em crise','Insolvente'][i]}</span>`
}
function schedule43(o,r){
 if(!r.cut)return ''
 return `<div class="recovery43"><b>Recuperação econômica</b>${o.recovery43.map((v,i)=>`<div class="amount28"><span>${E(date((Math.max(Math.floor(W().day/30),W().through28||0)+i+1)*30))}</span><b>−${v}% · ${gold28(Math.floor(r.base*(100-v)/100))}</b></div>`).join('')}<small>Receita base sem complemento até o fim da crise.</small>${(gm?row(btn('Encerrar crise','recover43')):'')}</div>`
}
// Deserção opcional. Distribui as perdas pelas reservas sem alterar cartas já mobilizadas.
function desert43(o,pct){
 const stock=quarter38(o).stock,total=o.count
 if(!total)return 0
 const lost=Math.ceil(total*pct/100)
 const parts=stock.map(r=>({key:r.key,n:r.n,take:Math.floor(r.n*pct/100),rest:r.n*pct%100})).sort((a,b)=>b.rest-a.rest)
 let left=lost-parts.reduce((s,r)=>s+r.take,0)
 for(const r of parts){const extra=left>0?1:0;left-=extra;stock38(o,r.key,r.n-r.take-extra)}
 return lost
}
function payroll38(from,to){
 const w=W(),start=Math.max(Math.floor(from/30),w.through28??0),end=Math.floor(to/30)
 if(start>=end){w.through28=start;return ''}
 const next=new Map(),credits=new Map(),settlements=[]
 for(const o of w.orgs){
  const trial={...o,recovery43:[...(o.recovery43||[])]}
  if(!bank38(o))trial.quarter38={...quarter38(o),stock:quarter38(o).stock.map(x=>({...x}))}
  let cash=o.gold,missed=0,ledger=[],b=calc28(trial),arrears=o.arrears43||0
  for(let t=start+1;t<=end;t++){
   cash=funds28(cash+b.income)
   const sustain=cash>=b.maintenance
   if(sustain)cash-=b.maintenance
   const paid=sustain&&cash>=b.tot
   if(paid)cash-=b.tot
   else missed++
   let lost=0
   if(b.cut){
    arrears=!sustain&&o.desert43?arrears+1:0
    if(arrears>=2)lost=desert43(trial,arrears===2?10:20)
    trial.recovery43.shift()
    if(!trial.recovery43.length)arrears=0
   }else if(!mourning39(o))arrears=0
   ledger.unshift({day:t*30,change39:o.change39||0,base:b.base,extra:b.extra,cut:b.cut,lost,income:b.income,maintenance:b.maintenance,paid,sustain,players:b.players,npcs:b.npcs,cash})
   if(ledger.length>36)ledger.pop()
   if(b.cut)b=calc28(trial)
  }
  const units=end-start-missed
  for(const {target,pay} of b.entries)if(target&&pay&&units){
    credits.set(target,(credits.get(target)||0n)+BigInt(pay)*BigInt(units)*10000n)
  }
  settlements.push({o,cash,ledger,missed,trial,arrears})
 }
 for(const [p,v] of credits)next.set(p,coinSplit(balance(p)+v))
 for(const [p,v] of next)p.coins=v
 for(const {o,cash,ledger,trial,arrears} of settlements){
  if(!bank38(o)){
   o.recovery43=trial.recovery43;o.arrears43=arrears
   o.count=trial.count;o.quarter38.stock=trial.quarter38.stock
  }
  o.gold=cash;sync40(o);o.ledger28=[...ledger,...(o.ledger28||[])].slice(0,36)
 }
 w.through28=end
 const alerts=settlements.filter(x=>x.missed&&(gm||!x.o.secret&&grant28(x.o,'vault'))).map(x=>x.o.title)
 const gain=credits.get(c())
 return [alerts.length?'Pagamentos suspensos · '+alerts.join(', '):'',gain?'Salários recebidos · '+gold28(Number(gain/10000n)):''].filter(Boolean).join(' · ')
}
const relations28={alliance:'Aliança',neutral:'Neutralidade',rival:'Rivalidade',war:'Guerra'}
const binding28=(a,b)=>active(a)&&active(b)
const rel28=(a,b)=>a.ties?.find(t=>t.other===b.id)?.value||(a.conflicts.includes(b.id)?'rival':'neutral')
const clash28=(a,b)=>roster(a).some(m=>!m.spy&&member(b,m.pid)&&!member(b,m.pid).spy)
function link28(a,b,value){
 if(mourning39(a)||mourning39(b))fail('Organização em crise de sucessão.')
 if(value==='war'&&(bank38(a)||bank38(b)))fail('O Banco Real não participa de guerras.')
 if(!a||!b||a===b||!Object.hasOwn(relations28,value))fail('Relação inválida.')
 const rivals=value==='war'||value==='rival'
 if(rivals&&clash28(a,b))fail('Há membros em comum. O mestre pode autorizar a infiltração ou transferir esses membros.')
 if(binding28(a,b)&&value!==rel28(a,b))fail('Encerre a batalha antes de mudar esta relação.')
 for(const [x,y] of [[a,b],[b,a]]){
 x.ties=(x.ties||[]).filter(t=>t.other!==y.id)
 x.ties.push({other:y.id,value})
 x.conflicts=x.conflicts.filter(k=>k!==y.id)
 if(rivals)x.conflicts.push(y.id)
 }
}
const isWar28=o=>!mourning39(o)&&(atWar(o)||W().orgs.some(t=>t!==o&&!mourning39(t)&&visible(t)&&rel28(o,t)==='war'))
function relationsView28(o,all){
 const others=all.filter(t=>t!==o)
 return `<div class="flags28">${others.map(t=>{
 const status=rel28(o,t)
 const options=Object.entries(relations28).filter(([key])=>key===status||(key!=='war'||!bank38(o)&&!bank38(t))&&allowed28(o,key==='war'?'declare':'diplomacy'))
 return `<section class="flag28 ${status}">${insignia(t)}<strong>${E(t.title)}</strong><span>${relations28[status]}</span>${!mourning39(t)&&options.length>1&&!binding28(o,t)?form('relation28',`<input type="hidden" name="other" value="${E(t.id)}">`+sel('Relação','relation',options,status),'Alterar'):''}</section>`
 }).join('')||'Nenhuma outra organização disponível.'}</div>`
}
function payrollView28(o){
 const r=calc28(o),last=o.ledger28?.[0],funded=o.gold+r.net>=0
 const summary=(t,v)=>`<div class="amount28"><span>${E(t)}</span><b>${E(v)}</b></div>`
 const vault=box(`<div class="coin28">${insignia(o)}<div><small>Tesouraria</small>${head(funds39(o))}</div></div>`+
 (gm?form('treasury',sel('Movimento','direction',[[1,'Entrada'],[-1,'Saída']])+num('Ouro','g39',0)+num('Prata','s39',0)+num('Bronze','b39',0)+str('Motivo','reason','',false),'Registrar'):'')+
 (gm?more('Configurar receita',form('economy28',str('Fonte de renda','source',o.source28||revenue28[o.preset27]||'Receita mensal')+num('Receita base mensal','income',r.base)+(bank38(o)?'':check('Manutenção uniforme','uniform',o.upkeep!=null)+num('Ouro por unidade','upkeep',o.upkeep??1)+check('Deserções na crise por falta de manutenção · 10% no 2º mês, 20% a partir do 3º','desert43',o.desert43)),'Salvar')):''))
 const forecast=box(head('Previsão mensal')+status43(o,r)+forecast39(o,r)+schedule43(o,r)+
 row('Próximo pagamento · '+E(date((Math.max(Math.floor(W().day/30),W().through28||0)+1)*30)))+
 (!funded?'<strong class="warn28">Saldo previsto insuficiente para o próximo mês.</strong>':'')+(last&&!last.paid?'<p class="warn28">Pagamentos suspensos no último fechamento.</p>':''))
 const history=(o.ledger28||[]).map(z=>more(E(date(z.day))+' · '+(z.paid?'Pago':'Suspenso')+' · '+coins39(BigInt(z.cash)*10000n+BigInt(z.change39||0)),summary('Receita',gold28(z.income))+(z.cut?summary('Crise','−'+z.cut+'% sobre '+gold28(z.base)):'')+(z.lost?summary('Deserções',z.lost+' da reserva'):'')+(z.extra?summary('Complemento incluído',gold28(z.extra)):'')+summary('Manutenção',z.sustain?gold28(z.maintenance):'Suspensa')+summary('Jogadores',z.paid?gold28(z.players):'Suspenso')+summary('NPCs',z.paid?gold28(z.npcs):'Suspenso'))).join('')
 return `<div class="columns"><div>${vault}${actor39(o)?more('Transferir moedas',donation39(o)):''}</div><div>${forecast}</div></div>`+more('Fechamentos mensais',history||'Nenhum mês fechado.')+more('Movimentações',records43(o).map(x=>row(E(date(x.day)+' · '+x.msg))).join('')||'Sem registros.')
}
function settings28(o){
 return head('Salários e permissões')+form('roles28',o.ranks.map((rank,i)=>{
 const r=rule28(o,i)
 return box(row(head(rank)+num('Ouro por mês','pay'+i,r.pay))+'<div class="rights28">'+Object.entries(rights28).filter(([key])=>!bank38(o)||!['command','declare','recruit','withdraw39'].includes(key)).map(([key,title])=>check(title,'perm'+i+'_'+key,r.rights.includes(key))).join('')+'</div>')
 }).reverse().join(''),'Salvar cargos')
}
function manage28(o,pending){
 const actor=member(o,actor28())
 if(!actor)return ''
 const list=roster(o).filter(m=>m.rank<actor.rank)
 const titles=o.ranks.map((t,i)=>[i,t]).slice(0,actor.rank)
 const edits=list.map(m=>{
 const opts=titles.filter(([i])=>i===m.rank||grant28(o,i>m.rank?'promote':'demote'))
 return box(row(avatar(m.pid)+head(name(m.pid)))+(opts.length>1?form('setRank28',`<input type="hidden" name="target" value="${E(m.pid)}">`+sel('Cargo','rank',opts,m.rank),'Salvar'):E(o.ranks[m.rank]))+(grant28(o,'expel')?btn('Retirar','expel28',m.pid):''))
 }).join('')
 const candidates=[...people().map(p=>[p.marketId,p.name]),...(state.journal?.npcs||[]).slice().sort(npcSort31).map(n=>['npc:'+n.id,npcName31(n)+' · NPC'])].filter(([k])=>!member(o,k)&&!lost44(k))
 return (grant28(o,'admit')&&titles.length?box(head('Admissões')+pending.map(k=>row(E(name(k))+btn('Aprovar','approve28',k)+btn('Recusar','reject28',k))).join('')+(candidates.length?form('admit28',sel('Novo membro','target',candidates),'Admitir como '+E(titles[0][1])):'')):'')+(['expel','promote','demote'].some(k=>grant28(o,k))?'<div class="flags28">'+edits+'</div>':'')
}


function directory(){
 if(gm&&scope==='catalog')return catalog27()
 const w=W(),b=w.bank
 const houses=w.orgs.filter(visible).filter(o=>scope==='all'||(scope==='mine'?member(o,pid):scope==='war'?isWar28(o):gm&&requests(o).length)).sort((a,b)=>a.title.localeCompare(b.title,'pt-BR'))
 const filters=[['all','Todas'],['mine','Minhas'],['war','Em guerra']]
 if(gm)filters.push(['pending','Pedidos · '+w.orgs.reduce((n,o)=>n+requests(o).length,0)])
 return row(iconBtn('Arena de Guerra','war','tab',3,true)+filters.map(([k,t])=>btn(t,'scope',k,k===scope?'lit':'')).join('')+(gm?iconBtn('Copiar modelo padrão','gallery','catalog27','')+iconBtn('Nova organização','new','new','',true):'')+`<input id="orgFind" placeholder="Pesquisar" aria-label="Pesquisar organizações" value="${E(query)}">`)+
 '<div class="houses">'+
 houses.map(o=>{
 const m=member(o,pid),pending=requests(o)
 const flags=[isWar28(o)?'Em guerra':'',gm&&pending.length?'Pedidos · '+pending.length:pending.includes(pid)?'Pedido enviado':'',m?rankTitle30(o.ranks[m.rank],pid):''].filter(Boolean)
 return `<button class="house landscape27${mourning39(o)?' mourning44':''}" type="button" data-r="org" data-k="${E(o.id)}">${background(o)}${insignia(o)}<span>${mourning39(o)?black44:''}<small>${E(o.type)}${o.secret?' · Secreta':''}</small><strong>${E(o.title)}</strong>${flags.length?'<em>'+E(flags.join(' · '))+'</em>':''}</span></button>`
 }).join('')+'</div><p id="orgEmpty" hidden>Nenhuma organização encontrada.</p>'
}
function orgFilter(){
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 let found=false
 for(const el of dlg.querySelectorAll('.houses .house')){
 el.hidden=!norm(el.textContent).includes(norm(query.trim()));if(!el.hidden)found=true
 }
 dlg.querySelector('#orgEmpty').hidden=found
}
const ranksOf=value=>value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean)
function orgEdit(o,all){
 const v=edit==='new'?{ranks:['Recruta','Oficial','Comandante'],command:2}:o
 const rivals=all.filter(x=>x!==v)
 return head(edit==='new'?'Fundar organização':'Editar organização')+
 form('org',box(str('Nome','title',v.title)+str('Tipo','type',v.type||'Guilda')+str('Território','land',v.land,false)+label('Descrição',`<textarea name="desc" maxlength="2000" rows="3">${E(v.desc||'')}</textarea>`)+photo('Bandeira ou brasão')+label('Imagem da sede','<input type=file name=hall accept="image/*">')+check('Secreta','secret'))+
 box(label('Patentes da menor à maior',`<textarea name="ranks" rows="4" required maxlength="900">${E(v.ranks.join('\n'))}</textarea>`)+(!v.policies?sel('Comando a partir de','cmd',v.ranks.map((r,i)=>[i+1,r]),v.command+1):'<input type="hidden" name="cmd" value="1">')+num('Tesouro em ouro','gold',v.gold??10000)+(edit==='new'?num('Infantaria na reserva','count',100):''))+
 ''+btn('Cancelar','cancel'),'Salvar')
}
function orgView(){
 const all=W().orgs.filter(visible),o=all.find(x=>x.id===oid)
 if(o&&mourning39(o)&&edit!=='new')return crisisView44(o)
 if(gm&&edit)return orgEdit(o,all)
 if(!o)return directory()
 const m=member(o,pid),pending=requests(o),request=pending.includes(pid),troops=force42(o)
 const nav='<div class="navs27">'+[['about','Visão geral'],['hierarchy','Hierarquia'],['members','Membros'+(gm&&pending.length?' ('+pending.length+')':'')],...(bank38(o)?[]:[['army','Quartel']]),...(access39(o)&&!bank38(o)?[['store39','Armazém']]:[]),...(allowed28(o,'vault')?[['vault','Tesouraria']]:[]),['diplomacy','Diplomacia'],...(gm?[['roles','Cargos']]:[])].map(([k,t])=>iconBtn(t,k,'orgPage',k,orgPage===k)).join('')+(bank38(o)&&!atWar(o)?'':iconBtn(atWar(o)?'Em batalha':'Arena de Guerra','war','tab',3,atWar(o)))+(o.preset27===9?iconBtn('Banco','bank','tab',1):'')+'</div>'
 if(focus27.startsWith('card:'))return nav+dossier27(o)
 if(orgPage==='store39'&&access39(o)&&!bank38(o))return nav+store39(o)
 if(orgPage==='roles'&&gm)return nav+settings28(o)
 if(orgPage==='vault'&&allowed28(o,'vault'))return nav+payrollView28(o)+(!bank38(o)&&W().bank.loans.some(x=>x.org40===o.id)?head('Crédito · '+W().bank.title)+loans40(o):'')
 if(orgPage==='diplomacy')return nav+relationsView28(o,all)
 if(orgPage==='hierarchy')return nav+chart27(o)
 if(orgPage==='members'){if(gm&&!identity(pid))pid=people()[0]?.marketId||(state.journal?.npcs?.length?'npc:'+state.journal.npcs[0].id:'');return nav+memberList27(o,pending)}
 if(orgPage==='army'&&!bank38(o))return nav+barracks38(o,troops)
 const rivals=all.filter(x=>o.conflicts.includes(x.id))
 return nav+banner27(o)+(allowed28(o,'vault')?status43(o):'')+row('Liderança · '+E(lead(o)))+(o.successionLog44?.length?more('Sucessões',o.successionLog44.map(r=>row(E(date(r.until)+' · '+r.name+' → '+r.successor))).join('')):'')+(access39(o)&&actor39(o)?more('Doar moedas',donation39(o)):'')+
 row([['Membros',roster(o).length],...(bank38(o)?[]:[['Reserva',o.count]]),...(allowed28(o,'vault')?[['Tesouro',funds39(o)]]:[])].map(([t,n])=>`<div class="stat26"><small>${t}</small><strong>${n}</strong></div>`).join(''))+
 (rivals.length?row('Incompatível com '+rivals.map(x=>btn(x.title,'org',x.id)).join('')):'')+
 (person(pid)&&!lost44(pid)?box(row(E(name(pid))+(m?' · '+E(rankTitle30(o.ranks[m.rank],pid))+(can(o,pid)?' · Comando autorizado':'')+' · '+gold28(rule28(o,m.rank).pay)+'/mês':gm?btn('Gerenciar membros','orgPage','members'):request?btn('Cancelar pedido','withdraw'):btn('Pedir entrada','apply','','lit')))):'')+
 (gm?row(iconBtn('Editar organização','edit','modify','')+(!active(o)?btn('Excluir','delete'):'')):'')
}

// Arena de Guerra. O efetivo é sempre derivado dos PV do card.
const can=(o,k)=>grant28(o,'command',k)
const living41=x=>Math.ceil(x.hp/x.m.pv)
const field41=x=>x.hp>0&&!x.retired
const broken41=x=>field41(x)&&living41(x)<x.m.min
const formed41=x=>!x.hero&&field41(x)&&!broken41(x)
const cover41=s=>s.cards.some(x=>!x.back&&formed41(x))
const count=s=>s.cards.filter(x=>!x.hero&&field41(x)).reduce((n,x)=>n+living41(x),0)
const units41=w=>w.sides.flatMap(s=>s.cards)
const side41=(w,x)=>team42(w,x)
const order41=w=>units41(w).sort((a,b)=>b.roll+b.m.ini-a.roll-a.m.ini||b.roll-a.roll||a.tie-b.tie)
const current41=w=>order41(w)[w.turn]

let trace46=null
function roll46(d){
 const n=1+Math.floor(Math.random()*d)
 if(trace46)trace46.push({d,n})
 return n
}
const initiative46=x=>x.m.name+' · '+x.roll+' '+signs41(x.m.ini)+' = '+(x.roll+x.m.ini)

function pending48(w,units,anchor=''){
 w.pending48={ids:units.map(x=>x.id),anchor}
 dlg.scrollTop=0
}
function pool48(w){
 const index=new Map(units41(w).map(x=>[x.id,x]))
 return w.pending48.ids.map(k=>index.get(k))
}
function initiative48(w){
 const pool=pool48(w),left=pool.filter(x=>x.roll===null&&field41(x)).length,reinforce=!!w.pending48.anchor
 const cards=pool.map(x=>{
  const done=x.roll!==null,active=field41(x),label=org(x.owner).title
  return `<article class="initCard48 ${color41(w,x)}">${art41(x)}<div><b>${E(x.m.name)}</b><small>${E(label)}</small><strong>${!active?'Fora de combate':done?x.roll+' '+signs41(x.m.ini)+' = '+(x.roll+x.m.ini):'Iniciativa '+signs41(x.m.ini)}</strong></div>${active&&!done?btn('Rolar D20','one48',x.id):''}</article>`
 }).join('')
 return `<section class="initiative48"><div class="tools48">${head(reinforce?'Iniciativa dos reforços':'Iniciativa dos combatentes')}<span>${pool.length-left} / ${pool.length}</span>${btn('Dados','freeDice201')}${left?btn('Rolar todas','all48','','lit'):btn(reinforce?'Confirmar reforços':'Iniciar batalha','begin48','','lit')}</div><div class="pool48">${cards}</div></section>`
}
function roll48(w,k,all){
 const todo=pool48(w).filter(x=>x.roll===null&&field41(x)&&(all||x.id===k))
 if(!todo.length)fail('Nenhuma iniciativa pendente.')
 for(const x of todo){
  x.roll=die41(20)
  log41(w,'Iniciativa · '+org(x.owner).title+' · '+initiative46(x))
 }
 if(w.pending48.anchor)w.turn=order41(w).findIndex(x=>x.id===w.pending48.anchor)
 if(!all)return {title:'Iniciativa · '+todo[0].m.name,dice:[{d:20,n:todo[0].roll}],lines:[initiative46(todo[0])]}
}
function begin48(w){
 const pool=pool48(w),anchor=w.pending48.anchor
 if(pool.some(x=>field41(x)&&x.roll===null))fail('Ainda faltam iniciativas.')
 for(const x of pool)if(x.roll===null)x.roll=die41(20)
 pool.forEach(markStrength)
 delete w.pending48
 const order=order41(w)
 const idx=order.findIndex(x=>x.id===anchor&&field41(x))
 w.turn=idx<0?order.findIndex(field41):idx
 if(idx<0){w.used=false;react42(w,current41(w),null,'No início do próprio turno')}
 reset41();dlg.scrollTop=0
}

function orderView46(w){
 return `<div class="order46" role="list">${order41(w).filter(field41).map(x=>`<div class="rollRow46 ${current41(w)===x?'lit':''}" role="listitem" ${current41(w)===x?'aria-current="true"':''}>${art41(x)}<span>${E(x.m.name)}<small>${E(org(x.owner).title)}</small></span><b>${x.roll} ${signs41(x.m.ini)} = ${x.roll+x.m.ini}</b></div>`).join('')}</div>`
}
function players46(w){
 const positions=w.sides.flatMap(s=>s.ids.filter(k=>!mourning39(org(k))).flatMap(k=>[['f'+k,org(k).title+' · Frente'],['b'+k,org(k).title+' · Retaguarda']]))
 const rows=people().filter(p=>p.marketId&&p.name&&!lost44(p.marketId)).map(p=>{
  const k=p.marketId,x=units41(w).find(y=>y.hero===k),out=!x||x.removed46
  const blocked=busy42(k)||!p.hp||!positions.length
  const action=out?blocked?'<small>Indisponível</small>':form('join46',hidden39('player46',k)+sel('Organização e linha','place46',positions,x&&'f'+x.owner),x?'Retornar':'Entrar'):btn('Retirar','leave46',x.id)
  return `<div class="roster46">${avatar(k)}<span>${E(p.name)}<small>${out?p.hp+' PV':E(org(x.owner).title)+(x.retired?' · Recuou':' · '+x.hp+' PV')}</small></span>${action}</div>`
 })
 return rows.join('')||'Nenhum jogador cadastrado.'
}
function join46(w,f){
 const k=f.player46,p=person(k),old=units41(w).find(y=>y.hero===k),owner=f.place46?.slice(1),s=coalition42(w,owner)
 if(!p||!s||!['b','f'].includes(f.place46[0])||!p.hp||lost44(k)||busy42(k)||mourning39(org(owner))||old&&!old.removed46)fail('Entrada indisponível.')
 const now=current41(w),x=createHero42(k,owner,f.place46[0]==='b')
 if(old){
  const prior=home42(w,old)
  if(s!==prior&&prior.cards.length===1)fail('O lado de origem precisa de outro participante.')
  x.roll=old.roll;x.tie=old.tie;x.m.ini=old.m.ini;x.id=old.id
  prior.cards.splice(prior.cards.indexOf(old),1)
 }
 s.cards.push(x)
 w.turn=order41(w).indexOf(now)
 log41(w,org(owner).title+' · '+(old?'Retorno':'Entrada')+' · '+x.m.name)
 if(!old)pending48(w,[x],now.id)
 reset41();notice=p.name+' · '+org(owner).title
 return old?null:x
}
async function leave46(w,k){
 const x=find(units41(w),k)
 if(!x?.hero||!person(x.hero)||x.removed46)fail('Jogador indisponível.')
 if(!await openSiteDialog({title:'Retirar da guerra?',message:x.m.name+' · '+org(x.owner).title+(field41(x)&&home42(w,x).cards.filter(field41).length===1?'\nÉ o último participante ativo deste lado. A guerra será encerrada.':''),confirm:true,okText:'Retirar'}))return
 const turn=current41(w)===x
 writeHeroes42(w)
 x.removed46=true;x.retired=true
 log41(w,x.m.name+' · Retirado pelo mestre')
 conclude41(w)
 if(turn&&!w.end){w.used=true;next41(w)}
 reset41()
}
async function dice46(title,dice,lines){
 if(!dice.length||typeof $('diceDialog').showModal!=='function')return
 const visible=dice.filter(t=>dieTypes.includes(t.d)).slice(0,40)
 const groups=[]
 for(const t of dice){
  const last=groups.at(-1)
  if(last?.d===t.d){last.count++;last.sum+=t.n}
  else groups.push({d:t.d,count:1,sum:t.n})
 }
 const label=[groups.map(g=>g.count+'d'+g.d+' = '+g.sum).join('   ·   '),...lines].join('\n')
 if(!visible.length)return openSiteDialog({title,message:label})
 const el=$('diceDialog')
 el.classList.add('warDice46')
 try{await chestSecurityDiceVisual(title+(visible.length<dice.length?' · '+visible.length+' de '+dice.length+' dados animados':''),visible.map(t=>t.d),()=>({label,value:true}),visible.map(t=>t.n))}
 finally{el.classList.remove('warDice46')}
}
function glyph46(a){
 const key=a.name.toLowerCase()
 const paths={
 shield:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z M12 3v18M4 10h16',
 heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
 burst:'M12 1l2 8 8-3-6 6 6 6-8-3-2 8-2-8-8 3 6-6-6-6 8 3Z',
 arrow:'M3 21 21 3M14 4l7-1-1 7M3 15v6h6M5 5q12 0 14 14Z',
 twin:'M3 3l5 2 12 15m-5-2 4-4M21 3l-5 2L4 20m5-2-4-4',
 flame:'M12 2Q16 9 9 12L7 7Q-3 20 12 22q15-2 5-16l-1 6Z',
 sword:'M21 3l-2 6-10 9-3-3L15 5Z M4 12l8 8M7 17l-5 5'
 }
 const type=a.effect==='Cura'?'heal':/CA|Interceptação|Redução/.test(a.effect)&&!a.effect.startsWith('Dano')?'shield':/flech|disparo|tiro/.test(key)?'arrow':/tempestade|cataclismo|frenesi/.test(key)?'flame':a.kind==='Magia'||a.effect==='Purificação'?'burst':a.kind==='Habilidade'?'twin':'sword'
 return `<svg viewBox="0 0 24 24" fill="#a06d3744" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[type]}"/></svg>`
}

const artNames47={
 'Ataque coordenado':'Golpe Poderoso','Formação defensiva':'Postura Defensiva','Investida coletiva':'Ataque Giratório',
 'Disparo coordenado':'Disparo Duplo','Ataque montado':'Ataque Imprudente','Investida de Cavalaria':'Golpe Brutal','Atropelamento':'Rajada de Golpes',
 'Golpe de escudos':'Palma Atordoante','Muralha de Aço':'Postura Defensiva','Interceptação':'Proteção Sagrada',
 'Rajada Arcana':'Míssil Arcano','Tempestade Arcana':'Faísca Elétrica','Barreira Arcana':'Escudo Arcano','Cataclismo':'Surto Mágico',
 'Graça Divina':'Cura Divina','Bênção Celestial':'Bênção',
 'Ataque Selvagem':'Forma Selvagem','Frenesi Sanguinário':'Fúria','Ataque em Matilha':'Emboscada'
}
function skill47(v){
 const name=artNames47[v.name]||v.name
 const spell=SPELL_LIBRARY.find(x=>x.name===name)
 if(spell)return spellImage(spell)
 const alt=({'Cura':'Cura Divina','Bônus de CA':'Proteção Sagrada','Redução de dano':'Postura Defensiva','Interceptação':'Proteção Espiritual','Purificação':'Purificação'})[v.effect]||(v.reach==='Ambas as linhas'?'Tiro Preciso':'Golpe Poderoso')
 return skillImage(SKILL_LIBRARY.find(x=>x.name===name)||SKILL_LIBRARY.find(x=>x.name===alt))
}

function actionIcon46(x,v,i,art,why,control){
 const desc=[v.name,describe41(x,v),v.reach,v.note,why].filter(Boolean).join(' · ')
 art ||= skill47(v)
 const image=art?`<img alt="" src="${E(art)}">`:glyph46(v)
 return `<button type="button" data-r="choose41" data-k="${i}" class="act46 ${x.cd[i]?'cool46':''}" aria-label="${E(desc)}" aria-disabled="${!!(!control||why)}" data-hint46="${E(desc)}">${image}${x.cd[i]?'<b>'+x.cd[i]+'</b>':v.mana?'<small>'+rates41(x,v)+'</small>':''}</button>`
}
function hint46(e){
 const el=e.target.closest?.('[data-hint46]'),line=dlg.querySelector?.('.hint46')
 if(line&&el)line.textContent=el.dataset.hint46
}
dlg.addEventListener('pointerover',hint46)
dlg.addEventListener('focusin',hint46)

dlg.addEventListener('click',e=>{
 for(const menu of dlg.querySelectorAll('.menu46[open]'))if(!menu.contains(e.target))menu.open=false
},true)

const die41=roll46
const mod41=(x,k)=>Rules.mod((x.m.attrs[names.indexOf(k)]??10)+bonus42(x,k))
const category41=m=>m.category.trim().normalize('NFC').toLocaleLowerCase('pt-BR')
const fx41=(x,k)=>x.fx.find(f=>f.k===k)
const armor41=x=>condition42(x,'Paralisado')?0:Math.max(0,x.m.ca+bonus42(x,'CA')+(fx41(x,'armor')?.value||0)-(fx41(x,'penalty')?.value||0))
const rates41=(x,a)=>a.mana*living41(x)
const troop41=(w,x)=>x.m.name+' · '+org(x.owner).title
const signs41=v=>v>=0?'+'+v:String(v)
function log41(w,msg){w.log.unshift('R'+w.round+' · '+msg)}
function buffs41(x,k,a,source){
 x.fx=x.fx.filter(f=>f.k!==k)
 x.fx.push({k,source:source.id,value:a.value,left:Math.max(1,a.duration)})
}
// Só o dano usa o efetivo de abertura. null mantém a perda da
// compensação até a próxima rodada, mesmo se a formação for restaurada.
function markStrength(x){
 if(!x.hero)x.roundStrength=formed41(x)?living41(x):null
}
function formula41(x,a,y){
 if(broken41(x)){
  const n=living41(x),r=n/x.m.min,die=y?.hero?a.single.die:a.troop.die
  return {n:1,d:Math.min(die,n===1?4:r<.4?6:r<.7?8:10),pct:100}
 }
 const t=y?.hero?a.single:a.troop
 const offensive=['Dano','Dano e atordoamento','Dano e penalidade de CA'].includes(a.effect)
 const strength=offensive&&formed41(x)?(x.roundStrength??living41(x)):living41(x)
 return {n:t.base+Math.floor(strength/t.step)*t.extra,d:t.die,pct:t.percent}
}
function targets41(w,x,a){
 const s=side41(w,x)
 const allies=ranks42(w,s).filter(field41)
 if(a.effect==='Purificação'||a.clean)return units41(w).filter(y=>field41(y)&&x!==y&&(team42(w,y)===s||home42(w,y)===s))
 if(a.rule==='self'||a.reach==='Próprio batalhão')return [x]
 if(a.reach==='Aliado')return allies.filter(y=>x!==y&&(!a.effect.startsWith('Interceptação')||!x.hero))
 if(a.rule==='ally'||a.reach==='Aliado ou próprio')return allies
 const enemyCards=ranks42(w,w.sides.find(z=>z!==s))
 const enemies=enemyCards.filter(y=>field41(y)&&(!y.back||a.reach==='Ambas as linhas'||!cover41({cards:enemyCards})))
 if(a.control)return enemies.filter(y=>!fx41(y,'control')&&(y.hero||reserved42(w,s)<6))
 return a.rule==='any'?[...allies,...enemies]:enemies
}
function blocked41(w,x,i,live=null){
 const a=x.m.actions[i]
 if(w.end||x!==current41(w)||!field41(x)||!a)return 'Fora do turno'
 if(w.used)return 'Ação realizada'
 if(disabled42(x))return fxLabel42(disabled42(x))
 if(broken41(x)&&i!==0)return 'Sem formação'
 if(x.cd[i])return 'Recarga · '+x.cd[i]
 if(x.mp<rates41(x,a))return 'PM insuficientes'
 if(a.trigger)return a.trigger
 if(x.hero){const reason=heroReady42(x,live||a);if(reason)return reason}
 if(!targets41(w,x,a).length)return a.control&&reserved42(w,side41(w,x))>=6?'Formação cheia':'Sem alvo'
 return ''
}
function cleanGuard41(w){
 const live=units41(w).filter(formed41)
 for(const x of units41(w))x.fx=x.fx.filter(f=>f.k!=='guard'||live.some(y=>y.id===f.source&&side41(w,y)===side41(w,x)))
}
function hit41(w,x,amount,area,entry){
 const guard=fx41(x,'guard'),source=guard&&find(units41(w),guard.source)
 if(!area&&amount&&source&&formed41(source)&&source!==x){
  x.fx=x.fx.filter(f=>f!==guard)
  const share=Math.round(amount*guard.value/100)
  amount-=share
  entry.push('Interceptação · '+source.m.name)
  hit41(w,source,share,true,entry)
 }
 const was=living41(x),loss=Math.min(x.hp,Math.round(amount*(100-(fx41(x,'wall')?.value||0))/100))
 // Guerras salvas antes da atualização começam a contar no primeiro dano.
 if(!x.hero&&x.roundStrength===undefined)markStrength(x)
 x.hp-=loss
 const now=living41(x)
 if(!x.hero&&now<x.m.min)x.roundStrength=null
 if(now<was&&!x.hero)x.mp=Math.floor(x.mp*now/was)
 entry.push(x.m.name+' −'+loss+' PV'+(now<was&&!x.hero?' · '+(was-now)+' baixa'+(was-now===1?'':'s'):'')+(!now?' · Eliminado':was>=x.m.min&&broken41(x)?' · Quebra de formação':''))
 cleanGuard41(w)
}
// Adaptação de fichas para o tabuleiro. A Arena comum não recebe participantes temporários.
const condition42=(x,label)=>x.fx.find(f=>f.k==='ail'&&f.label===label)
const disabled42=x=>fx41(x,'stun')||condition42(x,'Paralisado')||condition42(x,'Caído')
const bonus42=(x,label)=>x.fx.filter(f=>f.k==='buff'&&f.label===label).reduce((n,f)=>n+f.value,0)
function actor42(x){
 const who=identity(x.hero)
 if(!who)fail('A ficha do participante está indisponível.')
 if(person(x.hero))return {kind:'player',playerId:x.hero,conditions:[],powerBuffs:who.restState?.potionBuffs||[]}
 const b=npcForBattle(who)
 if(x.gear)b.equipment=x.gear
 return {kind:'beast',npcId:who.id,name:who.name,beast:b,hp:x.hp??b.hp,mp:x.mp??b.mp,conditions:[]}
}
function createHero42(k,owner,back){
 const x={hero:k,id:id(),owner,initial:1,back,roll:null,tie:Math.random(),fx:[],cd:[]}
 const u=actor42(x),d=arenaData(u),p=person(k)
 if(!d.hp)fail(d.name+' está sem PV.')
 if(!p)x.gear=u.beast.equipment
 const attrs=(p?effectiveAttrs(p):u.beast.attrs).map((v,i)=>v+powerBonus(u,names[i]))
 x.hp=d.hp;x.mp=d.mp
 x.m={min:1,max:1,attrs,name:d.name,ca:d.ca,ini:d.initiative,pv:d.maxHP,pm:d.maxMP,level:d.level,description:p?p.class:u.beast.description||'',actions:[]}
 for(const v of p?.restState?.conditions||[]){
  const label=conditionKindOf(v)
  if(label&&label!=='Controlado')x.fx.push({k:label==='Atordoado'?'stun':'ail',label,source:x.id,value:0,left:Math.max(1,v.remaining??1),dot:conditionDot(label)?v.dice:null})
 }
 refresh42(x)
 return x
}
function actions42(x,u){
 const p=person(x.hero),actions=[]
 const attacks=arenaAttackOptions(u)
 for(const o of attacks){
  const weapon=o.weapon,reach=weapon?.attack==='Físico'?'Frente ou retaguarda exposta':'Ambas as linhas'
  actions.push({key:'atk:'+o.key,name:o.name,kind:'weapon',reach,targets:1,effect:'Dano',mana:number(o.cost),hit:o.requiresHit,accuracy:o.hit,cooldown:number(o.cooldown),cooldownUnit:o.cooldownUnit,rule:o.target==='Aliados'?'ally':'enemy',text:diceText(o.dice),opt:o})
 }
 for(const kind of ['skill','spell'])for(const s of powerList(u,kind)){
  const q=powerProfile(u,s),active=powerEffects(q)
  const effects=active.length?active:(q.effects||[]).filter(v=>v.trigger&&v.trigger!=='Ao usar')
  if(!effects.length)continue
  const trigger=active.length?'':effects[0].trigger
  const weapon=effects.some(e=>e.kind==='Dano adicional à arma')
  const e=effects.find(t=>powerTargetRule(t,s,kind)!=='self')||effects[0]
  const rule=powerTargetRule(e,s,kind),all=kind==='skill'&&e.target?.startsWith('Todos')
  const control=effects.some(t=>t.kind==='Aplicar condição'&&t.condition==='Controlado')
  const range=weapon&&attacks[0]?.weapon?.attack==='Físico'?'Frente ou retaguarda exposta':'Ambas as linhas'
  const reach=({self:'Próprio personagem',ally:'Aliados',any:'Qualquer alvo'})[rule]||range
  const cost=number(q.cost)
  actions.push({key:powerKey(kind,s),name:s.name,kind,trigger,rule,all,control,controlDC:effects.find(t=>t.condition==='Controlado')?.dc??15,clean:e.kind==='Remover condição'&&e.condition==='Controlado',reach,targets:all?999:kind==='spell'&&s.multiple?Math.max(1,number(s.maxTargets)):1,
   hit:kind==='spell'?s.requiresHit:e.requiresHit,accuracy:0,effect:control?'Dominação Mental':e.kind,mana:q.costType==='PM'?cost:0,blood:q.costType==='PV'?cost:0,
   charge:kind==='spell'?number(q.chargeCost):0,cooldown:number(q.cooldown),cooldownUnit:q.cooldownUnit,duration:q.duration,note:s.description||'',
   text:control?'INT + nível':effects.map(t=>[t.condition||t.bonusKind&&t.kind.startsWith('Bônus')&&t.bonusKind||t.kind,t.dice&&diceText(t.dice)!=='0'?diceText(t.dice):''].join(' ').trim()).join(' · '),
   effects,q,s,opt:weapon?attacks[0]:null,needs:weapon,shots:Math.max(1,Math.min(100,number(q.attackCount)))})
 }
 return actions
}
function refresh42(x){
 const u=actor42(x),r=person(x.hero)?.restState
 const d=arenaData(u)
 x.m.ca=d.ca;x.m.level=d.level
 x.m.attrs=(person(x.hero)?effectiveAttrs(person(x.hero)):u.beast.attrs).map((v,i)=>v+powerBonus(u,names[i]))
 const old=new Map(x.m.actions.map((a,i)=>[a.key,x.cd[i]]))
 x.m.actions=actions42(x,u).map(({s,q,effects,opt,...meta})=>meta)
 x.cd=x.m.actions.map(a=>old.get(a.key)??number(r?.cooldowns?.[a.key]))
}
function writeHeroes42(w){
 if(!w)return
 for(const x of units41(w)){
  if(!x.hero||x.retired)continue
  const p=person(x.hero)
  if(!p)continue
  p.hp=x.hp;p.mp=x.mp
  const r=p.restState??={conditions:[]};r.cooldowns??={};r.cooldownUnits??={}
  r.conditions=x.fx.filter(f=>f.k==='ail'||f.k==='stun').map(f=>({
   id:f.token??=id(),kind:f.k==='stun'?'Atordoado':f.label,remaining:f.left,durationUnit:'Turnos próprios',dice:f.dot||{fixed:0},resistance:'none',attr:'Constituição',dc:10,sourceId:null,tick:false,focus:0
  }))
  x.m.actions.forEach((a,i)=>{
   if(a.kind==='weapon')return
   r.cooldowns[a.key]=x.cd[i];r.cooldownUnits[a.key]=clockUnit(a.cooldownUnit)
  })
 }
}
function heroReady42(x,a){
 const live=a.opt||a.s?a:actions42(x,actor42(x)).find(v=>v.key===a.key)
 if(!live)return 'Ação indisponível'
 if(live.needs&&!live.opt)return 'Sem arma ativa'
 if(live.opt?.blocked)return 'Sem munição'
 const ammo=live.opt?.weapon?.ammo,cost=Math.max(1,number(ammo?.cost))
 if(ammo?.enabled&&ammo.current<cost*(live.q?.ammoPerAttack===false?1:live.shots||1))return 'Sem munição'
 if(live.blood&&x.hp<=live.blood)return 'PV insuficientes'
 if(live.charge&&number((person(x.hero)&&activeWeapon(person(x.hero)))?.charges?.current)<live.charge)return 'Cargas insuficientes'
 return ''
}
function rollSet42(dice,crit){
 let n=number(dice?.fixed)
 for(const d of DICE_KINDS)for(let j=0;j<Math.min(320,number(dice?.[d])*(crit?2:1));j++)n+=die41(+d)
 return n
}
function afflict42(w,x,t,e,line){
 if(e.condition==='Controlado')return control42(w,x,t,e,line)
 if(e.resistance?.startsWith('Inicial')){
  const score=die41(20)+mod41(t,e.resAttr||'Constituição')
  line.push(e.resAttr+' '+score+' / CD '+e.dc)
  if(score>e.dc){line.push('Resistiu');return}
 }
 const k=e.condition==='Atordoado'?'stun':'ail'
 t.fx=t.fx.filter(f=>k==='stun'?f.k!=='stun':f.label!==e.condition)
 t.fx.push({k,label:e.condition,left:Math.max(1,e.turns||1),source:x.id,value:0,dot:conditionDot(e.condition)?e.dice:null})
 line.push(e.condition)
}
function heroAction42(w,x,i,selected,reaction=false){
 const u=actor42(x),a=actions42(x,u).find(action=>action.key===x.m.actions[i].key)
 const p=person(x.hero),o=a.opt,weapon=o?.weapon,lines=[],results=[]
 const targets=a.all?targets41(w,x,a):selected
 const effects=a.effects||[{kind:'Dano adicional à arma',target:'Um inimigo'}]
 const shots=a.shots||1
 if(a.mana>x.mp||a.blood>=x.hp)fail('Recursos insuficientes.')
 x.mp-=a.mana;x.hp-=a.blood||0
 if(a.charge)activeWeapon(p).charges.current-=a.charge
 x.cd[i]=a.cooldown;w.used=true
 const applyCast=cast25(casting25(u,a.s,a.kind),a.s,effects.some(offensive25)?targets[0]:null)
 for(let shot=0;shot<shots;shot++){
  if(!targets.some(field41))break
  if(weapon?.ammo?.enabled&&(shot===0||a.q?.ammoPerAttack!==false))weapon.ammo.current-=Math.max(1,number(weapon.ammo.cost))
  const charged=weapon&&o.charged&&chargeReady(weapon),chargedHit=charged&&weapon.charges.trigger!=='Ao atacar'
  if(charged){
   if(!chargedHit)weapon.charges.current-=Math.max(1,number(weapon.charges.cost))
   weapon.chargeArmed=false
  }
  let spent=false
  const hits=new Map()
  for(const e of effects){
   if(reaction&&e.trigger!==a.trigger)continue
   const rule=a.kind==='weapon'?a.rule:powerTargetRule(e,a.s,a.kind)
   const group=rule==='self'?[x]:rule==='ally'&&a.rule==='enemy'?[x]:targets
   for(const t of group){
    if(!field41(t))continue
    const line=[],before=t.hp,armed=e.kind==='Dano adicional à arma',damage=armed||e.kind==='Dano independente'
    const needs=armed?a.kind==='weapon'?a.hit:true:a.kind==='spell'?a.hit:e.requiresHit||damage
    let crit=false
    if(needs){
     if(!hits.has(t.id)){
      const d=die41(20),attr=a.kind==='spell'?a.s.attribute:e.attr||'Força'
      const bonus=(armed?o.hit:mod41(x,attr)+x.m.level+1+(p?equipmentBonus(p,'Acerto'):0)+powerBonus(u,'Acerto'))+bonus42(x,'Acerto')
      const ca=armor41(t)+(condition42(x,'Cego')?5:0)
      const hit=d===20||(d!==1&&d+bonus>ca)
      hits.set(t.id,{d,hit})
      line.push('d20 · '+d+' '+signs41(bonus)+' / CA '+ca)
      if(!hit){lines.push(t.m.name+' · '+line.join(' · ')+' · Errou');results.push({id:t.id,hit:false,delta:0})}
     }
     if(!hits.get(t.id).hit)continue
     crit=hits.get(t.id).d===20
    }
    if((e.chance??100)<100&&die41(100)>e.chance)continue
    if(damage){
     const {add,used}=applyCast(t,e,armed)
     let amount=rollSet42(e.dice,crit)+bonus42(x,'Dano')+add
     if(used===13)amount+=die41(8)+die41(8)
     if(add)line.push('Bônus '+signs41(add))
     if(used)line.push(alName[used])
     if(armed){
      amount+=rollSet42(o.dice,crit)+number(o.fixed)
      if(charged){
       amount+=rollSet42(o.extraDamage,crit)
       if(chargedHit&&!spent){weapon.charges.current-=Math.max(1,number(weapon.charges.cost));spent=true}
      }
     }else amount+=powerBonus(u,'Dano')
     if(crit)line.push('Crítico')
     hit41(w,t,Math.max(0,amount-(condition42(x,'Exausto')?5:0)),a.targets>1,line)
     if(field41(t)&&(used===7||used===13)){
       const condition=used===7?'Envenenado':'Queimando';
       if(!condition42(t,condition))afflict42(w,x,t,{condition,turns:2,dice:used===7?{4:2}:{6:1}},line)
     }
    }else if(e.kind==='Restaurar PV'||e.kind==='Restaurar PM'){
     const hp=e.kind==='Restaurar PV',key=hp?'hp':'mp',max=hp?t.m.pv*t.initial:t.m.pm*living41(t)
     const gain=Math.max(0,Math.min(rollSet42(e.dice,false)+applyCast(t,e).add,max-t[key]));t[key]+=gain
     line.push('+'+gain+(hp?' PV':' PM'))
    }else if(e.kind==='Aplicar condição')afflict42(w,x,t,e,line)
    else if(e.kind==='Remover condição'){
     t.fx=t.fx.filter(f=>f.label!==e.condition&&!(e.condition==='Controlado'&&f.k==='control')&&!(e.condition==='Atordoado'&&f.k==='stun'))
     line.push('Remoção · '+e.condition)
    }else if(e.kind==='Bônus de atributo/estatística'){
     t.fx=t.fx.filter(f=>!(f.k==='buff'&&f.source===x.id&&f.label===e.bonusKind))
     t.fx.push({k:'buff',label:e.bonusKind,value:number(e.amount),left:Math.max(1,e.duration||a.q.duration||1),source:x.id})
     line.push(e.bonusKind+' '+signs41(number(e.amount)))
    }else line.push(e.details||a.note||a.name)
    lines.push(t.m.name+' · '+line.join(' · '));results.push({id:t.id,hit:true,delta:t.hp-before})
   }
  }
 }
 w.last={title:a.name,lines,results}
 log41(w,troop41(w,x)+' · '+a.name+' → '+lines.join(' / '))
 if(!reaction)postHit42(w,x,results)
 conclude41(w)
}

function react42(w,unit,other,trigger){
 if(!unit.hero||!field41(unit)||disabled42(unit)||w.end)return
 const u=actor42(unit),list=actions42(unit,u)
 for(const a of list){
  if(a.trigger!==trigger||!field41(unit)||w.end)continue
  const i=unit.m.actions.findIndex(z=>z.key===a.key)
  if(i<0||unit.cd[i]||heroReady42(unit,a)||a.mana>unit.mp||a.blood>=unit.hp)continue
  const effect=a.effects[0],mode=effect.autoTarget
  let valid=targets41(w,unit,a)
  if(mode==='Próprio personagem')valid=[unit]
  else if(mode==='Atacante'||mode==='Alvo do ataque')valid=other&&field41(other)?[other]:[]
  else if(mode==='Aliado com menor % de PV')valid=valid.sort((p,q)=>p.hp/(p.initial*p.m.pv)-q.hp/(q.initial*q.m.pv))
  else if(valid.includes(other))valid=[other]
  if(!valid.length)continue
  const active=w.used,prev=w.last
  heroAction42(w,unit,i,valid.slice(0,a.targets),true)
  const result=w.last
  w.used=active
  if(prev){prev.lines.push(unit.m.name+' · '+result.title+' · '+result.lines.join(' / '));w.last=prev}
 }
}
function postHit42(w,x,results){
 for(const r of results){
  const y=find(units41(w),r.id)
  if(!y||x===y||!field41(x)||team42(w,x)===team42(w,y)||r.hit&&r.delta>=0)continue
  const triggers=[[y,x,'Ao receber ataque']]
  if(!r.hit)triggers.push([y,x,'Ao esquivar de um ataque'])
  else triggers.push([x,y,'Ao acertar ataque'],[y,x,'Ao receber dano'])
  for(const [owner,target,trigger] of triggers){
   if(!owner.hero||!field41(owner))continue
   const u=actor42(owner)
   for(const item of effectSources(u))for(const e of item.effects||[]){
    if(e.trigger!==trigger.replace(' ataque',' um ataque')&&e.trigger!==trigger)continue
    if(!effectChargeAvailable(item,e,{o:{}})||die41(100)>number(e.chance??100))continue
    const label=effectCondition(e),dice=effectDice(e.intensity)
    const line=[item.name+' · '+e.kind]
    if(label&&field41(target))afflict42(w,owner,target,{...e,turns:e.duration,condition:label,dice,dc:e.dc??10,resAttr:e.resAttr||'Constituição'},line)
    else if(e.kind==='Roubo de vida'&&dice&&r.delta<0){
     const gain=Math.max(0,Math.min(-r.delta,rollSet42(dice,false),owner.m.pv-owner.hp))
     owner.hp+=gain;line.push('+'+gain+' PV')
    }else if(e.kind==='Reflexão de dano'&&dice&&r.delta<0&&field41(target))hit41(w,target,Math.max(0,Math.min(-r.delta,rollSet42(dice,false))),false,line)
    else if(e.kind==='Contra-ataque'&&dice&&field41(target)&&!disabled42(owner)){
     const o=arenaAttackOptions(u)[0],roll=die41(20)
     if(o?.blocked)continue
     if(o?.weapon?.ammo?.enabled)o.weapon.ammo.current-=Math.max(1,number(o.weapon.ammo.cost))
     if(roll===20||(roll!==1&&roll+(o?.hit??mod41(owner,'Força')+owner.m.level+1)>armor41(target)))hit41(w,target,Math.max(0,rollSet42(dice,roll===20)),false,line)
     else line.push('Errou')
    }else continue
    if(e.charged){item.charges.current-=Math.max(1,number(e.cost));item.chargeArmed=false}
    w.last.lines.push(line.join(' · '));log41(w,line.join(' · '))
   }
   react42(w,owner,target,trigger)
  }
 }
}

// Os cards continuam vinculados à reserva de origem, inclusive sob controle.
const coalition42=(w,k)=>w?.sides.find(s=>s.ids.includes(k))
const home42=(w,x)=>coalition42(w,x.owner)
const team42=(w,x)=>fx41(x,'control')?w.sides.find(s=>s!==home42(w,x)):home42(w,x)
const ranks42=(w,s)=>units41(w).filter(x=>team42(w,x)===s)
const commandOrg42=(w,x)=>org(fx41(x,'control')?.master||x.owner)
const force42=o=>{
 const s=coalition42(W().war,o.id)
 return s?{id:o.id,cards:s.cards.filter(x=>!x.hero&&x.owner===o.id)}:null
}
const reserved42=(w,s)=>units41(w).filter(x=>!x.hero&&field41(x)&&(home42(w,x)===s||team42(w,x)===s)).length
const labels42=s=>s.ids.map(k=>org(k).title).join(' + ')
const categoryCode42=(i,j)=>i+'a'+j
const bench42=(o,key)=>quarter38(o).stock.find(t=>t.key===key)?.n||0
const dc42=n=>n<=10?20:n<=30?25:n<=60?30:n<=100?35:40
const busy42=k=>arenaState()?.participants.some(x=>x.playerId===k||x.npcId&&'npc:'+x.npcId===k)
function start41(w,f){
 const a=org(f.o0),b=org(f.o1)
 if(w.war||!eligible47(a)||!eligible47(b)||a===b||rel28(a,b)==='alliance'||f.o0!==a.id)fail('Confira os dois exércitos.')
 const chosen=new Set([a.id,b.id])
 const sides=[a,b].map((lead,i)=>{
  const s={id:lead.id,ids:[lead.id],cards:deploy41(lead,i,f)}
  w.orgs.forEach((o,j)=>{
   const code=categoryCode42(i,j)
   if(!Object.keys(f).some(k=>k.startsWith('pick'+code+'_')))return
   if(chosen.has(o.id)||!eligible47(o)||s.ids.some(k=>!together47(org(k),o)))fail('Confira as alianças e os lados da guerra.')
   chosen.add(o.id);s.ids.push(o.id);s.cards.push(...deploy41(o,code,f))
  })
  if(s.cards.length>6)fail('O limite é de seis batalhões por lado, incluindo aliados.')
  return s
 })
 oid=a.id
 const secret=false
 for(const [key,val] of Object.entries(f)){
  if(!key.startsWith('hero42_')||!val)continue
  const k=key.slice(7)
  if(!/^[01][fb]$/.test(val)||lost44(k)||!identity(k)||busy42(k)||!k)fail('Participante indisponível.')
  const side=sides[+val[0]]
  const memberOrg=side.ids.find(t=>member(org(t),k))
  side.cards.push(createHero42(k,memberOrg||side.id,val[1]==='b'))
 }
 for(const s of sides)if(!s.cards.length)fail('Selecione ao menos um participante para '+org(s.id).title+'.')
 for(const l of sides[0].ids)for(const r of sides[1].ids){
  if((l!==a.id||r!==b.id)&&rel28(org(l),org(r))==='alliance')fail('Há organizações aliadas em lados opostos.')
  link28(org(l),org(r),'war')
 }
 const battle={version:42,secret,round:1,turn:0,used:false,sides,log:[]}
 for(const s of sides)for(const k of s.ids){
  const o=org(k),troops=s.cards.filter(x=>!x.hero&&x.owner===k)
  for(const x of troops)increase38(o,x.key,-x.initial)
  record(o,'Mobilização · '+count({cards:troops})+' unidades',secret)
 }
 w.war=battle;pending48(battle,units41(battle))
}
function release41(s,x){
 if(x.retired)return
 if(!x.hero&&x.hp)increase38(org(x.owner),x.key,living41(x))
 x.retired=true
}
// A distribuição fica em rascunho até a confirmação do mestre.
let draft43
function parties43(w){
 const winner=w.end.startsWith('Vitória de ')?(w.winner44??w.sides.findIndex(s=>s.cards.some(field41))):-1
 const sides=w.sides.flatMap((s,i)=>s.ids.map(k=>{
  const o=org(k),cards=s.cards.filter(x=>x.owner===k),army=cards.filter(x=>!x.hero)
  const sent=army.reduce((n,x)=>n+x.sent,0),alive=army.reduce((n,x)=>n+living41(x),0)
  return {o,name:o.title,i,cards,sent,alive,loss:sent-alive,defeat:winner>=0&&winner!==i}
 }))
 const heroes=units41(w).filter(x=>x.hero&&person(x.hero)).map(x=>({p:person(x.hero),name:person(x.hero).name,x}))
 return [...sides,...heroes]
}
function draftFor43(w){
 const key=units41(w)[0].id
 if(draft43?.key!==key)draft43={key,f:{}}
 return draft43
}
function merge43(o,n){
 const a=o.recovery43||[]
 return Array.from({length:Math.max(a.length,n)},(_,i)=>Math.max(a[i]||0,i<n?[50,35,20][i]:0))
}
function lines43(a){
 return a.cards.map(x=>x.m.name+' · '+(x.hero?(x.hero.startsWith('npc:')?'NPC':'Jogador')+' · '+(x.hp?x.hp+' PV':'Fora de combate'):living41(x)+' de '+x.sent+' · '+(x.sent-living41(x))+' baixas')+(x.removed46?' · Retirado':x.retired&&x.hp?' · Recuou':''))
}
const report43=a=>a.name+' · '+a.alive+' de '+a.sent+' retornaram · '+a.loss+' baixas'
function terms43(w,f){
 const all=parties43(w)
 for(const [j,a] of all.entries()){
  a.coins=['g','s','b'].map(k=>num28(f[k+j]||0))
  a.value=coinTotal(a.coins);a.net=a.value;a.xp=a.p?num28(f['xp'+j]||0):0
  a.months=a.defeat?num28(f['months'+j]??3):0
  if(a.months>3)fail('Duração inválida.')
  a.notes=[]
  if(a.xp)a.notes.push(a.xp+' XP')
  if(a.value)a.notes.push('Prêmio de '+coins39(a.value))
 }
 for(const [j,a] of all.entries())if(a.o){
  const amount=coinTotal(['ig','is','ib'].map(k=>num28(f[k+j]||0)))
  if(!amount)continue
  const dest=all[num28(f['to'+j]??all.findIndex(t=>t.o&&t.i!==a.i))]
  if(!dest?.o||dest.i===a.i)fail('Escolha uma organização adversária.')
  if(amount>treasury39(a.o))fail(a.name+' não tem saldo para a indenização.')
  a.net-=amount;dest.net+=amount
  a.notes.push('Indenização a '+dest.name+' · '+coins39(amount))
  dest.notes.push('Indenização de '+a.name+' · '+coins39(amount))
 }
 return all
}
function plan43(w,f){
 const all=terms43(w,f)
 for(const a of all){
  const {o,p}=a
  if(p)a.plan=battleRewardPlan(p,a.xp,a.coins,[])
  else{
   a.cash=treasury39(o)+a.net;coinSplit(a.cash)
   a.recovery=merge43(o,a.months)
   if(a.months)a.notes.push('Crise econômica · '+a.recovery.map(v=>'−'+v+'%').join(' / '))
   else if(a.defeat)a.notes.push('Sem nova crise')
  }

 }
 return all
}
async function finish43(w,f){
 const battle=w.war
 if(!battle?.end)fail('A batalha continua.')
 const chest=f.chest47&&battleChestCatalog().find(x=>x.key===f.chest47)?.model
 if(f.chest47&&!chest)fail('Baú indisponível.')
 const all=plan43(battle,f),teams=all.filter(a=>a.o),groups=[]
 const summary=all.filter(a=>a.notes.length).map(a=>a.name+' · '+a.notes.join(' · '))
 if(chest)summary.push('Baú de espólios · '+chest.name)
 if(!await openSiteDialog({title:'Concluir a guerra?',message:[battle.end,...summary,'Os sobreviventes retornarão ao Quartel.'].join('\n'),confirm:true,okText:'Confirmar desfecho'}))return false
 if(w!==W()||battle!==w.war||tab!==3)fail('Guerra indisponível.')
 if(chest){
  const boxes=battlePreparedChests([{model:chest,quantity:1}])
  boxes[0].receivedFrom='Arena de Guerra'
  const result=deliverChests47(boxes,caravanInit(),state.roadChests,state.legendaryTreasuresDelivered)
  const dest=!travelAllowed(4)?'Abrir no caminho':result.waiting?'Aguardando vaga na carroça':'Carroça'
  groups.push({title:'Baú de espólios',lines:[chest.name+' · '+dest]})
 }
 for(const a of all){
  const {o,p,plan,notes}=a
  if(p){
   p.xp=plan.xp;p.coins=plan.coins
   if(plan.bagSlots)p.bagSlots=plan.bagSlots
   if(notes.length)groups.push({title:a.name,lines:notes})
   continue
  }
  groups.push({title:report43(a),lines:lines43(a).concat(notes)})
  for(const x of a.cards)if(!x.hero)release41(null,x)
  putFunds39(o,a.cash)
  if(a.months)o.recovery43=a.recovery
  record(o,report43(a),battle.secret)
  for(const line of notes)record(o,line,battle.secret)

 }
 w.wars.unshift({text:battle.end+' · '+battle.round+(battle.round===1?' rodada':' rodadas'),groups,log:battle.log,day:w.day,secret:battle.secret,ids:teams.map(a=>a.o.id)})
 delete w.war;notice=battle.end+' · Desfecho registrado nas crônicas.'
 return true
}
function chronicles43(){
 const list=W().wars.filter(x=>(gm||!x.secret)&&(direct47&&tab===3||x.ids.includes(oid)))
 if(!list.length)return more('Crônicas de guerra','Sem batalhas registradas.')
 const log=lines=>lines.map(l=>row(E(l))).join('')
 return more('Crônicas de guerra · '+list.length,list.map(x=>more(E(date(x.day)+' · '+x.text),
 (x.groups||[]).map(g=>box(head(g.title)+log(g.lines))).join('')+more('Registro de batalha',log(x.log)))).join(''))
}
function reinforcement42(w,x){
 if(!x||w.end||x.hero||x.retired||fx41(x,'control'))return null
 const o=org(x.owner)
 if(!o||mourning39(o)||(tab!==3&&!gm&&!can(o,actor28())))return null
 if(!x.hp&&reserved42(w,home42(w,x))>=6)return null
 const stock=bench42(o,x.key),max=Math.min(stock,x.m.max-living41(x)),min=x.hp?1:x.m.min
 return {o,stock,max,min}
}
function reinforce42(w,f){
 const x=find(units41(w),f.unit42),r=reinforcement42(w,x),n=Number(f.n42)
 if(!r||!Number.isSafeInteger(n)||n<r.min||n>r.max||!Number.isSafeInteger(x.sent+n))fail('Confira o comando, a reserva e o limite do batalhão.')
 increase38(r.o,x.key,-n)
 const replacement=!x.hp
 if(replacement){
  x.initial=n;x.cd.fill(0);x.fx=[]
  if(current41(w)===x)w.used=true
 }else x.initial=Math.max(x.initial,living41(x)+n)
 x.hp+=n*x.m.pv;x.mp+=n*x.m.pm;x.sent+=n
 if(replacement)markStrength(x)
 const msg=(replacement?'Substituição':'Reforços')+' · '+x.m.name+' +'+n+' · '+r.o.title
 record(r.o,msg,w.secret);log41(w,msg);notice=msg;reset41()
}
function control42(w,x,y,e,entry){
 if(fx41(y,'control')||!field41(y)||team42(w,x)===team42(w,y))return
 const team=team42(w,x)
 if(!y.hero&&reserved42(w,team)>=6){entry.push('Sem vaga na formação');return}
 const roll=die41(20),bonus=y.hero?mod41(y,e.resAttr||'Sabedoria'):mod41(x,'Inteligência')+x.m.level
 const dc=y.hero?(e.dc??15):dc42(living41(y)),ok=y.hero?roll+bonus<=dc:roll+bonus>dc
 entry.push((y.hero?'Resistência':'Dominação')+' · d20 '+roll+' '+signs41(bonus)+' = '+(roll+bonus)+' / CD '+dc)
 if(!ok){entry.push('Resistiu');return}
 y.fx.push({k:'control',left:Math.max(1,e.turns||3),value:0,source:x.id,master:commandOrg42(w,x).id,dc:e.dc??15})
 entry.push('Controlado · '+org(team.id).title)
}
function syncControl42(w){
 for(const y of units41(w)){
  const c=fx41(y,'control')
  if(!c)continue
  const x=find(units41(w),c.source)
  if(!x||!field41(y)||!field41(x)||disabled42(x)||team42(w,x)!==team42(w,y)){
   y.fx=y.fx.filter(f=>f!==c);log41(w,y.m.name+' · Controle interrompido')
  }
 }
 cleanGuard41(w)
}
function upkeep42(w,x){
 const c=fx41(x,'control')
 if(c){
  const d=die41(20),total=d+mod41(x,'Sabedoria')
  if(total>c.dc)x.fx=x.fx.filter(f=>f!==c)
  log41(w,x.m.name+' · Sabedoria '+total+' / CD '+c.dc+(total>c.dc?' · Livre':' · Controlado'))
 }
 for(const f of x.fx.filter(f=>f.k==='ail'&&f.dot&&field41(x))){
  const entry=[],value=rollSet42(f.dot,false)
  hit41(w,x,value,true,entry);log41(w,f.label+' · '+entry.join(' · '))
 }
 syncControl42(w);conclude41(w)
}
function conclude41(w){
 syncControl42(w)
 const remaining=w.sides.filter(s=>s.cards.some(field41))
 if(remaining.length<2)w.end=remaining.length?'Vitória de '+labels42(remaining[0]):'Empate'
}

function allies42(lead,i,opponent){
 return W().orgs.map((o,j)=>{
  if(o===lead||o===opponent||!eligible47(o)||!together47(lead,o)||rel28(opponent,o)==='alliance')return ''
  return `<details class="ally42"><summary>${insignia(o)}${E(o.title)} · ${o.count} un.</summary><div class="deploy41" data-owner47="${E(o.id)}">${levy41(o,categoryCode42(i,j))}</div></details>`
 }).join('')
}

 const norm=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()
function filter48(){
 const text=dlg.querySelector('#search42'),kind=dlg.querySelector('#kind48'),house=dlg.querySelector('#house48')
 if(!text||!kind||!house)return
 const q=norm(text.value.trim())
 let count=0,chosen=0
 for(const row of dlg.querySelectorAll('[data-person42]')){
  const value=row.querySelector('select')?.value||''
  if(value)chosen++
  const matches=kind.value==='all'||kind.value===row.dataset.kind48||kind.value==='npc'&&row.dataset.kind48!=='player'||kind.value==='chosen'&&value||kind.value==='ready'&&!!row.querySelector('select')
  row.hidden=!matches||!norm(row.dataset.person42).includes(q)||!!house.value&&!member(org(house.value),row.dataset.pid48)
  if(!row.hidden)count++
 }
 dlg.querySelector('#selected42').textContent=chosen?' · '+chosen+' selecionados':''
 dlg.querySelector('#match48').textContent=count?count+' de '+dlg.querySelectorAll('[data-person42]').length:'Nenhum resultado'
}

function heroes42(){
 const list=[...people().filter(p=>p.marketId&&p.name).map(p=>p.marketId),...(state.journal?.npcs||[]).slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).map(n=>'npc:'+n.id)]
 if(!list.length)return ''
 const cells=list.filter(k=>!lost44(k)).map(k=>{
  const n=identity(k),pc=!!person(k),busy=busy42(k)||!n.hp,role=pc?n.class:n.npcRole==='civil'?'Indefeso':'Combatente'
  const title=pc?n.name:npcName31(n)
  const opts=[['','Fora da batalha'],['0f','Azul · Frente'],['0b','Azul · Retaguarda'],['1f','Vermelho · Frente'],['1b','Vermelho · Retaguarda']]
  return `<label data-pid48="${E(k)}" data-kind48="${pc?'player':n.npcRole==='civil'?'civil':'fighter'}" data-person42="${E([title,role,name(k),titles31(k),...W().orgs.filter(o=>member(o,k)).map(o=>o.title)].join(' '))}" class="hero42">${avatar(k)}<span>${E(title)}<small>${pc?'Jogador':'NPC'} · ${E(role||'')} · ${n.hp} PV</small></span>${busy?'<small>Indisponível</small>':`<select name="hero42_${E(k)}" aria-label="Lado de ${E(title)}">${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`}</label>`
 }).join('')
 return `<details class="muster42"><summary>Personagens e NPCs <output id="selected42"></output></summary><div class="filters48"><input type="search" id="search42" placeholder="Nome, cargo ou classe" aria-label="Buscar participantes"><select id="kind48" aria-label="Tipo de participante"><option value="all">Todos os participantes</option><option value="player">Jogadores</option><option value="npc">NPCs</option><option value="fighter">NPCs combatentes</option><option value="civil">NPCs indefesos</option><option value="ready">Disponíveis</option><option value="chosen">Selecionados</option></select><select id="house48" aria-label="Organização"><option value="">Todas as organizações</option>${W().orgs.map(o=>`<option value="${E(o.id)}">${E(o.title)}</option>`).join('')}</select></div><small id="match48" role="status"></small><div class="heroes42">${cells}</div></details>`
}
function teamPlan42(home,away,i){
 const o=i?away:home,extras=allies42(o,i,i?home:away)
 return `<div class="wing42 ${i?'red41':'blue41'}"><div class="deploy41" data-owner47="${E(o.id)}" id="main42_${i}">${levy41(o,i)}</div><div id="allies42_${i}">${extras?`<b>Outras organizações</b>${extras}`:""}</div><output class="summary42"></output></div>`
}
function summary42(group){
 const wing=group.closest('.wing42')
 if(!wing)return
 const boxes=[...wing.querySelectorAll('.pick41 input:checked')]
 const out=wing.querySelector('.summary42')
 out.textContent=(wing.classList.contains('red41')?'Vermelho':'Azul')+' · '+boxes.length+' / 6 batalhões'
}
function aid42(w,x){
 const r=reinforcement42(w,x)
 if(!r||x.m.max<=living41(x))return ''
 const title=x.hp?'Enviar reforços':'Substituir batalhão'
 const msg=E(r.o.title)+' · Reserva '+r.stock
 return `<details class="aid42"><summary>${title}</summary><small>${msg}</small>${r.max>=r.min?form('aid42',hidden39('unit42',x.id)+num('Quantidade','n42',Math.min(r.max,Math.max(r.min,x.initial-living41(x))),r.min,r.max),'Enviar'):'<p>Reserva insuficiente</p>'}</details>`
}
function info42(w,x){
 const c=fx41(x,'control')
 const origin=org(x.owner)
 return c?`<div class="control42"><img src="assets/images/status_controlado.webp" alt="">Controlado · ${E(org(c.master).title)}</div>`:!x.hero&&x.sent>x.initial?`<small>Mobilizados · ${x.sent} · Baixas atuais ${x.sent-living41(x)}</small>`:''
}
function fxLabel42(f){
 if(f.k==='control')return 'Controlado · SAB / CD '+f.dc
 if(f.k==='ail')return f.label
 if(f.k==='buff')return f.label+' '+signs41(f.value)
 return fxName41(f)
}
function heroLabel42(a){
 return [a.text,a.mana?a.mana+' PM':'',a.blood?a.blood+' PV':'',a.charge?a.charge+' cargas':'',a.all?'Área':a.targets>1?'Até '+a.targets+' alvos':'',a.shots>1?a.shots+' ataques':''].filter(Boolean).join(' · ')
}
function targetLabel42(w,x,y,a){
 const prefix=y.m.name+' · '+org(y.owner).title
 if(a.control)return prefix+' · CD '+(y.hero?(a.controlDC??15):dc42(living41(y)))
 if(!x.hero&&['Cura','Dano','Dano e atordoamento','Dano e penalidade de CA'].includes(a.effect)){
  return prefix+' · '+dice45(formula41(x,a,y))
 }
 return prefix
}

function action41(w,i,ids){
 const x=current41(w),a=x.m.actions[i],reason=blocked41(w,x,i)
 if(reason)fail(reason)
 const legal=targets41(w,x,a),selected=ids.map(k=>find(legal,k))
 if(!ids.length||ids.length>a.targets||new Set(ids).size!==ids.length||selected.some(y=>!y))fail('Confira os alvos.')
 if(x.hero)return heroAction42(w,x,i,selected)
 const cost=rates41(x,a),lines=[],results=[]
 x.mp-=cost;x.cd[i]=a.cooldown;w.used=true
 for(const y of selected){
  const entry=[],before=y.hp
  const roll=a.hit?die41(20):0,bonus=mod41(x,a.attribute)+a.accuracy+bonus42(x,"Acerto")-(condition42(x,"Cego")?5:0)
  const hit=!a.hit||roll===20||(roll!==1&&roll+bonus>armor41(y))
  if(a.hit)entry.push('d20 · '+roll+' '+signs41(bonus)+' / CA '+armor41(y))
  if(!hit)entry.push('Errou')
  else if(['Bônus de CA','Redução de dano','Interceptação'].includes(a.effect)){
   const k={'Bônus de CA':'armor','Redução de dano':'wall','Interceptação':'guard'}[a.effect]
   buffs41(y,k,a,x)
   entry.push(a.effect+' '+a.value+(k==='armor'?'':'%'))
  }else if(a.effect==='Purificação'){
   y.fx=y.fx.filter(f=>!['penalty','stun','control','ail'].includes(f.k)||f.label==='Concentrando');entry.push('Purificação')
  }else if(a.effect==='Personalizado'){
   entry.push(a.note||'Efeito narrativo')
  }else{
   const {n,d,pct}=formula41(x,a,y)
   const dice=n*(roll===20?2:1)
   let sum=0
   for(let j=0;j<dice;j++)sum+=die41(d)
   const amount=Math.round(sum*pct/100)
   entry.push((roll===20?'Crítico · ':'')+dice+'d'+d+' = '+sum+(pct!==100?' × '+pct+'%':''))
   if(a.effect==='Cura'){
    const prev=living41(y)
    y.hp=Math.min(y.initial*y.m.pv,y.hp+amount)
    entry.push('+'+(y.hp-before)+' PV'+(living41(y)>prev?' · +'+(living41(y)-prev)+' un.':'')+(prev<y.m.min&&formed41(y)?' · Formação restaurada':''))
   }else{
    hit41(w,y,Math.max(0,amount+bonus42(x,"Dano")-(condition42(x,"Exausto")?5:0)),a.targets>1,entry)
    if(a.effect==='Dano e atordoamento'&&field41(y)&&die41(100)<=a.chance){
     const save=die41(20)+mod41(y,a.resist)
     entry.push(a.resist+' '+save+' / CD '+a.dc)
     if(save<=a.dc){buffs41(y,'stun',a,x);entry.push('Atordoado')}else entry.push('Resistiu')
    }
   }
  }
  results.push({id:y.id,roll,hit,delta:y.hp-before})
  lines.push(y.m.name+' · '+entry.join(' · '))
 }
 if(a.effect==='Dano e penalidade de CA')buffs41(x,'penalty',a,x)
 w.last={title:a.name,lines,results}
 log41(w,troop41(w,x)+' · '+a.name+(cost?' · −'+cost+' PM':'')+' → '+lines.join(' / '))
 postHit42(w,x,results)
 conclude41(w)
}
function next41(w){
 conclude41(w);if(w.end)return
 const order=order41(w),old=order[w.turn]
 if(!w.used&&field41(old))log41(w,troop41(w,old)+(fx41(old,'stun')?' · Atordoado':' · Passou'))
 react42(w,old,null,'No fim do próprio turno')
 if(w.end)return
 const previous=w.round
 old.fx=old.fx.filter(f=>!['stun','control','ail'].includes(f.k)||--f.left>0)
 syncControl42(w)
 do{
  w.turn++
  if(w.turn===order.length){w.turn=0;w.round++}
 }while(!field41(order[w.turn]))
 const x=order[w.turn]
 if(w.round!==previous)order.forEach(markStrength)
 if(x.hero)refresh42(x)
 for(const y of order)y.cd=y.cd.map((v,i)=>(y.m.actions[i].cooldownUnit==='Rodadas'?w.round!==previous:y===x)?Math.max(0,v-1):v)
 for(const y of order)y.fx=y.fx.filter(f=>f.k==='guard'?f.source!==x.id:y!==x||['stun','control','ail'].includes(f.k)||--f.left>0)
 w.used=false;delete w.last;upkeep42(w,x);react42(w,x,null,'No início do próprio turno')
}
function deploy41(o,i,f){
 if(!o||bank38(o)||mourning39(o))fail('Organização indisponível.')
 const cards=[],cats=new Set(),stock=quarter38(o).stock
 for(const [j,{m,key}] of catalog38().entries()){
  const code=i+'_'+j
  if(!f['pick'+code])continue
  const n=+f['size'+code],cat=category41(m)
  if(cats.has(cat))fail('Escolha apenas um batalhão por categoria.')
  if(!Number.isInteger(n)||n<m.min||n>m.max||n>(stock.find(r=>r.key===key)?.n||0))fail('Confira o efetivo de '+m.name+'.')
  cats.add(cat)
  const model=war37.validate(m)
  cards.push({id:id(),key,owner:o.id,sent:n,m:model,initial:n,hp:m.pv*n,mp:m.pm*n,back:f['line'+code]==='back',roll:null,tie:Math.random(),cd:m.actions.map(()=>0),fx:[]})
 }
 if(cards.length>6)fail('Escolha até seis batalhões por lado.')
 return cards
}
// Seleção transitória. Nada é descontado do Quartel antes de iniciar.
let face41=false,peek41='',choice41=-1,marks41=[],animate41=false
function reset41(){face41=false;peek41='';choice41=-1;marks41=[];animate41=false}

function chestPanel47(f){
 const entries=battleChestCatalog(),t=entries.find(x=>x.key===f.chest47)?.model
 const options=[['','Sem baú'],...entries.map(({key,model:m,origin})=>[key,m.name+' · '+origin])]
 return `<section class="chest47"><img src="${E(chestArt(t||CHEST_PRESETS[0]))}" alt="">${sel('Baú de espólios','chest47',options,f.chest47)}${btn('Criar baú','newChest47')}${t?btn('Personalizar','editChest47'):''}
 ${t?'<small>'+E(t.rarity)+' · '+(t.contents?.length?t.contents.length+' / '+t.capacity+' espaços':chestPresetRules(t)?'Conteúdo aleatório':'Vazio')+' · '+(travelAllowed(4)?'Carroça':'Abrir no caminho')+'</small>':''}</section>`
}
function openChest47(edit){
 const battle=W().war,d=draftFor43(battle)
 const model=edit?battleChestCatalog().find(x=>x.key===d.f.chest47)?.model:null
 chestOpenEditor(model)
 chestDialog.addEventListener('close',()=>{
  if(battle!==W().war||tab!==3)return
  const clean=chestList().find(x=>x.id===chestDialog.dataset.saved47)
  delete chestDialog.dataset.saved47
  if(clean){d.f.chest47='custom:'+clean.id;draw()}
 },{once:true})
}
const treasureKeys47=['caravan','roadChests','pendingCaravanChests','legendaryTreasuresDelivered','legendaryTreasuresFound']
function checkpoint47(){
 const stash=treasureKeys47.map(k=>[k,structuredClone(state[k]),Object.hasOwn(state,k)]),list=chestList().slice()
 return ()=>{
  for(const [k,v,had] of stash)if(had)state[k]=v;else delete state[k]
  state.contentLibraries.chests=list
 }
}

function closeView43(w){
 const d=draftFor43(w),f=d.f,all=parties43(w),teams=all.filter(a=>a.o)
 const input=(t,k,v=0,max=999999999)=>num(t,k,E(String(f[k]??v)),0,max)
 const coins=(j,k='')=>['Ouro','Prata','Bronze'].map((t,i)=>input(t,k+'gsb'[i]+j)).join('')
 const cards=all.map((a,j)=>{
  const {o,p}=a,targets=teams.flatMap((b,n)=>b.i!==a.i?[[n,b.name]]:[])
  const crisis=a.defeat?sel('Crise econômica','months'+j,[[3,'3 meses · −50%, −35%, −20%'],[2,'2 meses · −50%, −35%'],[1,'1 mês · −50%'],[0,'Dispensar crise']],f['months'+j]??3):''
  const indemnity=o?`<div class="indemnity43">${sel('Indenizar','to'+j,targets,f['to'+j])}${coins(j,'i')}</div>`:''
  return `<section class="prize43"><div class="who43">${o?insignia(o):avatar(p.marketId)}<div>${head(a.name)}<small>${o?a.alive+' de '+a.sent+' retornaram · '+a.loss+' baixas':E(org(a.x.owner).title)+' · '+(a.x.retired?'Recuou':a.x.hp+' PV')}</small></div></div>
  <div class="coins43">${o?'<b>Prêmio</b>':input('XP','xp'+j)}${coins(j)}</div>${indemnity}${crisis}
  <output data-total43="${j}"></output></section>`
 })
 const losses=teams.reduce((n,a)=>n+a.loss,0)
 const breakdown=teams.map(a=>box(head(report43(a))+lines43(a).map((l,i)=>row(art41(a.cards[i],'portrait43')+E(l))).join(''))).join('')
 return `<form class="close43" data-f="return">
 <div class="ending43">${teams.map(a=>insignia(a.o)).join('')}<div><small>${E(date(W().day))} · Rodada ${w.round} · ${losses} baixas</small>${head(w.end)}</div></div>
 ${more('Participantes e sobreviventes',breakdown+more('Registro de batalha',w.log.map(l=>row(E(l))).join('')))}
 ${head('Tesouros e indenizações')}<div class="prizes43">${cards.slice(0,teams.length).join('')}</div>
 ${all.length>teams.length?head('Personagens')+'<div class="prizes43">'+cards.slice(teams.length).join('')+'</div>':''}
 ${chestPanel47(f)}
 <div class="submit43"><strong role="alert"></strong><button type="submit" class="lit">Concluir guerra</button></div></form>`
}
function totals43(form){
 const error=form.querySelector('[role=alert]'),outputs=form.querySelectorAll('[data-total43]')
 error.textContent=''
 outputs.forEach(t=>t.textContent='')
 try{
  const all=terms43(W().war,draftFor43(W().war).f)
  outputs.forEach((t,j)=>{
   const a=all[j]
   t.textContent=a.o?'Saldo final · '+coins39(treasury39(a.o)+a.net):'Após a entrega · '+coins39(balance(a.p)+a.net)+' · '+(a.p.xp+a.xp)+' XP'
  })
 }catch(e){error.textContent=e.message}
}
dlg.addEventListener('input',e=>{
 const el=e.target,form=el.form
 if(form?.dataset.f!=='return'||tab!==3||lock||!W().war?.end)return
 const d=draftFor43(W().war)
 d.f[el.name]=el.value
 if(el.name==='chest47')form.querySelector('.chest47').outerHTML=chestPanel47(d.f)
 else totals43(form)
})
dlg.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&(e.target.id==='search42'||e.target.tagName==='INPUT'&&e.target.form?.dataset.f==='return'))e.preventDefault()
})
const history41=chronicles43
const art41=(x,cls='')=>`<img class="${cls}" alt="" src="${E(x.hero?face(x.hero):safeArt(x.m.image))}">`
function levy41(o,i){
 const stock=quarter38(o).stock,cats=new Set()
 const rows=catalog38().map(({m,key},j)=>{
  const n=stock.find(r=>r.key===key)?.n||0
  if(!n)return ''
  const code=i+'_'+j,cap=Math.min(n,m.max),cat=category41(m),ready=cap>=m.min
  const on=typeof i==='number'&&ready&&cats.size<1&&!cats.has(cat)
  if(on)cats.add(cat)
  const rear=m.actions[0].reach==='Ambas as linhas'
  return `<div class="levyRow41"><label class="pick41"><input type="checkbox" name="pick${code}" data-cat="${E(cat)}" ${on?'checked':''} ${ready?'':'disabled'}>${art41({m})}<span>${E(m.name)}<small>${n} na reserva · mín. ${m.min}</small></span></label>
  ${ready?`<input aria-label="Efetivo de ${E(m.name)}" name="size${code}" type="number" value="${cap}" min="${m.min}" max="${cap}" required ${on?'':'disabled'}><select name="line${code}" aria-label="Linha de ${E(m.name)}" ${on?'':'disabled'}><option value="front">Frente</option><option value="back" ${rear?'selected':''}>Retaguarda</option></select>`:'<small>Fora de formação</small>'}</div>`
 }).join('')
 if(typeof i==='number')return `<details class="lead48" open><summary class="crest41">${background(o)}${insignia(o)}<div>${head(o.title)}<output></output></div></summary>${rows||'<p>Reserva vazia</p>'}</details>`
 return `<div class="crest41">${background(o)}${insignia(o)}<div>${head(o.title)}<output></output></div></div>${rows||'<p>Reserva vazia</p>'}`
}
function tally41(el){
 const boxes=[...el.querySelectorAll('.pick41 input:checked')]
 const sum=boxes.reduce((acc,b)=>acc+Number(b.closest('.levyRow41').querySelector('input[type=number]').value||0),0)
 el.querySelector('output').textContent=boxes.length+' batalhões · '+sum+' unidades';summary42(el)
}

const eligible47=o=>o&&visible(o)&&!bank38(o)&&!mourning39(o)
const together47=(a,b)=>!['war','rival'].includes(rel28(a,b))
function setup41(home){
 const pool=W().orgs.filter(eligible47)
 if(W().war)return box('Arena indisponível.')+history41()
 const rivals=o=>pool.filter(t=>t!==o&&rel28(o,t)!=='alliance')
 const leads=pool.filter(t=>rivals(t).length)
 if(!leads.length)return box('São necessárias duas organizações disponíveis em lados opostos.')+history41()
 if(!leads.includes(home))home=leads[0]
 const away=rivals(home).sort((a,b)=>Number(rel28(home,b)==='war')-Number(rel28(home,a)==='war'))[0]
 const options=leads.map(t=>[t.id,t.title])
 return `<form data-f="war" class="plan41"><div class="orders41">${sel('Azul','o0',options,home.id)}${sel('Vermelho','o1',options,away.id)}<button class="lit" type="submit">Preparar iniciativa</button></div>
 ${heroes42()}<div class="forces41">${teamPlan42(home,away,0)}${teamPlan42(home,away,1)}</div><small>Ao preparar a iniciativa, os dois lados entram em guerra.</small></form>`+history41()
}
function switch47(el){
 const f=el.form.elements,i=el.name==='o0'?0:1,lead=org(el.value),other=f['o'+(1-i)]
 if(other.value===lead.id||rel28(lead,org(other.value))==='alliance')other.value=W().orgs.find(t=>eligible47(t)&&t!==lead&&rel28(lead,t)!=='alliance').id
 const field=dlg.querySelector('.forces41'),old=new Map()
 for(const row of field.querySelectorAll('.levyRow41')){
  const [box,size,line]=row.querySelectorAll('input,select')
  if(size)old.set(row.closest('.wing42').className+row.closest('[data-owner47]').dataset.owner47+'_'+box.name.split('_').pop(),[box.checked,size.value,line.value,row.closest('details')?.open,!!row.closest('.lead48')])
 }
 field.innerHTML=[0,1].map(j=>teamPlan42(org(f.o0.value),org(f.o1.value),j)).join('')
 for(const row of field.querySelectorAll('.levyRow41')){
  const [box,size,line]=row.querySelectorAll('input,select')
  const data=old.get(row.closest('.wing42').className+row.closest('[data-owner47]').dataset.owner47+'_'+box.name.split('_').pop())
  if(!size||!data||row.closest('.lead48')&&!data[4]&&!data[0]||!row.closest('.lead48')&&data[4])continue
  box.checked=data[0];size.value=data[1];line.value=data[2];size.disabled=line.disabled=!box.checked
  if(row.closest('details'))row.closest('details').open=data[3]||!data[4]&&data[0]
 }
 field.querySelectorAll('.deploy41').forEach(tally41)
}
function validSide47(w,o,i){
 return eligible47(o)&&!active(o)&&w.sides[i].ids.every(k=>together47(o,org(k)))&&w.sides[1-i].ids.every(k=>rel28(o,org(k))!=='alliance')
}
function armyMenu47(w){
 const rows=W().orgs.map((o,j)=>{
  const sides=['Azul','Vermelho'].flatMap((t,i)=>validSide47(w,o,i)&&reserved42(w,w.sides[i])<6?[[i,t]]:[])
  if(!sides.length||!o.count)return ''
  return `<details class="ally42"><summary>${insignia(o)}${E(o.title)}</summary><form data-f="army47">${hidden39('army',o.id)}${sel('Lado','side',sides,sides[0][0])}<div class="wing42"><div class="deploy41">${levy41(o,'z'+j)}</div><output class="summary42" hidden></output></div><button class="lit">Mobilizar</button></form></details>`
 }).join('')
 return `<details class="menu46"><summary>Organizações</summary><div>${w.sides.map((s,i)=>row((i?'Vermelho':'Azul')+' · '+s.ids.map(k=>E(org(k).title)).join(', ')+' · '+reserved42(w,s)+'/6')).join('')}${rows||'<small>Sem novas tropas disponíveis</small>'}</div></details>`
}
function army47(w,f){
 const i=Number(f.side),o=org(f.army)
 if(![0,1].includes(i)||!validSide47(w,o,i))fail('Organização indisponível para esse lado.')
 const turn=current41(w),s=w.sides[i],cards=deploy41(o,'z'+W().orgs.indexOf(o),f)
 if(!cards.length||cards.length+reserved42(w,s)>6)fail('Escolha batalhões dentro das vagas do lado selecionado.')
 for(const k of w.sides[1-i].ids)link28(o,org(k),'war')
 for(const x of cards)increase38(o,x.key,-x.initial)
 s.ids.push(o.id);s.cards.push(...cards)
 w.turn=order41(w).indexOf(turn)
 record(o,'Mobilização · '+count({cards})+' unidades',w.secret)
 log41(w,o.title+' entrou no lado '+(i?'vermelho':'azul')+' · '+cards.map(x=>x.m.name).join(' / '))
 pending48(w,cards,turn.id)
 reset41()
 return cards
}

function planInput41(el){
 const group=el.closest('.deploy41')
 if(!group)return
 if(el.type==='checkbox'){
  if(el.checked){
   const owner=group.dataset.owner47
   if(owner&&[...dlg.querySelectorAll('[data-owner47]')].some(g=>g!==group&&g.dataset.owner47===owner&&g.querySelector('input:checked'))){el.checked=false;toast('Organização já mobilizada no outro lado.')}
   const other=[...group.querySelectorAll('.pick41 input:checked')].find(b=>b!==el&&b.dataset.cat===el.dataset.cat)
   if(el.checked&&other){other.checked=false;planInput41(other)}
   if(group.closest('.wing42').querySelectorAll('.pick41 input:checked').length>6){el.checked=false;toast('Máximo de seis batalhões por lado.')}
  }
  for(const ctl of el.closest('.levyRow41').querySelectorAll('input[type=number],select'))ctl.disabled=!el.checked
 }
 tally41(group)
}
const fracture41='<svg viewBox="0 0 24 26" width="20" height="21" role="img" aria-label="Quebra de formação"><title>Quebra de formação</title><path fill="#7b231b" stroke="#ffca83" stroke-width="1.6" d="M2 5L11 2 8 11 12 12 7 21Q1 15 2 5ZM15 2L22 5Q23 18 11 24L16 10 12 9Z"/></svg>'
const flag41='<img class="retreat41" alt="" src="'+TCG_FLEE_ICON+'">'
const fxName41=f=>({armor:'CA +'+f.value,penalty:'CA −'+f.value,wall:'Dano −'+f.value+'%',guard:'Interceptação',stun:'Atordoado'})[f.k]
const color41=(w,x)=>side41(w,x)===w.sides[0]?'blue41':'red41'
const bar41=(v,max,mp=false)=>`<span class="bar41 ${mp?'mana41':''}" title="${mp?'PM':'PV'} · ${v} / ${max}"><i style="width:${max?100*v/max:0}%"></i></span>`
function mini41(w,x,legal){
 const here=x===current41(w)&&!w.end,mark=marks41.includes(x.id),ok=legal?.includes(x),outcome=animate41&&w.last?.results.find(r=>r.id===x.id)
 const title=org(x.owner).title+' · '+x.m.name+' · '+x.hp+' PV · '+x.mp+' PM · CA '+armor41(x)+(broken41(x)?' · Quebra de formação':'')+x.fx.map(f=>' · '+fxLabel42(f)).join('')
 return `<button type="button" class="mini41 ${here?'now41':''} ${mark?'marked41':ok?'aim41':legal?'dim41':''} ${peek41===x.id?'seen41':''} ${!field41(x)?'out41':''} ${outcome?(outcome.delta<0?'hurt41':'shine41'):''}" title="${E(title)}" aria-label="${E(title)}" ${legal&&!ok?'disabled':''} data-r="card41" data-k="${x.id}">
 ${art41(x,'blur46')}${art41(x,'pic41')}${insignia(org(x.owner))}<b>${x.retired&&x.hp?'Recuou':x.hp?(x.hero?'Nv. '+x.m.level:living41(x)):'Baixa'}</b>
 <span class="status41">${broken41(x)?fracture41:''}${fx41(x,'stun')?'<img alt="Atordoado" src="assets/images/status_atordoado.png">':''}${fx41(x,'control')?'<img alt="Controlado" src="assets/images/status_controlado.webp">':''}${x.fx.filter(f=>!['stun','control'].includes(f.k)).map(f=>`<em>${E(f.k==='guard'?'Escudo':fxLabel42(f))}</em>`).join('')}</span>
 <span class="unitName41">${E(x.m.name)}</span>${bar41(x.hp,x.initial*x.m.pv)}${bar41(x.mp,living41(x)*x.m.pm,true)}
 ${outcome?`<strong>${outcome.hit?outcome.delta?signs41(outcome.delta):'◆':'Errou'}</strong>`:''}</button>`
}
function sideView41(w,s,i,legal){
 const o=org(s.id)
 const roster=ranks42(w,s).filter(x=>!x.removed46)
 const cap=`<div class="flag41">${s.ids.map(k=>insignia(org(k))).join('')}<b>${E(labels42(s))}</b><span>${count({cards:roster})} un.</span></div>`
 const lane=back=>{
  const cards=roster.filter(x=>x.back===back)
  return `<div class="lane41 ${cards.length?'':'empty41'}"><div>${back?'Retaguarda':'Frente'}${back&&cards.some(field41)?'<small>'+(cover41({cards:roster})?'Protegida':'Exposta')+'</small>':''}</div><div class="rank41">${cards.map(x=>mini41(w,x,legal)).join('')||'<span>—</span>'}</div></div>`
 }
 return `<div class="side41 ${i?'red41':'blue41'}">${i?cap+lane(true)+lane(false):lane(false)+lane(true)+cap}</div>`
}
const dice45=t=>t.n+'d'+t.d+(t.pct===100?'':' × '+t.pct+'%')
function describe41(x,a){
 if(x.hero)return heroLabel42(a)
 const group=dice45(formula41(x,a)),single=dice45(formula41(x,a,{hero:true}))
 const dice=group===single?group:'Tropa '+group+' · Individual '+single
 const detail={'Bônus de CA':'CA +'+a.value,'Redução de dano':'Dano −'+a.value+'%','Interceptação':'Intercepta '+a.value+'%','Purificação':'Purifica','Personalizado':a.note||'Efeito narrativo'}[a.effect]||
 (a.effect==='Cura'?'Cura ':'')+dice+(a.effect==='Dano e penalidade de CA'?' · CA −'+a.value+' por '+Math.max(1,a.duration)+' turno'+(a.duration>1?'s':''):a.effect==='Dano e atordoamento'?' · Atordoa '+a.chance+'%':'')
 return [detail,a.hit?'Acerto '+signs41(mod41(x,a.attribute)+a.accuracy):'',a.targets>1?'Até '+a.targets+' alvos':'',a.mana?rates41(x,a)+' PM':''].filter(Boolean).join(' · ')
}
function report41(w){
 if(!w.last)return ''
 return `<div role="status" class="report41 ${animate41?'rolling41':''}"><img src="assets/images/menu_dados.png" alt=""> <b>${E(w.last.title)}</b>${w.last.lines.map(l=>'<small>'+E(l)+'</small>').join('')}</div>`
}
const commands41=()=>tab===3
function detail41(w,x,legal){
 const now=x===current41(w)&&!w.end&&field41(x),control=now&&commands41(w,x),a=x.m.actions[choice41]
 const title=face41?`<button class="seal46" type="button" data-r="flip41" aria-label="Voltar à frente"><img src="${E(TCG_LOGO)}" alt="Bregathyel"></button>`:
 `<button type="button" class="painting46" ${legal?'disabled':'data-r="flip41"'} aria-label="Virar carta">${art41(x,'blur46')}${art41(x,'main46')}${insignia(org(x.owner))}<span><small>${E(org(x.owner).title)}</small><strong>${E(x.m.name)}</strong></span></button>`
 const stat=`<div class="stats41"><b>${x.hero?'Nv. '+x.m.level:living41(x)+' / '+x.initial+' un.'}</b><b>CA ${armor41(x)}</b><b>INI ${x.roll+x.m.ini}</b></div>
 <div class="scale41">PV ${bar41(x.hp,x.initial*x.m.pv)}${x.hp} / ${x.initial*x.m.pv}</div>
 ${x.m.pm?`<div class="scale41">PM ${bar41(x.mp,living41(x)*x.m.pm,true)}${x.mp} / ${living41(x)*x.m.pm}</div>`:''}
 ${info42(w,x)}<div class="conditions41">${broken41(x)?fracture41+' Quebra de formação':''}${x.fx.map(f=>'<span>'+E(fxLabel42(f))+' · '+f.left+'</span>').join('')}</div>`
 let body=''
 if(face41){
  const stats=names.map((n,i)=>`<span>${E(n.slice(0,3).toUpperCase())} <b>${x.m.attrs[i]+bonus42(x,n)}</b></span>`).join('')
  return `<div id="detail41" class="detail41 face41 ${color41(w,x)}">${title}<div class="reverse41">${stat}<div class="attributes41">${stats}</div><small>${E(x.m.description)}</small>${aid42(w,x)}<div class="foot41">${btn('Virar carta','flip41')}${peek41?btn('Voltar ao turno','cancel41'):''}</div></div></div>`
 }
 if(!field41(x))body=x.retired&&x.hp?'Recuou':'Eliminado'
 else if(legal&&a){
  body=`<div class="target41"><b>${E(a.name)}</b><small>${E(describe41(x,a))}</small><small>${E(a.reach)} · ${marks41.length} / ${Math.min(legal.length,a.targets)}</small>
  ${a.note?'<small>'+E(a.note)+'</small>':''}
  <div class="choices41">${legal.map(y=>btn(targetLabel42(w,x,y,a),'card41',y.id,marks41.includes(y.id)?'lit':'')).join('')}</div>
  ${btn('Cancelar','cancel41')}<button type="button" data-r="roll41" class="lit" ${marks41.length?'':'disabled'}>${a.control||a.hit||a.effect==='Cura'||a.effect.startsWith('Dano')?'Rolar dados':'Usar'}</button></div>`
 }else if(now&&w.used)body=report41(w)
 else{
  const list=x.hero?new Map(actions42(x,actor42(x)).map(v=>[v.key,v])):null
  body=x.hero&&!x.m.actions.length?'<small>Sem ações de combate</small>':`<div class="actions41">${x.m.actions.map((v,i)=>{
   const live=list?.get(v.key)
   const why=blocked41(w,x,i,live)
   const art=live?.s?live.kind==='spell'?spellImage(live.s):skillImage(live.s):live?.opt?.weapon?itemArt(live.opt.weapon):null
   return actionIcon46(x,v,i,art,why,control)
  }).join('')}</div><div class="hint46" aria-live="polite"></div>`
 }
 const footer=peek41&&x!==current41(w)?btn('Voltar ao turno','cancel41'):
 control&&!w.used&&!legal&&!disabled42(x)&&!fx41(x,'control')&&!condition42(x,'Imobilizado')?btn(x.back?'Ir para a frente':'Ir para a retaguarda','line41')+'<button type="button" data-r="retreat41" title="Recuar" aria-label="Recuar">'+flag41+'</button>':''
 return `<div id="detail41" class="detail41 ${color41(w,x)}">${title}<div class="reverse41">${stat}${body}<div class="foot41">${footer}</div></div></div>`
}
function fight(){
 const w=W().war,home=org(oid)
 if(!w||(!gm&&w.secret))return setup41(home)
 if(!active(home))return box('Batalha em andamento '+btn('Ver batalha','view41'))+history41()
 if(!w.end&&w.pending48)return initiative48(w)
 if(w.end)return warChoice44(w)+closeView43(w)
 const x=current41(w),view=find(units41(w),peek41)||x
 const legal=choice41>=0&&!blocked41(w,x,choice41)&&commands41(w,x)?targets41(w,x,x.m.actions[choice41]):null
 const menus=w.end?'':`<details class="menu46"><summary>Iniciativa</summary>${orderView46(w)}</details>${armyMenu47(w)}<details class="menu46"><summary>Jogadores</summary><div>${players46(w)}</div></details>`
 const control=(w.end?'':btn('Card','jumpCard45','','jump45'))+btn('Dados','freeDice201')+btn('Próximo turno','next41','','lit')
 const end=w.end?`<div id="detail41" class="result41">${head(w.end)}${report41(w)}${w.sides.map(s=>box(head(labels42(s))+s.cards.map(y=>row(E(y.m.name)+' · '+(y.hero?y.hp+' PV':living41(y)+' / '+y.sent)+(y.retired&&y.hp?' · Recuou':''))).join(''))).join('')}</div>`:''
 return warChoice44(w)+`<div class="turn41" data-active="${E(x.id)}"><b>Rodada ${w.round}</b>${menus}${control}</div>
 <div class="arena41"><div class="terrain41"><img alt="" class="scene41" src="assets/images/arena_scene_war.webp">${sideView41(w,w.sides[1],1,legal)}${sideView41(w,w.sides[0],0,legal)}</div>
 ${end||('<div class="focus45">'+btn('Voltar ao campo','board45','','jump45')+detail41(w,view,legal)+'</div>')}</div><div class="below41">${!w.end?btn('Encerrar por acordo','peace'):''}${more('Registro de batalha',w.log.map(l=>row(E(l))).join(''))}</div>`
}

function draw(){
 if(tab!==0)gm=true
 let y=dlg.scrollTop
 const prior=dlg.querySelector?.('.turn41')?.dataset.active
 const positions=Array.from(dlg.querySelectorAll?.('.rank41,.choices41,.actions41')||[],el=>[el.scrollLeft,el.scrollTop])
 const title=tab===1?W().bank.title:tab===2?(edit==='new'?'Organizações':org(oid)?.title||titles[2]):titles[tab]
 const back=tab===3&&direct47?btn("‹ Organizações","tab",4):(tab===3||tab===1&&org(oid)?.preset27===9)?btn('‹ '+(org(oid)?.title||'Organizações'),'tab',2):[1,2].includes(tab)?btn('‹ Organizações','tab',4):''
 dlg.dataset.view=tab
 dlg.dataset.battle46=tab===3&&W().war&&!W().war.end&&active(org(oid))&&(gm||!W().war.secret)?'on':'off'
 dlg.innerHTML=`<div class="bar">${back+head(title)+(tab!==0?'':btn(gm?'Sair do modo mestre':'Mestre','gm','',gm?'lit':''))+btn('✕','close')}</div><div role="status">${E(notice)}</div>${[calendar,bank,orgView,fight,directory][tab]()}`
 if(tab===3){
  if(dlg.querySelector?.('#kind48'))filter48()
  const closing=dlg.querySelector?.('form.close43')
  if(closing)totals43(closing)
  dlg.querySelectorAll?.('.deploy41').forEach(tally41)
  const card=dlg.querySelector?.('.rank41 .seen41')||dlg.querySelector?.('.rank41 .now41')
  if(!peek41&&prior&&prior===dlg.querySelector?.('.turn41')?.dataset.active){
   dlg.querySelectorAll('.rank41,.choices41,.actions41').forEach((el,i)=>{
    if(positions[i]){el.scrollLeft=positions[i][0];el.scrollTop=positions[i][1]}
   })
  }else{
  if(card)card.parentNode.scrollLeft=card.offsetLeft-card.parentNode.clientWidth/2+card.clientWidth/2
  }
 }
 const quote=dlg.querySelector?.('form[data-f=recruit]')
 if(quote)quote38(quote)
 const loanForm=dlg.querySelector?.('form[data-f=loan],form[data-f=issue40]');if(loanForm)preview40(loanForm)
 if(tab===4&&dlg.querySelector&&scope!=='catalog')orgFilter()
 const viewport=dlg.querySelector?.('.viewport27')
 if(viewport)viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2
 dlg.scrollTop=y
}
document.addEventListener('click',e=>{
 const x=e.target.closest('[data-world]');if(!x)return
 e.preventDefault();e.stopPropagation();reset41();panel='';tab=x.dataset.world==='calendar'?0:4;gm=tab===4;if(tab)market();scope='all';query='';orgPage='about';zoom27=1;expanded27.clear();focus27=chosen27=oid='';dlg.scrollTop=0;day=W().day;left=0;edit=notice='';pid=c().marketId||people()[0]?.marketId;draw();dlg.showModal()
},true)
dlg.addEventListener('cancel',e=>{if(lock)e.preventDefault()})
dlg.addEventListener('input',e=>{
 const el=e.target
 if(['war','army47'].includes(el.form?.dataset.f)){
  if(['search42','kind48','house48'].includes(el.id)||el.name.startsWith('hero42_'))filter48()
  planInput41(el)
 }
 if(el.id==='orgFind'){query=el.value;orgFilter()}
 if(el.name==='ranks'&&el.form.elements.cmd.tagName==='SELECT'){
 const cmd=el.form.elements.cmd,n=cmd.value,old=cmd.selectedOptions[0]?.textContent
 const names=ranksOf(el.value)
 cmd.replaceChildren(...names.map((r,i)=>new Option(r,String(i+1))))
 cmd.value=String(names.includes(old)?names.indexOf(old)+1:Math.min(+n||1,names.length))
 }
 if(el.form?.dataset.f==='give39')refreshQuote39(el.form)
 if(['loan','issue40'].includes(el.form?.dataset.f))preview40(el.form)
 if(el.form?.dataset.f==='recruit')quote38(el.form)
})
dlg.addEventListener('change',e=>{
 if(e.target.name==='who39'&&gm){
 const remember=!!e.target.closest('details');who39=e.target.value;slot39=-1;draw()
 if(remember){const d=dlg.querySelector('[name=who39]')?.closest('details');if(d)d.open=true}
 return
 }
 if(e.target.name==='borrower40'&&gm){target40=e.target.value;notice='';draw();return}
 if(e.target.name==='categoryFilter38'){filter38=e.target.value;chosen38='';draw();return}
 if(['o0','o1'].includes(e.target.name)&&e.target.form?.dataset.f==='war')switch47(e.target)
 if(e.target.name==='who'){pid=e.target.value;notice='';draw()}})
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b?.getAttribute('aria-disabled')==='true'){hint46(e);return}if(b)run(b.dataset.r,b.dataset.k)})
dlg.addEventListener('submit',e=>{e.preventDefault();run(e.target.dataset.f,'',Object.fromEntries(new FormData(e.target)))})
async function run(a,k,f={}){let opening20=false;
 if(lock)return
 let w=W(),b=w.bank,p=person(pid),o=org(oid),war=w.war,l=find(b.loans,k)
 notice=''
 if(['tab','org','gm','view41','close'].includes(a))reset41()
 if(war&&!war.end&&(a==='tab'&&k==='3'||a==='view41')){
  for(const unit of units41(war)){
   const sheet=unit.hero&&person(unit.hero)
   if(!sheet||unit.retired||!unit.hp)continue
   unit.m.pv=Rules.maxHP(sheet);unit.m.pm=Rules.maxMP(sheet)
   unit.hp=clamp(sheet.hp,0,unit.m.pv);unit.mp=clamp(sheet.mp,0,unit.m.pm)
   refresh42(unit)
  }
  conclude41(war)
 }
 if(['flip41','choose41','card41','inspect41','cancel41'].includes(a)){
  if(!war||tab!==3||war.end||!active(o)||(!gm&&war.secret))return
  const x=current41(war)
  if(a==='flip41'&&choice41<0){face41=!face41}
  else if(a==='choose41'){
   if(!commands41(war,x)||!Number.isInteger(+k)||blocked41(war,x,+k))return
   reset41();choice41=+k
   const list=targets41(war,x,x.m.actions[choice41])
   if(x.m.actions[choice41].all||list.length===1)marks41=list.map(y=>y.id)
  }else if(a==='card41'&&choice41!==-1){
   const action=x.m.actions[choice41]
   if(!action||action.all||!find(targets41(war,x,action),k))return
   if(action.targets===1)marks41=[k]
   else if(marks41.includes(k))marks41=marks41.filter(id=>id!==k)
   else if(marks41.length<action.targets)marks41.push(k)
   else return toast('Máximo de '+action.targets+' alvos.')
  }else{
   reset41()
   if(a!=='cancel41'&&find(units41(war),k)&&k!==x.id){peek41=k;face41=false}
  }
  draw()
  if(innerWidth<=830)dlg.querySelector('.focus45')?.scrollIntoView({block:'start'})
  return
 }

 if(['day','today','month','stop'].includes(a))panel=''
 if(a==='freeDice201'){
  if(tab===3&&war&&!war.end&&active(o))openRoll()
  return
 }
 if(a==='jumpCard45'||a==='board45'){
  dlg.querySelector(a==='jumpCard45'?'.focus45':'.terrain41')?.scrollIntoView({block:'start'})
  return
 }
 if(a==='close')return dlg.close()
 if(a==='newChest47'||a==='editChest47'){if(tab===3&&war?.end)openChest47(a==='editChest47');return}
 if(['tab','org','orgPage','gm','new','modify','who','scope'].includes(a)){focus27='';chosen27='';zoom27=1;expanded27.clear()}
 if(['org','orgPage','gm','tab'].includes(a)){mode38='reserve';chosen38=filter38=''}
 if(['org','orgPage','tab','gm'].includes(a)){slot39=-1;pane39='stock';who39=''}
 if(a==='pane39'){pane39=k;slot39=-1;draw();return}
 if(a==='slot39'){slot39=+k;draw();if(innerWidth<=740)dlg.querySelector('#lot39')?.scrollIntoView({block:'nearest'});return}
 if(a==='mode40'&&gm){mode40=k;draw();return}
 if(a==='contract40'&&gm&&l){if(l.org40){mode40='org';target40=l.org40}else{mode40='player';pid=l.pid}draw();return}
 if(a==='unit38'){chosen38=k;draw();if(innerWidth<=740)dlg.querySelector('#detail38')?.scrollIntoView({block:'nearest'});return}
 if(a==='qm38'&&(['reserve','queue'].includes(k)||gm&&k==='rules')){mode38=k;draw();return}
 if(a==='catalog27'&&gm){scope='catalog';preview27=-1;query='';dlg.scrollTop=0}
 else if(a==='catalogBack'){scope='all';query=''}
 else if(a==='preview27'&&gm){preview27=+k;dlg.scrollTop=0}
 else if(a==='heirs44'&&gm&&mourning39(o)){focus27='heir';dlg.scrollTop=0}
 else if(a==='profile27'){focus27='card:'+k;dlg.scrollTop=0}
 else if(a==='dismiss27'){focus27=''}
 else if(a==='toggleParents27'&&gm)focus27=focus27==='parents'?'':'parents'
 else if(a==='group27'){if(expanded27.has(+k))expanded27.delete(+k);else expanded27.add(+k)}
 else if(a==='zoom27'){zoom27=+k===0?1:Math.min(1.6,Math.max(.5,zoom27+.1*Number(k)))}
 else if(a==='vacancy27'&&gm){chosen27=k;focus27='';orgPage='members';pid=pid||state.journal?.npcs?.[0]?.id&&'npc:'+state.journal.npcs[0].id}
 else if(a==='npc27'&&gm){
 const n=npc27(k);if(!n||npcActive(n.id))return toast('NPC indisponível na Arena.')
 beastDialog.addEventListener('close',()=>{if(dlg.open)draw()},{once:true});npcEdit(n);return
 }
 else
 if(a==='gm'){if(tab!==0)return;gm=!gm;if(['roles','vault'].includes(orgPage))orgPage='about';scope='all';query='';pid=c().marketId||people()[0]?.marketId;edit='';if(!gm&&org(oid)?.secret){tab=4;oid=''}dlg.scrollTop=0}
 else if(a==='tab'){if(+k===3){direct47=tab===4;if(war&&(gm||!war.secret))oid=war.sides[0].id;else if(direct47)oid=''}tab=+k;if([1,3].includes(tab)&&!person(pid))pid=c().marketId||people()[0]?.marketId;edit='';dlg.scrollTop=0}
 else if(a==='view41'&&war&&(gm||!war.secret)){oid=war.sides[0].id;orgPage='about';dlg.scrollTop=0}
 else if(a==='panel')panel=panel===k?'':k
 else if(a==='stop')left=0
 else if(a==='day')day=+k
 else if(a==='today')day=w.day
 else if(a==='month')day=Math.max(0,day+Number(k))
 else if(a==='who'){pid=k;if(tab===2)orgPage='members'}
 else if(a==='scope'){scope=k;query=''}
 else if(a==='orgPage'){orgPage=k;dlg.scrollTop=0}
 else if(a==='org'&&k){if(scope==='catalog')scope='all';orgPage=scope==='pending'&&gm?'members':'about';oid=k;edit='';tab=2;dlg.scrollTop=0}
 else if(a==='new'){oid='';tab=2;edit='new';dlg.scrollTop=0}
 else if(a==='cancel'&&edit==='new'){tab=4;edit=''}
 else if(['modify','new','cancel'].includes(a))edit=a==='cancel'?'':a
 else{
 lock=true
 let shown46=null
 const init48=['one48','all48','begin48'].includes(a)
 const combat42=init48||['army47','join46','leave46','death44','war','roll41','next41','line41','retreat41','aid42','peace','return'].includes(a)
 const undo47=a==='return'&&f.chest47?checkpoint47():null
 const snapshots42=combat42?people().filter(p=>a==='war'||a==='join46'||a==='return'||deployed42(p.marketId)).map(p=>[p,structuredClone(p)]):[]
 const previousJournal=state.journal,previousOrg=oid,previousScope=scope,previousTab=tab;const before=JSON.stringify(w),wallets=people().map(x=>[x,x.coins?.slice()]),bags39=['give39','take39'].includes(a)?people().map(x=>[x,structuredClone(x.bagSlots)]):[],oldDay=day,oldLeft=left
 try{
 if(init48&&(!war?.pending48||war.end||!active(o))||combat42&&!init48&&war?.pending48&&!war.end)fail('Confira a iniciativa.')
 if(combat42&&(tab!==3||war?.secret&&!gm))fail('Guerra indisponível.')
 if(['army47','join46','leave46'].includes(a)&&(tab!==3||!war||war.end||!active(o)))fail('Guerra indisponível.')
 if(['army47','roll41','war','join46','leave46','next41'].includes(a))trace46=[]
 if(['aid42','roll41','line41','next41','retreat41','peace','return'].includes(a)&&(tab!==3||!war||(!gm&&war.secret)||!active(o)))fail('Batalha indisponível.')
 if(!gm&&!combat42&&!['aid42','orgPay40','money39','take39','give39','relation28','admit28','approve28','reject28','setRank28','expel28','recruit','jump','advance','continue','setDate','apply','withdraw','move','pay','line41','roll41','retreat41'].includes(a))fail('Apenas o mestre.')
 const pic=async(file=f.pic)=>{let u=URL.createObjectURL(file);try{return await compactPortrait(u)}finally{URL.revokeObjectURL(u)}}
 const transfer=(v,msg)=>{
 if(!Number.isSafeInteger(v)||!Number.isSafeInteger(b.cash))fail('Valor fora do limite.')
 p.coins=coinSplit(balance(p)+BigInt(v));b.history.push({day:w.day,pid,msg:msg+' · '+money(Math.abs(v))});notice=msg
 }
 if(frozen44()&&(['loan','issue40','orgPay40','pay','bank','hunt'].includes(a)||a==='move'&&+f.op!==-1))fail('Banco em crise de sucessão. Apenas saques disponíveis.')
 if(mourning39(o)&&['access38','adjust38','recruit','roles28','treasury','money39','give39','take39','economy28','member','admit28','setRank28','approve28','org','apply','parents27','remove','expel28','reject28','reject','withdraw','delete','relation28','policy39','hold39','schedule39'].includes(a))fail('Organização em crise de sucessão.')
 switch(a){
 case 'roles28':{
 o.policies=o.ranks.map((r,i)=>({pay:num28(f['pay'+i]),rights:Object.keys(rights28).filter(key=>f['perm'+i+'_'+key])}))
 notice='Cargos atualizados.';break}
 case 'pick44':{
 if(!gm||tab!==2||!mourning39(o)||!identity(k)||lost44(k))fail('Sucessor indisponível.')
 const spy=!!conflict(o,k)&&!member(o,k)?.spy
 if(!await openSiteDialog({title:spy?'Autorizar infiltração e nomear?':'Nomear sucessor?',message:name(k)+' · '+rankTitle30(o.ranks[top(o)],k)+' · '+o.title+(spy?'\nHá uma organização incompatível.':''),confirm:true,okText:'Nomear'}))return
 reinstate44(o,k,spy)
 focus27='';orgPage='hierarchy';notice=name(k)+' assume a liderança de '+o.title+'.';dlg.scrollTop=0
 break}
 case 'death44':{
 const x=war&&find(units41(war),k)
 if(tab!==3||!active(o)||!x?.hero||x.hp!==0||x.retired||!pending44(x.hero))fail('Líder indisponível.')
 if(!await confirm44([x.hero]))return
 notice='Crise de sucessão · '+begin44(x.hero,'war').join(', ')
 reset41();dlg.scrollTop=0;break}
 case 'recover43':{
 if(!o?.recovery43?.length||mourning39(o)||bank38(o))fail('Recuperação indisponível.')
 if(await openSiteDialog({title:'Encerrar a crise?',message:o.title,confirm:true,okText:'Encerrar'})){
  o.recovery43=[];o.arrears43=0;record(o,'Recuperação antecipada pelo mestre.')
 }
 break}
 case 'economy28':{
 if(!bank38(o)){o.desert43=!!f.desert43;if(!o.desert43)o.arrears43=0}
 if(!f.source.trim())fail('Informe a fonte de renda.')
 o.income=num28(f.income);if(f.uniform&&!bank38(o))o.upkeep=num28(f.upkeep);else delete o.upkeep;o.source28=f.source.trim()
 notice='Valores atualizados para o próximo mês.';break}
 case 'money39':notice=await transfer39(o,f);break
 case 'give39':case 'take39':notice=await move39(o,f,a==='take39');break
 case 'policy39':
 if(!access39(o)||!gm)fail('Apenas o mestre.')
 setSale39(o,f);notice='Regras de venda salvas.';break
 case 'hold39':case 'schedule39':{
 if(!access39(o)||!gm)fail('Apenas o mestre.')
 const w39=warehouse39(o),lot=w39.slots.find(v=>v?.id===k)
 if(!lot)fail('Lote indisponível.')
 if(a==='hold39'){lot.due=null;notice='Venda cancelada.'}
 else{
 if(!w39.enabled||protected39(lot.item)||!BigInt(lot.price))fail('Venda indisponível.')
 lot.rate=w39.rate
 if(!proceeds39(lot))fail('Valor inferior a um bronze.')
 lot.due=w.day+w39.days;notice='Venda marcada para '+date(lot.due)
 }
 break}

 case 'relation28':{
 const other=org(f.other),v=f.relation
 if(!other||mourning39(other)||other===o||!visible(other)||!allowed28(o,v==='war'?'declare':'diplomacy'))fail('Sem autorização para esta relação.')
 if(v===rel28(o,other))break
 if(!await openSiteDialog({title:'Alterar relação?',message:o.title+' ↔ '+other.title+' · '+relations28[v],confirm:true,danger:v==='war',okText:'Confirmar'}))break
 link28(o,other,v);notice=other.title+' · '+relations28[v];break}
 case 'admit28':case 'approve28':case 'reject28':case 'setRank28':case 'expel28':{
 const who=f.target||k,actor=member(o,actor28()),target=member(o,who)
 if(lost44(who)||!actor||who===actor28()||!identity(who)||actor.rank<=0||target&&target.rank>=actor.rank)fail('Escolha um subordinado.')
 if(a==='setRank28'){
 const rank=num28(f.rank)
 if(!target||rank>=actor.rank||!grant28(o,rank>target.rank?'promote':'demote'))fail('Sem autorização para essa alteração.')
 target.rank=rank;notice=name(who)+' · '+rankTitle30(o.ranks[rank],who)
 }else if(a==='expel28'){
 if(!target||!grant28(o,'expel'))fail('Sem autorização.')
 if(await openSiteDialog({title:'Retirar membro?',message:name(who),confirm:true,danger:true,okText:'Retirar'}))o.members=o.members.filter(m=>m.pid!==who)
 }else{
 if(target||!grant28(o,'admit')||a!=='admit28'&&!requests(o).includes(who))fail('Pedido indisponível.')
 if(a!=='reject28'){
 if(conflict(o,who))fail('Vínculo incompatível. Somente o mestre pode autorizar uma infiltração.')
 o.members.push({pid:who,rank:0,spy:false});notice=name(who)+' · '+o.ranks[0]
 }
 o.requests=requests(o).filter(t=>t!==who)
 }
 break}


 case 'jump':if(day>w.day)advance(day-w.day);break
 case 'setDate':{
 const d=parse(f)

 if(d>w.day)advance(d-w.day)
 else{month28(w.day,d);day=w.day=d;left=0;notice=''}
 break}
 case 'clock':{w.era=f.era;w.months=w.months.map((_,i)=>f['m'+i]);w.seasons=w.seasons.map((_,i)=>f['s'+i]);break}
 case 'advance':advance(f.n*f.unit);break
 case 'continue':advance(left);break
 case 'holiday':{
 const h=find(holidays(),f.hid)
 if(!h||!f.title.trim())fail('Informe o nome do feriado.')
 h.title=f.title.trim();h.day=Number(f.m)*30+Number(f.d)-1;day=day-day%360+h.day;break}
 case 'event':{
 if(f.annual){
 if(f.quest||f.secret||!f.title.trim())fail('Informe só o nome do feriado, sem missão ou sigilo.')
 holidays().push({id:id(),title:f.title.trim(),day:day%360});break}
 const title=[f.title.trim(),state.journal?.quests?.find(q=>q.id===f.quest)?.title].filter(Boolean).join(' · ')
 if(!title)fail('Informe um acontecimento ou escolha a missão.')
 w.events.push({id:id(),title,day,quest:f.quest||'',secret:!!f.secret});break}
 case 'delHoliday':
 case 'delEvent':{
 const annual=a==='delHoliday',x=find(annual?holidays():w.events,k)
 if(!x||!await openSiteDialog({title:annual?'Excluir feriado?':'Excluir evento?',message:x.title+(annual?' · Todos os anos desta campanha':''),confirm:true,danger:true,okText:'Excluir'}))break
 if(annual)w.holidays=holidays().filter(h=>h.id!==k)
 else w.events=w.events.filter(h=>h.id!==k)
 break}
 case 'issue40':await issue40(f);break
 case 'orgPay40':await pay40(l);break
 case 'bank':b.title=f.title;const institution=w.orgs.find(x=>x.preset27===9);if(institution)institution.title=b.title;cash40(w,bronze(f.cash));if(f.pic?.size)b.pic=await pic();break
 case 'move':{
 if(![1,-1].includes(+f.op)||!validMoney([+f.g,+f.s,+f.b]))fail('Confira os valores.')
 let n=Number(coinTotal([+f.g,+f.s,+f.b]))*f.op
 if(!p||!n)fail('Informe a quantia.')
 let account=find(b.accounts,pid)
 if(!account){account={id:pid,sum:0};b.accounts.push(account)}
 if(account.sum+n<0||!Number.isSafeInteger(account.sum+n))fail('Confira o saldo e a quantia.')
 account.sum+=n;transfer(-n,n>0?'Depósito realizado':'Saque realizado');break}
 case 'loan':{
 const t=terms40(f)
 if(!p||mourning39(lender40())||t.amount>b.cash||b.loans.some(x=>!x.org40&&x.pid===pid&&wLate(x)))fail('Confira caixa, prazo e pendências.')
 cash40(w,b.cash-t.amount);transfer(t.amount,'Empréstimo concedido');b.loans.push({id:id(),pid,...t});break}
 case 'hunt':if(!l||l.org40||!wLate(l))fail('Contrato indisponível.');l.hunt=!l.hunt;break
 case 'pay':{if(!p||!l||l.org40||l.pid!==pid||l.paid||w.day<l.day)fail('Contrato indisponível.')
 const amount=due(l);cash40(w,b.cash+amount);transfer(-amount,'Dívida quitada');l.paid=true;l.hunt=false;break}
 case 'copy27':case 'all27':{
 const list=(a==='all27'?houses27.map((_,i)=>i):[+k]).filter(i=>!existing27(i))
 if(!list.length)fail('Os modelos já estão na campanha.')
 if(!await openSiteDialog({title:'Copiar para a campanha?',message:list.length+' organização(ões) · até '+list.length*5+' NPCs no Diário',confirm:true,okText:'Copiar'}))break
 state.journal=cloneItem(previousJournal||{notes:[],quests:[],npcs:[]})
 const created=list.map(adopt27);journalValidate(state.journal)
 scope='all';query='';edit=focus27='';orgPage='hierarchy';dlg.scrollTop=0
 if(created.length===1){oid=created[0].id;tab=2}
 notice=created.length===1?'':created.length+' organizações adicionadas.';break}
 case 'parents27':{
 o.bosses=o.ranks.map((r,i)=>{if(i===top(o))return null
 const n=Number(f['up'+i]);if(!Number.isInteger(n)||n<=i||n>top(o))fail('Escolha um superior válido.');return n})
 focus27='';break}
 case 'org':{
 let v=edit==='new'?{id:id(),members:[]}:o
 let ranks=ranksOf(f.ranks)
 if(!f.title.trim()||!f.type.trim()||!ranks.length||ranks.length>30||new Set(ranks.map(r=>r.toLowerCase())).size!==ranks.length)fail('Informe nome, tipo e até 30 patentes distintas.')
 if(w.orgs.some(x=>x!==v&&x.title.trim().toLowerCase()===f.title.trim().toLowerCase()))fail('Já existe uma organização com esse nome.')
 v.members=roster(v)
 const oldParent=v.ranks?.map((r,i)=>v.ranks[parent27(v,i)])||[]
 const assigned=v.members.map(m=>{const i=ranks.indexOf(v.ranks[m.rank]);return i<0?m.rank:i})
 if(edit!=='new'&&v.gold!==+f.gold)record(v,'Ajuste do tesouro · '+v.gold+' → '+f.gold+' ouros')
 if(edit==='new')v.count=num28(f.count)
 if(!Number.isInteger(+f.cmd)||+f.cmd<1||ranks.length<f.cmd||assigned.some(i=>i>=ranks.length))fail('Confira as patentes e as permissões de comando.')
 if(assigned.filter(i=>i===ranks.length-1).length>1)fail('Deixe apenas um membro no cargo máximo.')
 v.bosses=ranks.map((r,i)=>{if(i===ranks.length-1)return null
 const idx=v.ranks?.indexOf(r)??-1,b=ranks.indexOf(oldParent[idx<0?i:idx])
 return b>i?b:i+1})
 if(v.policies){
 const prior=v.policies,previous=v.ranks
 v.policies=ranks.map((r,i)=>{
 const exact=previous.indexOf(r),old=exact>=0?exact:(previous.length===ranks.length&&!ranks.includes(previous[i])?i:-1)
 return prior[old]||{pay:20,rights:[]}
 })
 }
 v.members.forEach((m,i)=>m.rank=assigned[i])
 Object.assign(v,{title:f.title.trim(),type:f.type.trim(),desc:f.desc,land:f.land,secret:!!f.secret,ranks,command:f.cmd-1,gold:num28(f.gold),count:v.count??0,conflicts:v.conflicts||[]})
 if(f.pic.size)v.pic=await pic()
 if(f.hall?.size)v.hall=await pic(f.hall)
 if(v.preset27===9){b.title=v.title;sync40(v)}
 if(edit==='new'){quarter38(v);w.orgs.push(v);scope='all';query='';orgPage='about'}oid=v.id;edit='';dlg.scrollTop=0;break}
 case 'delete':if((bank38(o)&&b.loans.some(z=>!z.paid))||active40(o).length)fail('Quite os contratos antes de excluir a organização.');if(o.warehouse39?.slots.some(Boolean))fail('Esvazie o Armazém antes de excluir a organização.');if(!active(o)&&(await openSiteDialog({title:'Excluir organização?',message:o.title+' e sua reserva',confirm:true,danger:true,okText:'Excluir'}))){w.orgs=w.orgs.filter(x=>x!==o);w.orgs.forEach(x=>{x.conflicts=x.conflicts.filter(z=>z!==oid);x.ties=x.ties?.filter(t=>t.other!==oid)});tab=4;oid=""}break
 case 'apply':
 if(!p||lost44(pid)||!visible(o)||member(o,pid)||requests(o).includes(pid))fail('Pedido indisponível.')
 o.requests=[...requests(o),pid];notice='Pedido enviado ao mestre.';break
 case 'withdraw':o.requests=requests(o).filter(z=>z!==pid);notice='Pedido cancelado.';break
 case 'reject':
 if(await openSiteDialog({title:'Recusar pedido?',message:name(k),confirm:true,okText:'Recusar'})){
 o.requests=requests(o).filter(z=>z!==k);notice='Pedido recusado.'}break
 case 'member':{
 if(lost44(pid)||!identity(pid)||!Number.isInteger(+f.rank)||!o.ranks[+f.rank])fail('Escolha um personagem e uma patente.')
 if(!f.spy&&conflict(o,pid))fail('Vínculos conflitantes. Autorize a infiltração para abrir uma exceção.')
 if(+f.rank===top(o)){
 const old=chief(o)
 if(old&&old.pid!==pid)fail('O cargo máximo já pertence a '+name(old.pid)+'. Transfira ou retire o titular primeiro.')
 }
 o.members=roster(o).filter(m=>m.pid!==pid);chosen27='';o.members.push({pid,rank:+f.rank,spy:!!f.spy})
 o.requests=requests(o)
 notice=name(pid)+' · '+rankTitle30(o.ranks[+f.rank],pid);break}
 case 'remove':
 if(await openSiteDialog({title:'Retirar membro?',message:name(pid)+' · '+o.title,confirm:true,danger:true,okText:'Retirar'})){
 o.members=o.members.filter(m=>m.pid!==pid);notice='Membro retirado.'}break
 case 'treasury':{
 const delta=BigInt(f.direction)*read39(f)
 if(!['1','-1'].includes(String(f.direction)))fail('Movimento inválido.')
 putFunds39(o,treasury39(o)+delta)
 notice=(delta>0n?'+':'−')+coins39(delta>0n?delta:-delta)+(f.reason.trim()?' · '+f.reason.trim():'');record(o,notice);break}
 case 'access38':{
 if(!gm||bank38(o))fail('Acesso indisponível.')
 quarter38(o).blocked=catalog38().filter(u=>!f['allow-'+u.key]).map(u=>u.key)
 notice='Permissões de recrutamento salvas.';break}
 case 'adjust38':adjust38(o,f);notice='Reserva atualizada.';break
 case 'recruit':notice=recruit38(o,f);break
 case 'aid42':reinforce42(war,f);break
 case 'one48':case 'all48':shown46=roll48(war,k,a==='all48');break
 case 'begin48':opening20=!war.pending48.anchor;begin48(war);break
 case 'war':reset41();start41(w,f);break
 case 'army47':army47(war,f);break
 case 'join46':join46(war,f);break
 case 'leave46':await leave46(war,k);break
 case 'next41':if(!war.end){next41(war);reset41();dlg.scrollTop=0}break
 case 'line41':case 'roll41':case 'retreat41':{
  const unit=current41(war),s=side41(war,unit)
  if(war.end||!field41(unit)||!commands41(war,unit)||war.used||disabled42(unit)||a!=='roll41'&&condition42(unit,'Imobilizado')||a==='retreat41'&&fx41(unit,'control'))fail('Ordem indisponível.')
  if(a==='roll41'){
   action41(war,choice41,marks41);reset41();animate41=true
  }else if(a==='line41'){
   unit.back=!unit.back
   log41(war,troop41(war,unit)+(unit.back?' · Foi para a retaguarda':' · Avançou para a frente'))
   reset41()
  }else if(await openSiteDialog({title:'Recuar?',message:unit.hero?unit.m.name:unit.m.name+' · '+living41(unit)+' de '+unit.initial+' retornam ao Quartel.',confirm:true,okText:'Recuar'})){
   release41(s,unit);cleanGuard41(war)
   log41(war,troop41(war,unit)+(unit.hero?' · Recuou':' · Recuou com '+living41(unit)+' unidades'))
   war.used=true;conclude41(war);reset41()
  }
  break}
 case 'peace':if(!war.end&&await openSiteDialog({title:'Encerrar por acordo?',message:'As baixas serão mantidas.',confirm:true,okText:'Encerrar'})){war.end='Acordo';reset41()}break
 case 'return':
 if(!await finish43(w,f))return
 reset41();dlg.scrollTop=0;break

 }
 if(combat42)writeHeroes42(w.war)
 if(trace46?.length){
  const title=w.war?.last?.title||'Início do turno'
  const lines=w.war?.last?.lines||w.war?.log.slice(0,2)||[]
  shown46={title,dice:trace46,lines}
  if(w.war)log41(w.war,title+' · '+trace46.slice(0,100).map(t=>'d'+t.d+' = '+t.n).join(' · ')+(trace46.length>100?' …':''))
 }
 if(combat42&&w.war?.end)dlg.scrollTop=0
 await Store.flush();if(a==='return')draft43=null;if(['jump','advance','setDate','continue'].includes(a)){panel='';dlg.scrollTop=0}
 }catch(err){opening20=false;undo47?.();shown46=null;for(const [p,prev] of snapshots42){for(const key of Object.keys(p))delete p[key];Object.assign(p,prev)}reset41();state.journal=previousJournal;oid=previousOrg;scope=previousScope;tab=previousTab;state.realm=JSON.parse(before);day=oldDay;left=oldLeft;for(const [actor,coins] of wallets)actor.coins=coins;for(const [actor,slots] of bags39)actor.bagSlots=slots;notice=err.message}
 finally{trace46=null;lock=false}
 render()
 if(shown46){
  lock=true
  try{await dice46(shown46.title,shown46.dice,shown46.lines)}
  catch(e){notice='Rolagem registrada no histórico.'}
  finally{lock=false}
 }
 }
 draw();if(notice)dlg.scrollTop=0
 if(opening20&&dlg.open)arenaBattleIntro(true)
 if(a==='return'&&war&&w===W()&&!w.war){
  if(f.chest47&&!travelAllowed(4)&&roadChest()){roadPerson='';roadResume()}
  const history=dlg.querySelector?.('form.plan41 + details')
  if(history){history.open=true;const latest=history.querySelector('details');if(latest)latest.open=true;history.scrollIntoView({block:'start'})}
 }
 if(['roll41','aid42','line41'].includes(a)&&innerWidth<=830)dlg.querySelector('#detail41')?.scrollIntoView({block:'nearest'})
 animate41=false
}
// Keep titles separate from the stored names and from the journal's sort key.
function titles31(key){
 if(!key)return ''
 const result=new Set()
 for(const o of state.realm?.orgs||[]){
  if(o.secret)continue
  const m=o.members?.find(x=>x.pid===key)
  if(m&&!m.spy&&o.ranks?.[m.rank])result.add(rankTitle30(o.ranks[m.rank],key))
 }
 return [...result].join(' · ')
}
window.guildTitles31=titles31
window.sheetTitles31=()=>{
 const tag=$('name'),titles=titles31(c()?.marketId)
 if(!tag)return
 if(titles){
  tag.dataset.ranks=titles
  tag.title=titles
 }else{
  delete tag.dataset.ranks
  tag.removeAttribute('title')
 }
}
window.sheetTitles31()
if(typeof state!=='undefined')showCampaignLabel()
})();

