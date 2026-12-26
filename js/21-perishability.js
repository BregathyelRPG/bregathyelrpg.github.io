'use strict';
// Prazo absoluto no calendário, armazenado no lote. Modelos e estoque novo não expiram.
function perishDay24(s=state){return Math.max(0,Math.trunc(Number(s.realm?.day)||0));}
function perishDays24(x){const n=x?.perish24?.days;return x?.category==='Consumíveis'&&Number.isSafeInteger(n)&&n>0?n:0;}
function perishStamp24(x,day=perishDay24()){
 if(perishDays24(x)&&!Number.isSafeInteger(x.expires24)){x.expires24=day+perishDays24(x);x.id=itemId();}
 return x;
}
function perishStampChest24(ch,day=perishDay24()){for(const d of ch?.contents||[])if(d.type==='item')perishStamp24(d.item,day);return ch;}
function perishSpoiled24(x){return x?.spoiled24===true||['Pão mofado','Carne podre'].includes(x?.name);}
function perishText24(x){
 const days=perishDays24(x);if(!days)return '';
 if(!Number.isSafeInteger(x.expires24))return 'Validade: '+days+' '+(days===1?'dia':'dias')+' após obter';
 const n=Math.max(0,x.expires24-perishDay24());return 'Validade: '+n+' '+(n===1?'dia restante':'dias restantes');
}
function perishModels24(){
 return [...BAG_BASIC_MODELS,...(state.contentLibraries?.equipment||[])].filter(x=>x.category==='Consumíveis');
}
function perishResult24(rule){
 const after=rule?.result||BAG_BASIC_MODELS.find(m=>m.id===rule?.afterId);
 if(!after||after.category!=='Consumíveis')return null;
 const x=cloneItem(after);delete x.expires24;delete x.perish24;return x;
}
function perishReplace24(x,day,stamp=true){
 if(!x||x.category!=='Consumíveis')return x;
 if(stamp)perishStamp24(x,day);
 if(!perishDays24(x)||!Number.isSafeInteger(x.expires24)||day<x.expires24)return x;
 const result=perishResult24(x.perish24);
 if(!result)return null;
 result.id=itemId();result.quantity=x.quantity;return result;
}
// Varre somente itens em circulação: nunca catálogos ou estoques frescos.
function perishSweep24(s=state,day=perishDay24(s)){
 let changed=0;
 const apply=(x,stamp=true)=>{const before=x?.expires24,y=perishReplace24(x,day,stamp);if(x!==y||before!==y?.expires24)changed++;return y;};
 const seen=new Set();
 const slots=(a)=>{if(!Array.isArray(a)||seen.has(a))return;seen.add(a);for(let i=0;i<a.length;i++)if(a[i])a[i]=apply(a[i]);};
 const contents=ch=>{if(!Array.isArray(ch?.contents))return;ch.contents=ch.contents.filter(d=>{if(d.type!=='item')return true;d.item=apply(d.item);return !!d.item;});};
 for(const p of new Set([...(s.characters||[]),s.character].filter(Boolean)))slots(p.bagSlots);
 for(const ch of s.roadChests||[])contents(ch);
 for(const e of s.caravan?.slots||[])if(e?.kind==='chest')contents(e.chest);
 const wagon=s.caravan?.slots||[];
 for(let i=0;i<wagon.length;i++){const e=wagon[i];if(e?.kind==='item'){e.item=apply(e.item);if(!e.item)wagon[i]=null;}}
 for(const o of s.realm?.orgs||[]){const a=o.warehouse39?.slots||[];for(let i=0;i<a.length;i++){const lot=a[i];if(!lot)continue;const old=lot.item;lot.item=apply(old);if(!lot.item)a[i]=null;else if(old!==lot.item){lot.due=null;lot.price='0';}}}
 if(s.market){
  s.market.listings=(s.market.listings||[]).filter(l=>{const old=l.item;l.item=apply(old);if(!l.item)return false;if(old!==l.item){l.price=[0,0,0];l.mode='Doação';l.wanted='';}return true;});
  for(const n of s.market.npcs||[]){for(let i=0;i<(n.stock||[]).length;i++){const old=n.stock[i];if(!old||!Number.isSafeInteger(old.expires24))continue;const y=apply(old,false);if(old!==y){delete n.prices?.[old.id];n.stock[i]=y;if(y){n.prices??={};n.prices[y.id]={buy:[0,0,0],sell:[0,0,0]};}}}}
 }
 return changed;
}
function perishFields24(d){
 const rule=d.perish24||{},targets=perishModels24().filter(x=>x.id!==d.id);
 const options=targets.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===rule.afterId?'selected':'')+'>'+esc(x.name)+' · '+esc(x.rarity)+'</option>').join('');
 const missing=rule.afterId&&!targets.some(x=>x.id===rule.afterId)&&rule.result?'<option value="'+esc(rule.afterId)+'" selected>'+esc(rule.result.name)+'</option>':'';
 return '<h3>Validade</h3><label class="item-check"><input type="checkbox" name="perishEnabled" '+(perishDays24(d)?'checked':'')+'> Possui validade</label><div id="perishFields24" class="item-cols" '+(perishDays24(d)?'':'hidden')+'>'+field('Dias de validade','perishDays',rule.days||5,'number','min="1" max="36000" step="1" required')+'<label>Após vencer<select name="perishAfter"><option value="">Desaparecer</option>'+options+missing+'</select></label></div>';
}
function perishSaveRule24(d,original,f){
 if(!f.elements.perishEnabled?.checked){delete d.perish24;delete d.expires24;return true;}
 const days=Number(f.elements.perishDays.value),afterId=f.elements.perishAfter.value;
 if(!Number.isSafeInteger(days)||days<1||days>36000)return false;
 const target=perishModels24().find(x=>x.id===afterId)||(afterId===original.perish24?.afterId?original.perish24?.result:null);
 if(afterId&&!target)return false;
 d.perish24={days,afterId};
 if(target){d.perish24.result=cloneItem(target);delete d.perish24.result.perish24;delete d.perish24.result.expires24;}
 if(days!==perishDays24(original)&&Number.isSafeInteger(original.expires24))d.expires24=original.expires24-perishDays24(original)+days;
 return true;
}
function perishOldest24(p,i){
 const x=bag(p)[i];if(!perishDays24(x))return i;
 const key=v=>{const {id,quantity,expires24,...rest}=v;return JSON.stringify(rest);};
 const selected=bag(p).map((v,j)=>({v,j})).filter(({v})=>v&&perishDays24(v)&&v.expires24<x.expires24&&key(v)===key(x)).sort((a,b)=>a.v.expires24-b.v.expires24)[0];
 return selected?selected.j:i;
}
async function perishCondition24(p,i,x){
 const effect=x.consumption,kind=effect.condition;
 if(!CONDITION_KINDS.includes(kind)||kind==='Controlado')return toast('Condição indisponível fora da Arena.');
 if(await openSiteDialog({title:'Consumir '+x.name+'?',message:'Este item aplica '+kind+'.',confirm:true,danger:true,okText:'Consumir'})!==true)return;
 if(bag(p)[i]!==x||x.quantity<1)return;
 const stored=ensureRestState(p).conditions;
 const condition={id:itemId(),kind,remaining:Math.max(1,Math.floor(number(effect.duration)||1)),durationUnit:clockUnit(effect.durationUnit),dotUnit:clockUnit(effect.dotUnit),resistance:'none',attr:names[2],dc:0,dice:cloneItem(effect.amount||{fixed:0}),focus:0,started:false,tick:false};
 if(!stored.some(q=>conditionKindOf(q)===kind))stored.push(condition);
 x.quantity--;if(!x.quantity)bag(p)[i]=null;
 render();toast(x.name+' · '+kind+' aplicado.');
}
