export const VERSION=1;
export const categories=['Passagens','Hospedagem','Aluguel de carro','Combustível','Pedágio','Estacionamento','Uber / táxi','Transporte público','Transfer','Café da manhã','Almoço','Jantar','Lanches','Alimentação geral','Passeios / ingressos','Seguro viagem','Documentação / taxas','Internet / eSIM','Compras','Taxas financeiras','Imprevistos','Outros'];
export const food=['Café da manhã','Almoço','Jantar','Lanches','Alimentação geral'];
export const statuses=['Sonho','Em estudo','Confirmada','Em andamento','Concluída'];
export const currencies=['BRL','USD','EUR','COP','ARS','CLP','UYU','PYG','PEN','BOB','MXN','GBP','CAD','CHF','JPY','AUD','NZD','ZAR','THB','AED','CNY','KRW','INR','DOP','CRC','PAB','NOK','SEK','DKK','PLN','CZK','HUF','SGD','HKD','TRY','EGP','MAD','IDR','VND','PHP','ILS','ISK','ANG','AWG','XCG'];
export const id=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const money=(v,c='BRL')=>Number.isFinite(v)?new Intl.NumberFormat('pt-BR',{style:'currency',currency:c,maximumFractionDigits: ['COP','JPY','CLP','PYG','KRW','VND'].includes(c)?0:2}).format(v):'—';
export const round=v=>Math.round((v+Number.EPSILON)*100)/100;
export const number=v=>Number.isFinite(Number(v))?Number(v):0;
export const dates=(a,b)=>{if(!a||!b||a>b)return [];let out=[];for(let t=Date.parse(a+'T00:00:00Z');t<=Date.parse(b+'T00:00:00Z')&&out.length<3660;t+=86400000)out.push(new Date(t).toISOString().slice(0,10));return out};
export const empty=()=>({version:VERSION,profile:{name:'',home:'Brasil',people:[{id:'self',name:'Eu',kind:'Adulto'}],params:{},notes:''},accounts:[],trips:[],entries:[],movements:[],savings:[],installments:[],rates:{},categories:[...categories]});
export function share(e,t){return number(e.shares?.[t.mine]??100)/100}
export function planned(e){return e.plan?round(number(e.plan.amount)*number(e.plan.rate)):0}
export function realized(e){return e.actual?round(number(e.actual.brl)):0}
// A budget is an allowance, not a second expense. Child plans consume that allowance.
export const ownPlan=(e,t)=>round(planned(e)*share(e,t));
export const ownActual=(e,t)=>round(realized(e)*share(e,t));
export const budgetCategory=c=>food.includes(c)?'Alimentação':c;
export const budgetDelta=(t,id)=>round((t.budgetTransfers??[]).reduce((a,x)=>a+number(x.adjustments?.[id]),0));
export const allocatedPlan=(e,t)=>round(ownPlan(e,t)+budgetDelta(t,e.id));
export function budgetCandidates(plans,e){
 const match=q=>q.envelope&&q.plan&&q.id!==e.id&&(q.category===e.category||q.category==='Alimentação geral'&&food.includes(e.category))&&(!q.date||q.date===e.date)&&(!e.envelope||!!e.date&&!q.date);
 return plans.filter(match).sort((a,b)=>Number(!!b.date)-Number(!!a.date)||Number(b.category===e.category)-Number(a.category===e.category)||a.id.localeCompare(b.id));
}
export function preferredBudget(plans,e){let candidates=budgetCandidates(plans,e),first=candidates[0];if(!first)return null;let same=candidates.filter(q=>!!q.date===!!first.date&&(q.category===e.category)===(first.category===e.category));return same.length===1?first:null;}
export function budgetModel(t,entries,asOf=today()){
 let es=entries.filter(e=>e.trip===t.id),plans=es.filter(e=>e.plan),byId=new Map(plans.map(e=>[e.id,e]));
 const parent=e=>{if(e.envelope&&!e.date)return null;let p=byId.get(e.budgetId);return budgetCandidates(plans,e).includes(p)?p:preferredBudget(plans,e)};
 const match=(p,e)=>(p.category===e.category||p.category==='Alimentação geral'&&food.includes(e.category));
 const target=new Map(), payments=new Map(plans.map(e=>[e.id,[]]));
 for(let e of es.filter(e=>e.actual)){
  let p=e.plan?e:byId.get(e.linkedPlanId);
  if(!p&&!e.checkedUnlinked){let date=e.date||e.actual.date;let specific=plans.filter(q=>!q.envelope&&!q.activity&&!q.included&&q.date===date&&q.category===e.category&&(q.name||'').trim().toLowerCase()===(e.name||'').trim().toLowerCase()&&!!q.name);p=specific.length===1?specific[0]:preferredBudget(plans,{...e,date})}
  if(p){target.set(e.id,p.id);payments.get(p.id).push(e)}
 }
 const items=new Map();
 for(let p of plans.filter(e=>!e.envelope)){
  let ps=payments.get(p.id),paid=round(ps.reduce((a,e)=>a+ownActual(e,t),0)),rate=number(p.plan.rate),unit=number(p.plan.amount)*share(p,t),cur=p.plan.currency||'BRL';
  let covered=ps.reduce((a,e)=>a+(Number.isFinite(e.coveredAmount)&&e.coveredAmount>=0?e.coveredAmount*share(e,t):e.actual.currency===cur&&Number.isFinite(e.actual.amount)?e.actual.amount*share(e,t):rate>0?ownActual(e,t)/rate:0),0);
  let complete=p.included||ps.some(e=>e.closePlan===true),left=complete?0:Math.max(0,unit-covered),remaining=round(left*rate);
  items.set(p.id,{planned:ownPlan(p,t),paid,remaining,foreignLeft:left,currency:cur,complete:complete||remaining===0,payments:ps,parent:parent(p)?.id??null,pending:remaining});
 }
 for(let p of plans.filter(e=>e.envelope).sort((a,b)=>Number(!!b.date)-Number(!!a.date))){
  let children=plans.filter(e=>parent(e)?.id===p.id),ps=payments.get(p.id),paid=round(ps.reduce((a,e)=>a+ownActual(e,t),0)+children.reduce((a,e)=>a+items.get(e.id).paid,0));
  let effective=parent(p)?ownPlan(p,t):allocatedPlan(p,t);let remaining=round(effective-paid),committed=round(children.reduce((a,e)=>a+items.get(e.id).pending,0));
  let active=t.status!=='Concluída'&&(!p.date||p.date>=asOf);let reserved=active?Math.max(0,remaining):0;
  items.set(p.id,{planned:effective,paid,remaining,committed,free:round(remaining-committed),payments:ps,children,complete:false,parent:parent(p)?.id??null,pending:Math.max(reserved,committed)});
 }
 const roots=plans.filter(e=>!parent(e));return {es,plans,roots,items,target};
}
export function pending(e,es,t){let x=budgetModel(t,es).items.get(e.id);return x&&!x.parent?x.pending:0}
export function sumTrip(t,entries){let m=budgetModel(t,entries),plan=round(m.roots.reduce((a,e)=>a+ownPlan(e,t),0)),actual=round(m.es.reduce((a,e)=>a+ownActual(e,t),0)),future=t.closedAt?outstanding(t,entries):round(m.roots.reduce((a,e)=>a+m.items.get(e.id).pending,0)),total=round(m.es.reduce((a,e)=>a+realized(e),0)),unpriced=m.es.filter(e=>!e.actual&&!e.plan&&!e.included).length,limit=plan;return {plan,actual,future,forecast:round(actual+future),total,unpriced,limit,remaining:round(limit-actual),delta:round(limit-actual-future)}}
export function accountInUse(state,id){return state.movements.some(m=>m.account===id||m.target===id)||state.entries.some(e=>e.actual?.payments?.some(p=>p.account===id))}
export function deleteAccount(state,id){if(accountInUse(state,id))throw Error('Este meio de pagamento tem histórico. Arquive-o para preservar os registros.');state.accounts=state.accounts.filter(a=>a.id!==id);for(let t of state.trips){t.methods=t.methods.filter(a=>a!==id);if(t.preferred===id)t.preferred=''}}
export function settlement(t,entries){let balances=Object.fromEntries(t.groups.map(g=>[g.id,0]));for(let e of entries.filter(e=>e.trip===t.id&&e.actual)){let v=realized(e);for(let g of t.groups)balances[g.id]-=v*number(e.shares?.[g.id]??(g.id===t.mine?100:0))/100;for(let p of e.actual.payments??[])balances[p.group]=(balances[p.group]??0)+number(p.brl)}return Object.fromEntries(Object.entries(balances).map(([k,v])=>[k,round(v)]))}
// Moving weighted-average inventory. A withdrawal reduces cost basis proportionally.
export function ledger(movements,entries,strict=false){let slots={};const slot=(a,c)=>slots[a+'|'+c]??={account:a,currency:c,balance:0,cost:0};let events=[...movements.map(m=>({...m,kind:'move'})),...entries.flatMap(e=>(e.actual?.payments??[]).filter(p=>p.account&&p.debitCurrency&&p.debitAmount>0&&p.track).map((p,i)=>({kind:'spend',id:e.id+'-'+i,date:e.actual.date,created:e.actual.created??e.created,account:p.account,currency:p.debitCurrency,amount:p.debitAmount})) )].sort((a,b)=>(a.date??'').localeCompare(b.date??'')||(a.created??'').localeCompare(b.created??'')||a.id.localeCompare(b.id));let costs={};for(let m of events){let s=slot(m.account,m.currency);if(m.kind==='move'&&m.type==='buy'){s.balance+=number(m.amount);s.cost+=number(m.brl);continue}let a=number(m.amount);if(a>s.balance+1e-7){if(strict)throw Error('Saldo insuficiente em '+m.currency+'; registre a compra/entrada antes da saída.');continue}let cost=s.balance>0?s.cost*a/s.balance:0;s.balance-=a;s.cost-=cost;if(Math.abs(s.balance)<1e-8){s.balance=0;s.cost=0}costs[m.id]=round(cost);if(m.kind==='move'&&m.type==='transfer'){let dest=slot(m.target,m.targetCurrency);dest.balance+=number(m.received);dest.cost+=cost}}return {slots:Object.values(slots),costs}}
export function breakfastDays(stay){return stay.breakfast?dates(stay.start,stay.end).slice(1):[]}
export function dynamic(t,entries,category='all',from=today()){let list=entries.filter(e=>e.trip===t.id&&(category==='all'||(category==='food'?food.includes(e.category):e.category===category)));let flexible=list.filter(e=>!e.actual&&!e.included&&!e.protected&&e.plan&&e.date&&e.date>=from&&pending(e,list,t)>0);let spent=list.reduce((a,e)=>a+realized(e)*share(e,t),0);let original=list.reduce((a,e)=>a+planned(e)*share(e,t),0);let fixed=list.filter(e=>!e.actual&&!flexible.includes(e)&&!e.included).reduce((a,e)=>a+pending(e,list,t),0);let limit=category==='all'?sumTrip(t,entries).plan:original;let avail=limit-spent-fixed;return {count:flexible.length,available:round(avail),average:flexible.length?round(Math.max(0,avail)/flexible.length):null,plannedFlexible:round(flexible.reduce((a,e)=>a+pending(e,list,t),0)),ids:flexible.map(e=>e.id)}}
export function analysis(trips,entries,type){let ts=trips.filter(t=>t.status==='Concluída'&&(type==='all'||t.type===type));let ids=new Set(ts.map(t=>t.id));let rows={};for(let e of entries.filter(e=>ids.has(e.trip)&&e.actual&&!e.included)){let t=ts.find(t=>t.id===e.trip),v=realized(e)*share(e,t);if(!rows[e.category])rows[e.category]={category:e.category,total:0,count:0,trips:new Set()};let r=rows[e.category];r.total+=v;r.count++;r.trips.add(t.id)}return Object.values(rows).map(r=>({...r,total:round(r.total),avg:round(r.total/r.count),trips:r.trips.size})).sort((a,b)=>b.total-a.total)}
export function validateBackup(x){if(!x||x.version!==VERSION||!x.profile||typeof x.profile.name!=='string'||!Array.isArray(x.profile.people)||!['accounts','trips','entries','movements','categories'].every(k=>Array.isArray(x[k]))||!x.rates||typeof x.rates!=='object')throw Error('Arquivo incompatível com esta versão.');for(let k of ['accounts','trips','entries','movements']){let seen=new Set();for(let v of x[k]){if(!v||typeof v.id!=='string'||seen.has(v.id))throw Error('Registro inválido ou duplicado: '+k);seen.add(v.id)}}for(let t of x.trips){if(!Array.isArray(t.groups)||!Array.isArray(t.people)||!Array.isArray(t.methods)||!t.groups.some(g=>g.id===t.mine))throw Error('Viagem inválida.')}for(let e of x.entries){if(!x.trips.some(t=>t.id===e.trip)||!e.shares||e.plan&&(!Number.isFinite(e.plan.amount)||!Number.isFinite(e.plan.rate))||e.actual&&(!Number.isFinite(e.actual.brl)||!Array.isArray(e.actual.payments)))throw Error('Despesa inválida.')}for(let k of ['savings','installments'])if(x[k]!==undefined&&!Array.isArray(x[k]))throw Error('Dados de poupança inválidos.');for(let a of x.savings??[])if(!a.id||!['Nacional','Internacional'].includes(a.type)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(a.month)||!Number.isFinite(a.amount)||a.amount<0)throw Error('Aporte inválido.');for(let a of x.installments??[])if(!a.id||!x.entries.some(e=>e.id===a.entry)||!['Nacional','Internacional'].includes(a.type)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(a.start)||!Number.isFinite(a.total)||a.total<=0||!Number.isInteger(a.count)||a.count<1||a.count>120)throw Error('Parcelamento inválido.');if(x.savingRules!==undefined&&!Array.isArray(x.savingRules))throw Error('Aportes recorrentes inválidos.');for(let r of x.savingRules??[])if(!['Nacional','Internacional'].includes(r.type)||!validMonth(r.start)||!Number.isFinite(r.amount)||r.amount<0)throw Error('Aporte recorrente inválido.');for(let t of x.trips)validateTransfers(t,x.entries);ledger(x.movements,x.entries,true);return x}

// Unlinked actuals are never silently matched. Only show candidates in same category.
export function unlinked(t,entries){let m=budgetModel(t,entries);return m.es.filter(e=>e.actual&&!e.plan&&!m.target.has(e.id))}
export function monthAt(start,offset){let [y,m]=start.split('-').map(Number);let d=new Date(Date.UTC(y,m-1+offset,1));return d.toISOString().slice(0,7)}
export function installmentParts(x){let cents=Math.round(x.total*100),q=Math.floor(cents/x.count),rem=cents%x.count;return Array.from({length:x.count},(_,i)=>({month:monthAt(x.start,i),amount:(q+(i<rem?1:0))/100}))}
export function savingsSummary(state,type,month){let row=savingsTimeline(state,type,month,month)[0]??{balance:0,deposit:0,deducted:0,net:0};let events=cashEvents(state).filter(x=>x.type===type);let deducted=round(events.filter(x=>x.month<=month).reduce((a,x)=>a+x.amount,0));return {balance:row.balance,deposits:round(row.balance+deducted),deducted,future:round(events.filter(x=>x.month>month).reduce((a,x)=>a+x.amount,0)),monthDeposit:row.deposit,monthDeducted:row.deducted,monthNet:row.net}}

// Cash flow is deliberately separate from trip cost and wallet inventory.
export const validMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m);
export function billingMonth(date,account={}){let m=date.slice(0,7),day=Number(date.slice(8,10)),close=Number(account.closeDay),due=Number(account.dueDay);if(!close||!due)return monthAt(m,1);let last=Number(new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5,7)),0)).getUTCDate());let cycle=day>=Math.min(close,last)?1:0;return monthAt(m,cycle+(due<=close?1:0))}
export function fundingType(state,m){return ['Nacional','Internacional'].includes(m.savingType)?m.savingType:state.trips?.find(t=>t.id===m.trip)?.type??(m.currency==='BRL'?'Nacional':'Internacional')}
export function cashEvents(state,tripId){let out=[],trips=state.trips??[],entries=state.entries??[],accounts=state.accounts??[];const add=(row)=>{if(validMonth(row.month)&&row.amount>0&&(!tripId||row.trip===tripId))out.push({...row,amount:round(row.amount)})};
 for(let m of state.movements??[])if(m.type==='buy'&&m.date){add({id:m.id,trip:m.trip||'',type:fundingType(state,m),month:m.date.slice(0,7),amount:number(m.brl),name:'Compra de moeda / saldo · '+(accounts.find(a=>a.id===m.account)?.name??m.currency),kind:'Carteira',method:m.paymentMethod||'Pix',date:m.date,entry:'',assumed:!m.savingType})}
 for(let e of entries){let t=trips.find(t=>t.id===e.trip);if(!t||!e.actual)continue;let date=e.actual.date||e.date;if(!date)continue;let manual=(state.installments??[]).find(x=>x.entry===e.id);let legacyLeft=number(manual?.total);if(manual){for(let p of installmentParts(manual))add({id:manual.id,trip:t.id,type:t.type,month:p.month,amount:p.amount,name:e.name,kind:'Crédito parcelado',method:'Crédito',date,entry:e.id})}
 for(let [i,p] of (e.actual.payments??[]).entries()){if(p.group!==t.mine)continue;let value=number(p.brl);if(p.track)continue;let base={id:e.id+'-'+i,trip:t.id,type:t.type,name:e.name,method:p.method,date,entry:e.id};if(p.method==='Crédito'){let skip=Math.min(legacyLeft,value);legacyLeft-=skip;value=round(value-skip);if(value<=0)continue;let start=validMonth(p.billingMonth)?p.billingMonth:billingMonth(date,accounts.find(a=>a.id===p.account));let count=Number.isInteger(p.installments)&&p.installments>=1&&p.installments<=120?p.installments:1;for(let [j,part] of installmentParts({total:value,start,count}).entries())add({...base,month:part.month,amount:part.amount,kind:count>1?`Crédito ${j+1}/${count}`:'Crédito',assumed:!p.billingMonth})}else add({...base,month:date.slice(0,7),amount:value,kind:p.method||'À vista'})}
 }
 // Compatibility for old installment-only data / standalone tests.
 for(let x of state.installments??[])if(!entries.some(e=>e.id===x.entry))for(let p of installmentParts(x))add({id:x.id,trip:x.trip,type:x.type,month:p.month,amount:p.amount,name:'Parcelamento',kind:'Crédito',entry:x.entry});
 return out.sort((a,b)=>a.month.localeCompare(b.month)||(a.date||'').localeCompare(b.date||''));
}
export function depositFor(state,type,month){let exact=(state.savings??[]).find(x=>x.type===type&&x.month===month);if(exact)return {amount:number(exact.amount),explicit:true,planned:month>today().slice(0,7)};let rules=(state.savingRules??[]).filter(x=>x.type===type&&x.start<=month),latest=l=>l.sort((a,b)=>b.start.localeCompare(a.start))[0],rule=latest(rules.filter(x=>x.annual&&x.start.slice(5)===month.slice(5)))??latest(rules.filter(x=>!x.annual));return {amount:number(rule?.amount),explicit:false,planned:!!rule}}
export function savingsTimeline(state,type,start,end){let events=cashEvents(state).filter(e=>e.type===type),first=[start,...events.map(e=>e.month),...(state.savings??[]).filter(x=>x.type===type).map(x=>x.month),...(state.savingRules??[]).filter(x=>x.type===type).map(x=>x.start)].filter(validMonth).sort()[0];let balance=0,rows=[];for(let m=first,i=0;m<=end&&i<2400;m=monthAt(m,1),i++){let d=depositFor(state,type,m),out=events.filter(e=>e.month===m),deducted=round(out.reduce((a,e)=>a+e.amount,0)),opening=balance;balance=round(balance+d.amount-deducted);if(m>=start)rows.push({month:m,opening,deposit:d.amount,explicit:d.explicit,planned:d.planned,out,deducted,net:round(d.amount-deducted),balance})}return rows}
export function tripCashTimeline(state,t){let events=cashEvents(state,t.id),incurred=(state.entries??[]).filter(e=>e.trip===t.id&&e.actual&&(e.actual.date||e.date));let months=[...events.map(e=>e.month),...incurred.map(e=>(e.actual.date||e.date).slice(0,7)),t.start?.slice(0,7),t.end?.slice(0,7)].filter(validMonth).sort();if(!months.length)return [];let rows=[];for(let m=months[0],i=0;m<=months.at(-1)&&i<2400;m=monthAt(m,1),i++){let items=events.filter(e=>e.month===m);rows.push({month:m,items,total:round(items.reduce((a,e)=>a+e.amount,0)),incurred:round(incurred.filter(e=>(e.actual.date||e.date).slice(0,7)===m).reduce((a,e)=>a+ownActual(e,t),0)),currency:round(items.filter(e=>e.kind==='Carteira').reduce((a,e)=>a+e.amount,0)),credit:round(items.filter(e=>e.method==='Crédito'&&e.kind!=='Carteira').reduce((a,e)=>a+e.amount,0))})}return rows}
export function agendaTime(e){return e.time||({'Café da manhã':'08:00','Almoço':'12:00','Jantar':'18:00'}[e.category]??'')}

// Daily agenda is a view of commitments, never a second copy of their payments.
export function agendaItems(t,entries,date){let m=budgetModel(t,entries),allScheduled=m.es.filter(e=>e.date===date&&(e.plan||!e.actual)),dailyBudgets=allScheduled.filter(e=>e.envelope&&m.items.get(e.id)?.children?.length),scheduled=allScheduled.filter(e=>!dailyBudgets.includes(e)),payments=m.es.filter(e=>e.actual&&(e.actual.date||e.date)===date&&!scheduled.some(x=>x.id===e.id));return {scheduled,dailyBudgets,standalone:payments.filter(e=>{let target=m.plans.find(p=>p.id===m.target.get(e.id));return !target?.date||dailyBudgets.includes(target)}),otherPayments:payments.filter(e=>{let target=m.plans.find(p=>p.id===m.target.get(e.id));return target?.date&&target.date!==date})};}
// The original food allowance stays intact. Allocate its remaining balance proportionally
// among still-unpaid dated meals, after reserving fixed commitments. No data is mutated.
export function rootPlan(m,id){let p=m.plans.find(e=>e.id===id);while(p&&m.items.get(p.id)?.parent)p=m.plans.find(e=>e.id===m.items.get(p.id).parent);return p;}
export function paymentTree(m,id){let q=m.items.get(id);return q?[...q.payments,...(q.children??[]).flatMap(e=>paymentTree(m,e.id))]:[];}
export function mealAdjustment(t,entries,asOf=today()){
 if(t.status==='Concluída')return {total:0,spent:0,available:0,adjusted:new Map(),count:0,fixed:0,from:asOf};
 let m=budgetModel(t,entries,asOf), foodRoot=m.roots.filter(e=>food.includes(e.category)), rootIds=new Set(foodRoot.map(e=>e.id));
 let foodPlans=m.plans.filter(e=>rootIds.has(rootPlan(m,e.id)?.id));
 let planIds=new Set(foodPlans.map(e=>e.id));
 let spent=round(m.es.filter(e=>e.actual&&(planIds.has(m.target.get(e.id))||food.includes(e.category)&&!m.target.has(e.id))).reduce((a,e)=>a+ownActual(e,t),0));
 let total=round(foodRoot.reduce((a,e)=>a+allocatedPlan(e,t),0));
 let last=foodPlans.filter(e=>e.date&&paymentTree(m,e.id).some(p=>(p.actual.date||p.date)>=e.date)).map(e=>e.date).sort().at(-1)||asOf;
 let from=last>asOf?last:asOf;
 let eligible=foodPlans.filter(e=>e.date&&e.date>=from&&!e.protected&&!e.included&&!e.activity&&m.items.get(e.id).paid===0&&ownPlan(e,t)>0&&(!e.envelope||!m.items.get(e.id).children?.length));
 let ids=new Set(eligible.map(e=>e.id));
 function reserve(e){let q=m.items.get(e.id);if(ids.has(e.id))return {fixed:0,flex:true};if(!e.envelope)return {fixed:!q.complete&&(e.protected||q.paid>0||!e.date||e.date>=from)?q.remaining:0,flex:false};let parts=(q.children??[]).map(reserve),fixed=parts.reduce((a,c)=>a+c.fixed,0),flex=parts.some(c=>c.flex);if(!flex&&(!e.date||e.protected||e.date>=from&&q.paid===0))fixed=Math.max(0,q.remaining,fixed);return {fixed,flex};}
 let fixed=round(foodRoot.reduce((a,e)=>a+reserve(e).fixed,0));let available=round(total-spent-fixed),weight=eligible.reduce((a,e)=>a+ownPlan(e,t),0),cents=Math.max(0,Math.round(available*100)),used=0;let adjusted=new Map();
 eligible.sort((a,b)=>a.date.localeCompare(b.date)||agendaTime(a).localeCompare(agendaTime(b))||a.id.localeCompare(b.id)).forEach((e,i)=>{let v=i===eligible.length-1?cents-used:Math.min(cents-used,Math.round(cents*ownPlan(e,t)/weight));used+=v;adjusted.set(e.id,v/100)});
 return {total,spent,available,adjusted,count:eligible.length,fixed,from};
}
export function allocation(t,entries){let m=budgetModel(t,entries),s=sumTrip(t,entries);let commitments=round(m.plans.filter(e=>!e.envelope).reduce((a,e)=>a+m.items.get(e.id).remaining,0));return {allocated:s.plan,unallocated:round(s.limit-s.plan),commitments,free:round(s.remaining-commitments)};}

// Budget allocation is distinct from the original price of a specific item.
export function outstanding(t,entries){let m=budgetModel(t,entries);return round(m.plans.filter(e=>!e.envelope&&(e.protected||m.items.get(e.id).paid>0)).reduce((a,e)=>a+m.items.get(e.id).remaining,0));}
export function categoryBalances(t,entries,asOf=today()){
 let m=budgetModel(t,entries,asOf),rows=new Map();const get=c=>{if(!rows.has(c))rows.set(c,{category:c,original:0,budget:0,actual:0,available:0,roots:[]});return rows.get(c)};
 for(let e of m.roots){let r=get(budgetCategory(e.category));r.original+=ownPlan(e,t);r.budget+=allocatedPlan(e,t);r.roots.push(e);}
 for(let e of m.es.filter(e=>e.actual)){let r=get(budgetCategory(rootPlan(m,m.target.get(e.id))?.category??e.category));r.actual+=ownActual(e,t);}
 // Protect actual payments and remaining fixed commitments. Flexible future meals may be reduced.
 const flexible=e=>food.includes(e.category)&&!!e.date&&e.date>=asOf&&!e.protected&&!e.included&&!e.activity&&m.items.get(e.id).paid===0;
 const fixed=e=>{let q=m.items.get(e.id);if(!e.envelope)return flexible(e)?0:q.remaining;if(e.protected)return Math.max(0,q.remaining,q.committed);return (q.children??[]).reduce((a,x)=>a+fixed(x),0);};
 for(let r of rows.values()){
  r.original=round(r.original);r.budget=round(r.budget);r.actual=round(r.actual);r.balance=round(r.budget-r.actual);
  r.capacities=r.roots.map(e=>{let q=m.items.get(e.id);return {id:e.id,amount:e.protected?0:Math.max(0,round(allocatedPlan(e,t)-q.paid-fixed(e)))}});
  r.available=Math.max(0,Math.min(round(r.capacities.reduce((a,x)=>a+x.amount,0)),round(r.balance-r.roots.reduce((a,e)=>a+fixed(e),0))));
 }
 return [...rows.values()].filter(r=>r.original||r.budget||r.actual||r.roots.length).sort((a,b)=>a.category.localeCompare(b.category,'pt-BR'));
}
export function transferBudget(t,entries,from,to,amount,asOf=today()){
 if(t.status==='Concluída')throw Error('Reabra a viagem para transferir valores.');
 amount=round(Number(amount));if(!Number.isFinite(amount)||amount<=0||from===to)throw Error('Informe categorias diferentes e um valor positivo.');
 let rows=categoryBalances(t,entries,asOf),src=rows.find(r=>r.category===from),dest=rows.find(r=>r.category===to);
 if(!src||!dest?.roots.length||amount>src.available)throw Error('Valor acima do saldo que pode ser transferido, ou destino sem planejamento.');
 let remaining=amount,adjustments={};
 for(let c of src.capacities){let take=Math.min(remaining,c.amount);if(take>0){adjustments[c.id]=-take;remaining=round(remaining-take);}if(!remaining)break;}
 if(remaining)throw Error('Saldo indisponível.');
 let target=dest.roots.find(e=>e.envelope&&!e.date)??dest.roots.find(e=>e.envelope)??dest.roots[0];adjustments[target.id]=amount;
 return {id:id(),date:asOf,from,to,amount,adjustments};
}
export function validateTransfers(t,entries){
 if(t.budgetTransfers===undefined)return;
 if(!Array.isArray(t.budgetTransfers))throw Error('Transferências inválidas.');let m=budgetModel(t,entries),roots=new Map(m.roots.map(e=>[e.id,e])),seen=new Set();
 for(let r of t.budgetTransfers){if(!r.id||seen.has(r.id)||r.from===r.to||!Number.isFinite(r.amount)||r.amount<=0||!r.adjustments||typeof r.adjustments!=='object')throw Error('Transferência inválida.');seen.add(r.id);let debit=0,credit=0;for(let [key,v] of Object.entries(r.adjustments)){let e=roots.get(key);if(!e||!Number.isFinite(v)||budgetCategory(e.category)!==(v<0?r.from:r.to))throw Error('Desfaça a transferência antes de excluir ou alterar a categoria desta previsão.');if(v<0)debit-=v;else credit+=v;}if(round(debit)!==round(r.amount)||round(credit)!==round(r.amount))throw Error('Transferência desequilibrada.');}
 for(let e of m.roots)if(budgetDelta(t,e.id)<0&&allocatedPlan(e,t)<0)throw Error('A previsão ficou menor que o valor transferido. Desfaça a transferência primeiro.');
}
export function endTrip(t,entries,date=today()){if(t.status==='Concluída')throw Error('Viagem já encerrada.');return {...t,closedAt:date,previousStatus:t.status,status:'Concluída',closedBudget:sumTrip(t,entries).plan};}
export function reopenTrip(t){let x={...t,status:t.previousStatus&&t.previousStatus!=='Concluída'?t.previousStatus:'Em andamento'};delete x.closedAt;delete x.closedBudget;delete x.previousStatus;return x;}
