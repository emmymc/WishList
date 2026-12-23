import store from './store.js';
const ic={
search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
back:'<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
x:'<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
check:'<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg>',
star:'<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
rec:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
link:'<svg viewBox="0 0 24 24"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
edit:'<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
menu:'<svg viewBox="0 0 24 24"><path d="M5 8h14M5 16h9"/></svg>',
sliders:'<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
moon:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
auto:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/></svg>',
eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
chev:'<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
gift:'<svg viewBox="0 0 24 24"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 9 8 12 8zM12 8s1.5-4.5 4-3.5S15 8 12 8z"/></svg>',
share:'<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
home:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
invite:'<svg viewBox="0 0 24 24"><path d="M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6"/></svg>',
cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
};
const uid=()=>store.newId();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const WHEN={now:'Buy now',soon:'Soon',later:'Someday'};

let S=null,me=null,unsub=null,greet=false,pend=false,authKnown=false;
const setTheme=v=>{if(S){S.profile.theme=v;store.saveProfile({theme:v})}try{localStorage.setItem('shoplists.theme',v)}catch(e){}applyTheme()};

const ui={view:'home',cat:null,sub:'all',st:'tobuy',pr:'all',tm:'all',wh:'all',q:'',sort:'new',tag:''};
const $=s=>document.querySelector(s);
const app=$('#app'),sheet=$('#sheet'),sb=$('#sheetBody');
const SYM={DOP:'RD$',USD:'$',MXN:'MX$',COP:'COL$',ARS:'AR$',CLP:'CLP$',CAD:'CA$',AUD:'A$',BRL:'R$',PEN:'S/',GTQ:'Q',CRC:'₡',HNL:'L',NIO:'C$',PAB:'B/.',JMD:'J$',TTD:'TT$',UYU:'$U',BOB:'Bs',PYG:'₲',VES:'Bs.',CUP:'$MN',HTG:'G'};
const COMMON=['DOP','USD','EUR','MXN','COP','PEN','CLP','ARS','BRL','GBP','CAD'];
let curNames;try{curNames=new Intl.DisplayNames(['en'],{type:'currency'})}catch(e){}
const curName=c=>{try{return curNames?curNames.of(c):c}catch(e){return c}};
let ALLCUR;try{ALLCUR=Intl.supportedValuesOf('currency')}catch(e){ALLCUR=[...COMMON,'AUD','JPY','CHF','CNY','INR','KRW','GTQ','CRC','HNL','NIO','PAB','JMD','TTD','UYU','BOB','PYG','HTG']}
if(!ALLCUR.includes('DOP'))ALLCUR.push('DOP');
function money(n,cur){const v=Number(n)||0,c=cur||S.profile.currency||'USD',d=v%1?2:0;
  // with pesos and dollars side by side, show dollars as US$ so they can't be mixed up
  const sy=c==='USD'&&S.profile.currency!=='USD'&&(S.profile.dualOn||cur)?'US$':SYM[c];
  try{if(sy)return (v<0?'-':'')+sy+new Intl.NumberFormat(undefined,{minimumFractionDigits:d,maximumFractionDigits:d}).format(Math.abs(v));
  return new Intl.NumberFormat(undefined,{style:'currency',currency:c,currencyDisplay:'narrowSymbol',maximumFractionDigits:d}).format(v)}catch(e){return c+' '+v}}
const catOf=id=>S.cats.find(c=>c.id===id);
const subName=it=>{const c=catOf(it.cat);const s=c&&c.subs.find(x=>x.id===it.sub);return s?s.name:''};
const shade=id=>{let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))%997;return 1+h%5};
function toast(t,warn){const el=$('#toast');el.textContent=t;el.classList.toggle('warn',!!warn);el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),warn?3200:2200)}
const starStr=n=>'★'.repeat(n)+'☆'.repeat(5-n);

function tile(it,o={}){
  const ph=`style="--ph:var(--g${shade(it.id)})"`;
  return `<button class="tile ${it.bought&&!o.stars&&!o.recur?'is-bought':''}" data-open="${it.id}" ${ph} aria-label="${esc(it.name)}">
  ${it.img?`<img src="${esc(it.img)}" alt="" loading="lazy">`:`<span class="ph">${esc(it.name.trim()[0]||'·').toUpperCase()}</span>`}
  ${it.need==='need'&&!it.bought?'<i class="dot" title="Need"></i>':''}
  ${it.bought&&!o.stars&&!o.recur?`<i class="chk">${it.gifted?ic.gift:ic.check}</i>`:''}${it.recurring&&!o.recur?`<i class="rec" title="Recurring">${ic.rec}</i>`:''}
  <span class="cap"><b>${esc(it.name)}</b>${o.recur?`<em class="ago">${ago(it.boughtAt).replace('Bought ','')}</em>`:o.stars?`<span class="st">★ ${it.rating}</span>`:`<em>${it.gifted?'Gifted':money(it.price,it.cur)}</em>`}</span></button>`;
}
function filtered(list){
  const q=ui.q.trim().toLowerCase(),tq=q.startsWith('#')?q.slice(1):null;
  let r=list.filter(i=>(!ui.tag||(i.tags||[]).includes(ui.tag))&&(ui.st==='all'||(ui.st==='bought')===!!i.bought)&&(ui.pr==='all'||i.need===ui.pr)&&(ui.tm==='all'||i.when===ui.tm)&&(ui.wh==='all'||i.where===ui.wh)&&(!q||(tq!==null?(i.tags||[]).some(t=>t.startsWith(tq)):(i.name+' '+subName(i)+' '+(i.notes||'')+' '+(i.store||'')+' '+(i.giftFrom||'')+' '+(i.tags||[]).map(t=>'#'+t).join(' ')).toLowerCase().includes(q))));
  const by={new:(a,b)=>b.created-a.created,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,name:(a,b)=>a.name.localeCompare(b.name)}[ui.sort];
  return r.sort(by);
}
function grid(list,addCat=''){
  if(!list.length)return `<div class="empty"><b>Nothing here yet</b>Try another filter, or add something you have your eye on.<div style="margin-top:16px"><button class="btn acc sm" data-add="${addCat}">${ic.plus} Add item</button></div></div>`;
  return `<div class="grid">${list.map(i=>tile(i)).join('')}</div>`;
}
const nFilters=()=>(ui.pr!=='all')+(ui.tm!=='all')+(ui.wh!=='all')+(ui.sort!=='new');
const viewList=()=>{let l=S.items;if(ui.cat){l=l.filter(i=>i.cat===ui.cat);if(ui.sub!=='all')l=l.filter(i=>i.sub===ui.sub)}return l};
const normTag=t=>t.toLowerCase().replace(/^#+/,'').trim().replace(/\s+/g,'-').replace(/[^\p{L}\p{N}_-]/gu,'').slice(0,30);
function allTags(){const m={};S.items.forEach(i=>(i.tags||[]).forEach(t=>m[t]=(m[t]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
function tagRow(){const ts=allTags(),q=ui.q.trim().toLowerCase();if(!ts.length)return '';
  return `<div class="trow" id="trow">${ts.map(([t])=>`<button class="${q==='#'+t?'on':''}" data-tagq="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`}
function searchBox(){
  return ui.searchOn?`<div class="sbox">${ic.search}<input id="q" type="search" placeholder="Search items or #tags" value="${esc(ui.q)}" aria-label="Search"></div>${tagRow()}`:'';
}
// Tag chips under the subcategories: only the tags used in the list you're looking at.
function tagFilter(){
  const m={};viewList().forEach(i=>(i.tags||[]).forEach(t=>m[t]=(m[t]||0)+1));
  const ts=Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([t])=>t);
  if(ui.tag&&!ts.includes(ui.tag))ui.tag='';
  if(!ts.length)return '';
  return `<div class="trow tagf" role="group" aria-label="Filter by tag">${ts.map(t=>`<button class="${ui.tag===t?'on':''}" data-tagf="${esc(t)}" aria-pressed="${ui.tag===t}">#${esc(t)}</button>`).join('')}</div>`;
}
function listbar(){
  const b=(v,l)=>`<button class="${ui.st===v?'on':''}" data-f="st:${v}">${l}</button>`,k=nFilters();
  return `<div class="listbar"><div class="mseg" role="group" aria-label="Status">${b('tobuy','To buy')}${b('bought','Bought')}${b('all','All')}</div>
  <button class="ibtn" data-act="filters" aria-label="Filter and sort" title="Filter and sort">${ic.sliders}${k?`<span class="badge">${k}</span>`:''}</button></div>`;
}
const quick=()=>ui.st==='tobuy'&&ui.pr==='all'&&ui.tm==='all'?'tobuy':ui.st==='tobuy'&&ui.pr==='need'&&ui.tm==='now'?'neednow':ui.st==='bought'&&ui.pr==='all'&&ui.tm==='all'?'bought':'';
/* two currencies: each item may carry its own (it.cur); '' means the main currency */
const mainCur=()=>S.profile.currency||'USD';
const icur=i=>i.cur||mainCur();
const isMain=i=>icur(i)===mainCur();
const dualOn=()=>!!(S.profile.dualOn&&S.profile.currency2&&S.profile.currency2!==mainCur());
const curSym=c=>money(0,c).replace(/[\d.,\s]/g,'')||c;
// adds up prices per currency, main currency first
function sums(list){const m=new Map([[mainCur(),0]]);list.forEach(i=>{const c=icur(i);m.set(c,(m.get(c)||0)+(+i.price||0))});return m}
function moneyAll(list){const m=sums(list),parts=[...m].filter(([c,v],k)=>k===0||v).map(([c,v])=>money(v,c));return parts.join(' + ')}
const spentMonth=(cid)=>{const m=today().slice(0,7);return S.items.filter(i=>i.bought&&!i.gifted&&isMain(i)&&(!cid||i.cat===cid)&&(i.boughtAt||'').startsWith(m)).reduce((a,i)=>a+(+i.price||0),0)};
const budOn=()=>!!S.profile.budgetOn;
function budStrip(label,spent,limit){
  if(!budOn()||!(limit>0))return '';
  const over=spent>limit,pct=Math.min(100,spent/limit*100);
  return `<div class="bud"><div class="bud-row"><span>${label}</span><span><b>${money(spent)}</b> of ${money(limit)}</span></div><div class="meter"><i class="${over?'over':''}" style="width:${pct}%"></i></div><div class="bud-note ${over?'over':''}">${over?money(spent-limit)+' over budget':money(limit-spent)+' left'}</div></div>`;
}

function ring(pct){
  const r=26,C=2*Math.PI*r;
  return `<div class="ring" aria-label="${pct}% bought"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="rt"/><circle cx="32" cy="32" r="${r}" class="rp" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct/100)}"/></svg><span><b>${pct}%</b>bought</span></div>`;
}
function bigCard({title,amt,cap,list,limit,limitLabel}){
  const bought=list.filter(i=>i.bought),left=list.filter(i=>!i.bought);
  const pct=list.length?Math.round(bought.length/list.length*100):0;
  let bar;
  if(budOn()&&limit>0){const sp=limitLabel.spent,over=sp>limit;
    bar=`<div class="c-bar ${over?'over':''}"><i style="width:${Math.min(100,sp/limit*100)}%"></i></div><div class="c-lbl"><span>${money(sp)} of ${money(limit)} · ${limitLabel.text}</span><span>${over?money(sp-limit)+' over':money(limit-sp)+' left'}</span></div>`}
  else{const bl=bought.filter(i=>!i.gifted),all=[...bl,...left];
    // the bar follows the main currency, or the other one if nothing is priced in the main one
    const ms=sums(all),c=ms.get(mainCur())?mainCur():([...ms].find(([k,v])=>v)||[mainCur()])[0];
    const bv=bl.filter(i=>icur(i)===c).reduce((a,i)=>a+(+i.price||0),0),tv=ms.get(c)||0;
    bar=`<div class="c-bar"><i style="width:${tv?bv/tv*100:0}%"></i></div><div class="c-lbl"><span>${moneyAll(bl)} bought so far</span><span>of ${moneyAll(all)}</span></div>`}
  const q=quick(),need=left.filter(i=>i.need==='need'&&i.when==='now').length;
  return `<section class="bcard"><div class="c-top"><div><div class="c-ttl">${title}</div><div class="c-amt">${amt}</div><div class="c-cap">${cap}</div></div>${ring(pct)}</div>${bar}
  <div class="c-chips"><button class="${q==='tobuy'?'on':''}" data-quick="tobuy"><b>${left.length}</b> to buy</button><button class="${q==='neednow'?'on':''}" data-quick="neednow"><i class="dot2"></i><b>${need}</b> needed now</button><button class="${q==='bought'?'on':''}" data-quick="bought"><b>${bought.length}</b> bought</button></div></section>`;
}
function vHome(){
  const p=S.profile,c=ui.cat?catOf(ui.cat):null;
  if(ui.cat&&!c)ui.cat=null;
  const pool=c?S.items.filter(i=>i.cat===c.id):S.items;
  const left=pool.filter(i=>!i.bought),sm=sums(left),others=[...sm].slice(1).filter(([c,v])=>v);
  const amt=money(sm.get(mainCur()))+(others.length?`<span class="c-amt2">${others.map(([c,v])=>'+ '+money(v,c)).join(' ')}</span>`:'');
  const tagsHtml=tagFilter(),list=filtered(viewList());
  const cnt=id=>S.items.filter(i=>i.cat===id).length;
  const sw=(cid,n)=>{const cov=S.items.find(i=>i.cat===cid&&i.img);return `<span class="lsw" style="--ph:var(--g${n%5+1})">${cov?`<img src="${esc(cov.img)}" alt="">`:''}</span>`};
  return `<div class="hgrid"><header class="hpanel"><div class="h-row"><button class="av" data-act="gohome" aria-label="Home">${p.avatar?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||'?')[0].toUpperCase())}</button>
  <button class="h-txt hhome" data-act="gohome" aria-label="Home"><h1 class="greet">Hello, <b>${esc(p.name||'you')}</b></h1><p class="h-sub">${esc(p.tagline||'Everything you have your eye on, in one place.')}</p></button>
  <div class="row">${themePill()}<button class="ibtn" data-act="search" aria-label="${ui.searchOn?'Close search':'Search'}">${ui.searchOn?ic.x:ic.search}</button><button class="ibtn" data-act="menu" aria-label="Menu">${ic.menu}</button></div></div>${searchBox()}</header>
  ${bigCard({title:c?`<b>${esc(c.name)}</b> to buy`:'<b>Wishlist</b> to buy',amt,cap:c?`${left.length} of ${pool.length} items still on the list`:`${left.length} items across ${S.cats.length} lists`,list:pool,limit:c?+c.budget:+p.budget,limitLabel:{spent:spentMonth(c?c.id:undefined),text:'this month'}})}</div>

  <div class="sec"><h2>Your lists</h2><span class="sec-acts">${(()=>{const k=c?(ui.sub!=='all'&&c.subs.some(x=>x.id===ui.sub)?`s:${c.id}:${ui.sub}`:'l:'+c.id):'',T=k&&shareTarget(k);return `<button class="sharebtn" data-act="share" data-k="${k}">${ic.share}${T&&T.tok?'Shared':'Share'}</button>`})()}<button data-act="manage">Edit lists</button></span></div>
  <div class="ltiles" role="tablist" aria-label="Lists">
    <button class="lt ${!c?'on':''}" data-cat="" role="tab" aria-selected="${!c}"><span class="lsw all"></span><b>All items</b><span>${S.items.length} item${S.items.length===1?'':'s'}</span></button>
    ${S.cats.map((k,n)=>`<button class="lt ${c&&c.id===k.id?'on':''}" data-cat="${k.id}" role="tab" aria-selected="${!!(c&&c.id===k.id)}">${sw(k.id,n)}<b>${esc(k.name)}</b><span>${cnt(k.id)} item${cnt(k.id)===1?'':'s'}</span></button>`).join('')}
    <button class="lt new" data-act="newcat"><span class="lsw plus">${ic.plus}</span><b>New list</b><span>Add a category</span></button>
  </div>

  ${c?`<nav class="stabs" aria-label="Subcategories of ${esc(c.name)}"><button class="${ui.sub==='all'?'on':''}" data-sub="all">All</button>${c.subs.map(s=>`<button class="${ui.sub===s.id?'on':''}" data-sub="${s.id}">${esc(s.name)}</button>`).join('')}<button class="add" data-act="addsub" data-id="${c.id}">+ Subcategory</button></nav>`:''}
  ${tagsHtml}
  ${listbar()}<div id="gw">${grid(list,c?c.id:'')}</div>`;
}
function ago(d){if(!d)return '';const [y,m,dd]=d.split('-').map(Number);const n=Math.round((new Date(new Date().toDateString())-new Date(y,m-1,dd))/864e5);
  return n<=0?'Bought today':n===1?'Bought yesterday':n<7?`Bought ${n} days ago`:n<60?`Bought ${Math.round(n/7)} wk ago`:`Bought ${Math.round(n/30)} mo ago`}
function vRecur(){
  const all=S.items.filter(i=>i.recurring),low=all.filter(i=>!i.bought).sort((a,b)=>b.created-a.created),ok=all.filter(i=>i.bought).sort((a,b)=>(a.boughtAt||'').localeCompare(b.boughtAt||''));
  const rtile=i=>`<div class="rt">${tile(i,{recur:true})}<button class="rbtn" data-restock="${i.id}" aria-label="Restock ${esc(i.name)}">${ic.rec}<span>Restock</span></button></div>`;
  return `<header class="hpanel rhead"><button class="backlink" data-nav="cats">${ic.back}Lists</button><div class="h-row"><span class="av loop">${ic.rec}</span><div class="h-txt"><h1 class="greet"><b>Recurring</b> purchases</h1><p class="h-sub">${all.length} items · ${low.length} to restock</p></div>
  <button class="ibtn acc" data-add="" aria-label="Add a recurring item">${ic.plus}</button></div></header>
  ${!all.length?`<div class="empty" style="margin-top:18px"><b>Nothing recurring yet</b>Turn on "Recurring purchase" on things you rebuy, and they'll gather here automatically.</div>`:''}
  ${low.length?`<div class="tgroup"><h3>To restock<small>${low.length}</small></h3></div><div class="grid norec">${low.map(i=>tile(i)).join('')}</div>`:''}
  ${ok.length?`<div class="tgroup"><h3>In stock<small>${ok.length}</small></h3></div><div class="grid">${ok.map(rtile).join('')}</div>`:''}
  ${all.length?'<p class="sample">Items stay in their own lists too. This list fills itself from everything marked recurring.</p>':''}`;
}
function vCats(){
  const rAll=S.items.filter(i=>i.recurring),rLow=rAll.filter(i=>!i.bought).length;
  return `<section class="hero"><p class="hi">Browse</p><h1>Lists</h1><p class="sub">${S.cats.length} categories</p></section>
  <button class="rcard" data-nav="recur"><span class="av loop">${ic.rec}</span><span class="rc-t"><b>Recurring purchases</b><span>${rAll.length} items${rLow?` · <em>${rLow} to restock</em>`:''}</span></span>${ic.chev}</button>
  <div class="cgrid">${S.cats.map(c=>{const its=S.items.filter(i=>i.cat===c.id);const cover=its.find(i=>i.img);const n=S.cats.indexOf(c);
    return `<button class="ctile" data-cat="${c.id}" style="--ph:var(--g${n%5+1})">${cover?`<img src="${esc(cover.img)}" alt="">`:`<span class="big">${String(n+1).padStart(2,'0')}</span>`}<span class="ct"><b>${esc(c.name)}</b><span>${its.length} items · ${c.subs.length} subcategories</span></span></button>`}).join('')}
  <button class="ctile new" data-act="newcat"><span>${ic.plus}New list</span></button></div>
  <div class="cacts"><button class="btn ghost wide" data-act="manage">${ic.edit} Edit lists & subcategories</button><button class="btn ghost wide" data-act="share" data-id="">${ic.share} Share a list</button></div>`;
}
function vTop(){
  const tc=ui.topCat&&catOf(ui.topCat)?ui.topCat:null;
  const bought=S.items.filter(i=>i.bought);
  const pool=tc?bought.filter(i=>i.cat===tc):bought;
  const rated=pool.filter(i=>i.rating>0).sort((a,b)=>b.rating-a.rating||(b.boughtAt||'').localeCompare(a.boughtAt||''));
  const unrated=pool.filter(i=>!i.rating);
  const rc=id=>bought.filter(i=>i.rating>0&&(!id||i.cat===id)).length;
  const sw=(cid,n)=>{const cov=S.items.find(i=>i.cat===cid&&i.img);return `<span class="lsw" style="--ph:var(--g${n%5+1})">${cov?`<img src="${esc(cov.img)}" alt="">`:''}</span>`};
  const groups=[['Loved',5,5],['Really good',4,4],['It was okay',1,3]];
  const avg=rated.length?(rated.reduce((a,i)=>a+i.rating,0)/rated.length).toFixed(1):'–';
  const cname=tc?esc(catOf(tc).name):'';
  return `<header class="hpanel"><div class="h-row"><span class="av star">${ic.star}</span><div class="h-txt"><h1 class="greet"><b>Favorites</b></h1><p class="h-sub">Your best rated buys · ${rated.length} rated${tc?' in '+cname:''} · ${avg} average</p></div></div></header>
  <div class="sec"><h2>Your lists</h2></div>
  <div class="ltiles" role="tablist" aria-label="Lists">
    <button class="lt ${!tc?'on':''}" data-topcat="" role="tab" aria-selected="${!tc}"><span class="lsw all"></span><b>All</b><span>${rc()} rated</span></button>
    ${S.cats.map((k,n)=>`<button class="lt ${tc===k.id?'on':''}" data-topcat="${k.id}" role="tab" aria-selected="${tc===k.id}">${sw(k.id,n)}<b>${esc(k.name)}</b><span>${rc(k.id)} rated</span></button>`).join('')}
  </div>
  ${rated.length?groups.map(([label,lo,hi])=>{const g=rated.filter(i=>i.rating>=lo&&i.rating<=hi);if(!g.length)return '';
    return `<div class="tgroup"><h3><span class="tst">${'★'.repeat(hi)}</span>${label}<small>${g.length}</small></h3></div><div class="grid">${g.map(i=>tile(i,{stars:true})).join('')}</div>`}).join('')
   :`<div class="empty" style="margin-top:18px"><b>No ratings ${tc?'in '+cname+' ':''}yet</b>Mark an item as bought, then give it stars.</div>`}
  ${unrated.length?`<div class="tgroup"><h3>Waiting for your rating<small>${unrated.length}</small></h3></div><div class="grid">${unrated.map(i=>tile(i)).join('')}</div>`:''}`;
}
function vProfile(){
  const p=S.profile,m=today().slice(0,7);
  const bought=S.items.filter(i=>i.bought);
  const spent=bought.filter(i=>!i.gifted&&isMain(i)&&(i.boughtAt||'').startsWith(m)).reduce((a,i)=>a+(+i.price||0),0);
  const rated=bought.filter(i=>i.rating);const avg=rated.length?(rated.reduce((a,i)=>a+i.rating,0)/rated.length).toFixed(1):'–';
  return `<div class="pwrap"><section class="hero" style="display:flex;gap:18px;align-items:flex-end">
  <label class="avatar" aria-label="Change photo">${p.avatar?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||'?')[0].toUpperCase())}<input type="file" accept="image/*" id="avIn"></label>
  <div><p class="hi">Profile</p><h1>${esc(p.name||'You')}</h1><p class="sub">${esc(p.tagline||'')}</p></div></section>
  <div class="stats"><div><b>${S.items.length}</b><span>items</span></div><div><b>${bought.length}</b><span>bought</span></div><div><b>${avg}</b><span>avg rating</span></div></div>
  <form id="pf" style="margin-top:18px">
  <div class="pf2"><label class="f"><span>Name</span><input class="in" name="name" value="${esc(p.name)}"></label>
  <label class="f"><span>Tagline</span><input class="in" name="tagline" value="${esc(p.tagline)}"></label></div>
  <div class="f"><span>Currency</span><button type="button" class="in curbtn" data-act="currency"><span><b>${esc(p.currency)}</b> · ${esc(curName(p.currency))}</span><span class="cursym">${esc(curSym(p.currency))}</span></button></div>
  <label class="sw"><span>Use a second currency<small>Optional. For people who shop in two currencies, like pesos and dollars. Each item gets its own currency, and totals show each one separately.</small></span><input type="checkbox" id="dualTog" ${p.dualOn?'checked':''}></label>
  ${p.dualOn?`<div class="f"><span>Second currency</span><button type="button" class="in curbtn" data-act="currency2">${p.currency2?`<span><b>${esc(p.currency2)}</b> · ${esc(curName(p.currency2))}</span><span class="cursym">${esc(curSym(p.currency2))}</span>`:'<span>Pick a currency</span>'}</button></div>`:''}
  <button class="btn primary wide">Save profile</button></form>
  <div class="label">Appearance</div>
  <div class="box"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:12px"><span><b>Theme</b><p>Auto follows your device's setting.</p></span>${themeSeg()}</div></div>
  <div class="label">Budgeting</div>
  <div class="box"><label class="sw" style="border:0;padding:0"><span>Track a monthly budget<small>Optional. See what you've spent and what's left, overall and per list.</small></span><input type="checkbox" id="budTog" ${p.budgetOn?'checked':''}></label>
  ${p.budgetOn?`${budStrip('Spent this month',spent,+p.budget)||'<p style="margin-top:12px">Set a monthly amount below to start tracking.</p>'}
  <div class="blist" style="margin-top:16px"><label>Overall monthly budget<input class="in" type="number" min="0" step="1" inputmode="decimal" data-bud="total" value="${p.budget||''}" placeholder="0"></label></div>
  <p style="margin:16px 0 4px">Per list (optional)</p>
  <div class="blist">${S.cats.map(c=>`<label>${esc(c.name)}<input class="in" type="number" min="0" step="1" inputmode="decimal" data-bud="${c.id}" value="${c.budget||''}" placeholder="No limit"></label>`).join('')}</div>`:''}</div>
  <div class="label">Account & security</div>
  <button class="acard" data-act="account"><span class="av">${p.avatar?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||'?')[0].toUpperCase())}</span><span class="rc-t"><b>${esc(p.email||'No email yet')}</b><span>Email, password, login sessions</span></span>${ic.chev}</button></div>
`;
}

function budgetToast(it){
  if(!budOn()){toast('Marked as bought — rate it below');return}
  const parts=[],lim=+S.profile.budget,c=catOf(it.cat);let over=false;
  if(lim>0){const r=lim-spentMonth();over=r<0;parts.push(r<0?money(-r)+' over this month':money(r)+' left this month')}
  if(c&&+c.budget>0){const r=+c.budget-spentMonth(c.id);if(r<0)over=true;parts.push(c.name+': '+(r<0?money(-r)+' over':money(r)+' left'))}
  toast(parts.length?'Bought · '+parts.join(' · '):'Marked as bought',over);
}
function applyTheme(){let t='auto';try{t=(S&&S.profile.theme)||localStorage.getItem('shoplists.theme')||'auto'}catch(e){}const r=document.documentElement;if(t==='auto')r.removeAttribute('data-mode');else r.dataset.mode=t}
function themeSeg(){const t=S.profile.theme||'auto';return `<div class="mseg theme" role="radiogroup" aria-label="Appearance">${[['auto','Auto',ic.auto],['light','Light',ic.sun],['dark','Dark',ic.moon]].map(([v,l,i])=>`<button class="${t===v?'on':''}" data-theme-set="${v}" role="radio" aria-checked="${t===v}">${i}${l}</button>`).join('')}</div>`}
function vWelcome(){
  const tiles=[['--x:6%;--y:14%;--s:118px;--r:-9deg;--c:#899770;--d:-1s',ic.star,'Favorites'],
    ['--x:50%;--y:4%;--s:104px;--r:7deg;--c:#B8C89D;--tc:#2B3A22;--d:-3s',ic.check,'Bought'],
    ['--x:30%;--y:44%;--s:132px;--r:4deg;--c:#33452A;--tc:#F4F7EE;--d:-5s',ic.rec,'Restock'],
    ['--x:68%;--y:38%;--s:96px;--r:-6deg;--c:#B76E7C;--d:-2s',ic.link,'Wishlist'],
    ['--x:0%;--y:62%;--s:84px;--r:10deg;--c:#D1E0BC;--tc:#2B3A22;--d:-4s',ic.sliders,'Lists']];
  return `<section class="welcome" aria-label="Welcome"><div class="mesh" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>
  <div class="w-col"><div class="w-art" aria-hidden="true">${tiles.map(([st,i,l])=>`<div class="wt" style="${st}">${i}<span>${l}</span></div>`).join('')}</div>
  <div class="w-copy"><img class="w-logo" src="icons/icon-rounded-256.png" alt="" width="56" height="56"><h1>Everything you want,<br><b>beautifully kept.</b></h1><p>Lists for makeup, skincare, clothes and more. Check things off, then rate what you loved.</p></div>
  ${authForm()}</div></div></section>`;
}
function authForm(){
  const m=ui.authMode||'login';
  const eye=`<button type="button" class="eye" data-act="peek" aria-label="Show password">${ic.eye}</button>`;
  const fld=(n,t,ph,ac,extra='')=>`<label class="wf"><span class="sr">${ph}</span><input name="${n}" type="${t}" placeholder="${ph}" autocomplete="${ac}" required ${n==='password'?'minlength="6"':''}>${extra}</label>`;
  if(m==='reset')return `<form class="w-form" id="authF" data-mode="reset"><p class="w-lead">Enter your email and we'll send you a link to reset your password.</p>
    ${fld('email','email','Email','email')}<p class="w-err" role="alert" hidden></p><button class="wbtn dark">Send reset link</button>
    <p class="w-small"><button type="button" data-auth="login">Back to log in</button></p></form>`;
  const su=m==='signup';
  return `<form class="w-form" id="authF" data-mode="${m}">
    ${su?fld('name','text','Your name','given-name'):''}
    ${fld('email','email','Email','email')}
    ${fld('password','password',su?'Create a password':'Password',su?'new-password':'current-password',eye)}
    ${su?'<p class="w-hint">At least 6 characters.</p>':'<button type="button" class="w-forgot" data-auth="reset">Forgot password?</button>'}
    <p class="w-err" role="alert" hidden></p><button class="wbtn dark">${su?'Create account':'Log in'}</button>
    <p class="w-small">${su?'Already have an account?':'New here?'} <button type="button" data-auth="${su?'login':'signup'}">${su?'Log in':'Create an account'}</button></p>
    ${store.mode==='demo'?'<p class="w-note">Demo mode: accounts and lists are saved in this browser only until Firebase is connected.</p>':''}</form>`;
}
const TH={auto:['Auto (match device)',()=>ic.auto],light:['Light',()=>ic.sun],dark:['Dark',()=>ic.moon]};
const TORDER=['auto','light','dark'];
let tswBusy=false;
function themePill(){const t=S.profile.theme||'auto',P=6+TORDER.indexOf(t);
  return `<div class="tsw" id="tsw"><div class="tpill" role="group" aria-label="Theme"><span class="tind" aria-hidden="true"></span><div class="ttrack" style="--p:${P}">${Array.from({length:15},(_,k)=>{const v=TORDER[k%3],on=k===P;
    return `<button class="${on?'on':''}" data-tq="${k}" aria-label="${on?'Theme: '+TH[v][0]+'. Change theme':TH[v][0]}" ${on?'aria-expanded="false"':'tabindex="-1" aria-hidden="true"'} title="${TH[v][0]}">${TH[v][1]()}</button>`}).join('')}</div></div></div>`}
function tswVisible(w,P){w.querySelectorAll('.ttrack button').forEach(b=>{const k=+b.dataset.tq,vis=w.classList.contains('open')&&k>=P-2&&k<=P;
  if(k===P||vis){b.removeAttribute('tabindex');b.removeAttribute('aria-hidden')}else{b.setAttribute('tabindex','-1');b.setAttribute('aria-hidden','true')}})}
function tswOpen(){const w=$('#tsw');if(!w||tswBusy)return;w.classList.add('open');const P=+w.querySelector('.ttrack').style.getPropertyValue('--p');tswVisible(w,P);w.querySelector('button.on').setAttribute('aria-expanded','true')}
function tswClose(){const w=$('#tsw');if(!w||!w.classList.contains('open')||w.classList.contains('closing'))return;
  const tr=w.querySelector('.ttrack'),P=+tr.style.getPropertyValue('--p');
  w.classList.add('closing');
  // side icons slide right and tuck behind the selected one; the pill's edge travels with them
  tr.querySelectorAll('button').forEach(b=>{const d=P-(+b.dataset.tq);if(d===1||d===2)b.style.transform=`translateX(calc(${d} * var(--st)))`});
  w.classList.remove('open');
  const on=w.querySelector('button.on');if(on)on.setAttribute('aria-expanded','false');
  setTimeout(()=>{tr.querySelectorAll('button').forEach(b=>{b.style.transition='none';b.style.transform=''});tr.getBoundingClientRect();
    tr.querySelectorAll('button').forEach(b=>b.style.transition='');w.classList.remove('closing');tswVisible(w,P)},560)}
function tswPick(k){const w=$('#tsw'),tr=w.querySelector('.ttrack'),P=+tr.style.getPropertyValue('--p');if(tswBusy)return;
  if(k===P){tswClose();return}
  tswBusy=true;const v=TORDER[k%3];
  tr.style.setProperty('--p',k);                                   // the icons slide; the circle stays put
  tr.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.tq===k));
  setTheme(v);
  document.querySelectorAll('[data-theme-set]').forEach(b=>b.classList.toggle('on',b.dataset.themeSet===v));
  setTimeout(()=>{const N=6+TORDER.indexOf(v);                      // quietly re-center the wheel (identical icons, no visible jump)
    tr.style.transition='none';tr.style.setProperty('--p',N);tr.querySelectorAll('button').forEach(b=>{b.style.transition='none';b.classList.toggle('on',+b.dataset.tq===N)});tr.getBoundingClientRect();
    tr.style.transition='';tr.querySelectorAll('button').forEach(b=>{b.style.transition='';const kk=+b.dataset.tq;b.setAttribute('aria-label',kk===N?'Theme: '+TH[v][0]+'. Change theme':TH[TORDER[kk%3]][0])});
    setTimeout(()=>{tswClose();setTimeout(()=>{tswBusy=false;if(pend)refresh()},620)},140)},680);
}
function render(){
  const out=!me;$('.tabbar').hidden=out||!S;$('.topnav').hidden=out||!S;document.body.classList.toggle('signed',!out&&!!S);
  if(out&&authKnown){app.innerHTML=vWelcome();return}
  if(!S){app.innerHTML=`<div class="loading" role="status"><img src="icons/icon-rounded-256.png" alt="" width="56" height="56"><span>${me?'Loading your lists…':''}</span></div>`;return}
  const v={home:vHome,cat:vHome,recur:vRecur,cats:vCats,top:vTop,profile:vProfile}[ui.view];
  app.innerHTML=v();
  document.querySelectorAll('.tab[data-nav],.topnav [data-nav]').forEach(t=>t.classList.toggle('on',t.dataset.nav===ui.view||(ui.view==='recur'&&t.dataset.nav==='cats'&&!t.closest('.topnav'))));
  const mav=$('.minibar .mav');if(mav)mav.innerHTML=S.profile.avatar?`<img src="${esc(S.profile.avatar)}" alt="">`:esc((S.profile.name||'?')[0].toUpperCase());
  miniBar();
  const tav=$('.topnav .tav');if(tav)tav.innerHTML=S.profile.avatar?`<img src="${esc(S.profile.avatar)}" alt="">`:esc((S.profile.name||'?')[0].toUpperCase());
  if(ui.focusQ){ui.focusQ=false;$('#q')?.focus()}
  bindAvatar();
}
function rerenderGrid(){
  const gw=$('#gw');if(!gw)return render();
  const l=filtered(viewList());gw.innerHTML=grid(l,ui.cat||'');const c=$('#cnt');if(c)c.textContent=l.length+' item'+(l.length===1?'':'s');
}

/* sheets */
let kind='';
function open(html,k=''){const was=!sheet.hidden;kind=k;sheet.classList.toggle('drawer',k==='menu');sb.innerHTML=html;sheet.hidden=false;sb.scrollTop=0;if(!was){sb.classList.remove('settled');clearTimeout(open.t);open.t=setTimeout(()=>sb.classList.add('settled'),320)}document.body.style.overflow='hidden'}
function hide(){kind='';sheet.hidden=true;sheet.classList.remove('drawer');sb.innerHTML='';document.body.style.overflow='';sb.style.transform='';sb.style.transition='';sheet.querySelector('.scrim').style.opacity='';clearTimeout(hintT);sb.classList.remove('settled','nudge')}
function close(){hide();render();setTimeout(reloadIfNew,400)}
const head=t=>`<div class="sh-head"><h3>${t}</h3><button class="icon-btn" data-close aria-label="Close">${ic.x}</button></div>`;
function menu(){
  const p=S.profile,cnt=id=>S.items.filter(i=>i.cat===id).length;
  const sw=(cid,n)=>{const cov=S.items.find(i=>(!cid||i.cat===cid)&&i.img);return `<span class="lsw" style="--ph:var(--g${n%5+1})">${cov?`<img src="${esc(cov.img)}" alt="">`:''}</span>`};
  const on=id=>ui.view==='home'&&(ui.cat||'')===id?'on':'';
  const go=(nav,icon,label,act='')=>`<button class="dgo ${!act&&ui.view===nav?'on':''}" ${act?`data-act="${act}"`:`data-nav="${nav}"`}>${icon}<span>${label}</span></button>`;
  open(`<div class="dhead"><button class="av" data-nav="profile" aria-label="Profile">${p.avatar?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||'?')[0].toUpperCase())}</button><div><b>${esc(p.name||'You')}</b><span>${S.items.length} item${S.items.length===1?'':'s'} · ${S.cats.length} list${S.cats.length===1?'':'s'}</span></div><button class="icon-btn" data-close aria-label="Close menu">${ic.x}</button></div>
  <div class="dbody"><div class="dlabel">Your lists</div>
  <nav class="dlists"><button class="${on('')}" data-cat="">${sw('',0)}<span>All items</span><small>${S.items.length}</small></button>${S.cats.map((c,n)=>`<button class="${on(c.id)}" data-cat="${c.id}">${sw(c.id,n)}<span>${esc(c.name)}</span><small>${cnt(c.id)}</small></button>`).join('')}
  <button class="dnew" data-act="newcat"><span class="lsw plus">${ic.plus}</span><span>New list</span></button></nav>
  <div class="dlabel">Go to</div>
  <nav class="dnav">${go('recur',ic.rec,'Recurring purchases')}${go('top',ic.star,'Favorites')}${go('','' +ic.share,'Share','share')}${go('',ic.edit,'Edit lists','manage')}${go('profile',ic.user,'Profile & settings')}${go('',ic.invite,'Invite friends','invite')}</nav>
  <div class="dfoot">${themeSeg()}</div></div>`,'menu');
}
function filters(){
  const g=(grp,opts,cls='')=>`<div class="mseg ${cls}">${opts.map(([v,l,c=''])=>`<button class="${c} ${ui[grp]===v?'on':''}" data-f="${grp}:${v}">${l}</button>`).join('')}</div>`;
  const n=filtered(viewList()).length;
  open(`${head('Filter & sort')}<div class="sh-body">
  <div class="f"><span>Status</span>${g('st',[['tobuy','To buy'],['bought','Bought'],['all','All']])}</div>
  <div class="f"><span>Need or want</span>${g('pr',[['all','Any'],['need','Need','n'],['want','Want']],'need')}</div>
  <div class="f"><span>When</span>${g('tm',[['all','Any'],['now','Buy now'],['soon','Soon'],['later','Someday']])}</div>
  <div class="f"><span>Where</span>${g('wh',[['all','Any'],['store','In store'],['online','Online']])}</div>
  <div class="f"><span>Sort by</span><div class="mseg">${[['new','Newest'],['low','Price, low'],['high','Price, high'],['name','A–Z']].map(([v,l])=>`<button class="${ui.sort===v?'on':''}" data-sort="${v}">${l}</button>`).join('')}</div></div>
  <div class="actions"><button class="btn ghost" data-act="fclear">Reset</button><button class="btn primary" data-close>Show ${n} item${n===1?'':'s'}</button></div></div>`,'filters');
}
let cur=null,formImg='',formTags=[];
function detail(id){
  const it=S.items.find(i=>i.id===id);if(!it)return;cur=id;
  const c=catOf(it.cat),sn=subName(it);
  open(`<div class="d-img" style="--ph:var(--g${shade(it.id)})">${it.img?`<img src="${esc(it.img)}" alt="">`:`<span class="ph">${esc(it.name[0]||'').toUpperCase()}</span>`}<button class="icon-btn d-close" data-close aria-label="Close">${ic.x}</button></div>
  <div class="sh-body"><p class="crumb">${esc(c?c.name:'Uncategorised')}${sn?' · '+esc(sn):''}</p><h2 class="d-name">${esc(it.name)}</h2><p class="d-price">${it.gifted?`Gifted${it.giftFrom?' by '+esc(it.giftFrom):''}${+it.price?' · '+money(it.price,it.cur):''}`:money(it.price,it.cur)}</p>
  <div class="tags">${it.need?`<span class="tag ${it.need==='need'?'need':''}">${it.need==='need'?'Need':'Want'}</span>`:''}${WHEN[it.when]?`<span class="tag">${WHEN[it.when]}</span>`:''}${it.where||it.store?`<span class="tag">${[it.where==='online'?'Online':it.where==='store'?'In store':'',esc(it.store||'')].filter(Boolean).join(' · ')}</span>`:''}${it.recurring?'<span class="tag">Recurring</span>':''}${it.gifted?'<span class="tag">Gifted</span>':it.bought?'<span class="tag">Bought</span>':''}</div>
  ${it.notes?`<p class="notes">${esc(it.notes)}</p>`:''}
  ${(it.tags||[]).length?`<div class="htags">${it.tags.map(t=>`<button data-tagq="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}
  ${it.bought?`<div class="box"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><b>Your rating</b><div class="stars" role="radiogroup" aria-label="Rating">${[1,2,3,4,5].map(n=>`<button data-star="${n}" class="${n<=it.rating?'on':''}" aria-label="${n} stars">${ic.star}</button>`).join('')}</div></div><p>${it.gifted?'Received':'Bought'} ${esc(it.boughtAt||'')}</p></div>`:''}
  ${it.bought&&it.recurring?`<button class="btn acc wide" data-act="again">${ic.rec} Add back to list</button>`:it.gifted?'':`<button class="btn ${it.bought?'ghost':'primary'} wide" data-act="bought">${it.bought?'Mark as not bought':ic.check+' Mark as bought'}</button>`}
  <div class="actions">${it.link?`<a class="btn ghost sm" href="${esc(safeUrl(it.link))}" target="_blank" rel="noopener">${ic.link} Open link</a>`:`<button class="btn ghost sm" data-act="edit">${ic.link} Add link</button>`}<button class="btn ghost sm" data-act="edit">${ic.edit} Edit</button></div>
  <button class="btn ghost wide sharei" style="margin-top:8px" data-act="share" data-k="i:${it.id}">${ic.share} ${it.shareId?'Shared · manage link':'Share this item'}</button>
  <button class="btn danger wide" style="margin-top:8px" data-act="del">Delete item</button></div>`);
  swipeHint();
}
const safeUrl=u=>/^https?:\/\//i.test(u)?u:'https://'+u;
function form(it,preCat,preset={}){
  const e=it||{...{name:'',price:'',link:'',cat:preCat||ui.cat||S.cats[0]?.id||'',sub:ui.cat&&ui.sub!=='all'?ui.sub:'',need:'',when:'',where:'',store:'',recurring:false,bought:false,gifted:false,giftFrom:'',notes:'',img:''},...preset};
  formImg=e.img||'';formTags=[...(e.tags||[])];cur=it?it.id:null;
  const seg=(n,opts)=>`<div class="seg">${opts.map(([v,l])=>`<input type="radio" name="${n}" id="${n}-${v}" value="${v}" ${e[n]===v?'checked':''}><label for="${n}-${v}">${l}</label>`).join('')}</div>`;
  open(`<div class="sh-head"><h3>${it?'Edit item':'New item'}</h3><button class="icon-btn" data-close aria-label="Close">${ic.x}</button></div>
  <form class="sh-body" id="itemF">
  <label class="drop" id="drop">${formImg?`<img src="${esc(formImg)}" alt="">`:`<span>${ic.cam}<br>Add a photo</span>`}<input type="file" accept="image/*" id="imgIn" aria-label="Photo"></label>
  ${formImg?'<button type="button" class="btn ghost sm" style="margin-top:8px" data-act="rmimg">Remove photo</button>':''}
  <div style="height:16px"></div>
  <div class="np"><label class="f"><span>Item name</span><input class="in" name="name" required value="${esc(e.name)}" placeholder="e.g. Hydrating toner"></label>
  ${(()=>{const m=mainCur(),c2=e.cur&&e.cur!==m?e.cur:S.profile.currency2,show=dualOn()||(e.cur&&e.cur!==m);
    let pick=e.cur||'';if(!it){try{pick=localStorage.getItem('mw.lastCur')||''}catch(x){}}if(pick!==c2)pick=m;
    const inp=`<input class="in" name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(e.price)}" placeholder="0.00">`;
    return show?`<div class="f pricef"><span>Price</span><div class="pricecur"><div class="curseg" role="radiogroup" aria-label="Currency">${[m,c2].map(c=>`<input type="radio" name="cur" id="cur-${c}" value="${c}" ${pick===c?'checked':''}><label for="cur-${c}">${esc(curSym(c))}</label>`).join('')}</div>${inp}</div></div>`:`<label class="f"><span>Price</span>${inp}</label>`})()}</div>

  <div class="two"><label class="f"><span>List</span><select class="in" name="cat" id="catSel">${S.cats.map(c=>`<option value="${c.id}" ${c.id===e.cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label class="f"><span>Subcategory</span><select class="in" name="sub" id="subSel">${subOpts(e.cat,e.sub)}</select></label></div>
  <label class="f" id="newSubWrap" hidden><span>New subcategory name</span><input class="in" name="newsub" id="newSubIn" placeholder="e.g. Lip liners"></label>

  <div class="swg"><label class="sw" id="boughtWrap" ${e.gifted?'hidden':''}><span>Already bought<small>Already have it? Rate it after saving</small></span><input type="checkbox" name="bought" id="boughtSw" ${e.bought&&!e.gifted?'checked':''}></label>
  <label class="sw"><span>Gifted<small>Someone gave it to you. Price and store are optional</small></span><input type="checkbox" name="gifted" id="giftSw" ${e.gifted?'checked':''}></label>
  <label class="sw"><span>Recurring purchase<small>Something you rebuy when it runs out</small></span><input type="checkbox" name="recurring" ${e.recurring?'checked':''}></label></div>

  <label class="f" id="fromWrap" ${e.gifted?'':'hidden'}><span>From</span><input class="in" name="giftFrom" value="${esc(e.giftFrom||'')}" placeholder="Who gave it to you?" autocomplete="off"></label>
  <div id="planWrap" ${e.bought||e.gifted?'hidden':''}>
  <div class="f"><span>Need or want</span>${seg('need',[['need','Need'],['want','Want']])}</div>
  <div class="f"><span>When</span>${seg('when',[['now','Buy now'],['soon','Soon'],['later','Someday']])}</div></div>

  <div id="whereWrap" ${e.gifted?'hidden':''}><div class="f"><span>Where to buy</span>${seg('where',[['store','In store'],['online','Online']])}</div></div>
  <div class="two"><label class="f" id="storeWrap" ${e.gifted?'hidden':''}><span>Store</span><input class="in" name="store" id="storeIn" value="${esc(e.store||'')}" placeholder="e.g. Sephora" autocomplete="off"></label>
  <label class="f"><span>Link</span><input class="in" name="link" type="text" inputmode="url" autocapitalize="off" spellcheck="false" value="${esc(e.link)}" placeholder="sephora.com/…"></label></div>
  ${(()=>{const st=[...new Set(S.items.map(i=>(i.store||'').trim()).filter(Boolean))].slice(0,8);return st.length?`<div class="tagsug" style="margin:-8px 0 18px">${st.map(x=>`<button type="button" data-store="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''})()}

  <div class="f"><span>Tags</span><div class="tagbox" id="tagbox"></div><div class="tagsug" id="tagsug"></div></div>
  <label class="f"><span>Notes</span><textarea class="in" name="notes" placeholder="Shade, size, where you saw it…">${esc(e.notes)}</textarea></label>
  <button class="btn primary wide">${it?'Save changes':'Add to list'}</button></form>`);
  drawTags();
}
function drawTags(){
  const box=$('#tagbox');if(!box)return;const keep=$('#tagIn')?.value||'';
  box.innerHTML=formTags.map(t=>`<span class="chip">#${esc(t)}<button type="button" data-rmtag="${esc(t)}" aria-label="Remove ${esc(t)}">${ic.x}</button></span>`).join('')+`<input id="tagIn" placeholder="${formTags.length?'Add another':'Type a tag, press Enter'}" aria-label="Add a tag" enterkeyhint="done" autocomplete="off">`;
  $('#tagIn').value=keep;
  const sug=allTags().map(([t])=>t).filter(t=>!formTags.includes(t)).slice(0,10);
  $('#tagsug').innerHTML=sug.length?sug.map(t=>`<button type="button" data-addtag="${esc(t)}">+ #${esc(t)}</button>`).join(''):'';
}
function addTag(raw){const ti=$('#tagIn');if(ti)ti.value='';raw.split(/,+/).map(normTag).filter(Boolean).forEach(t=>{if(!formTags.includes(t))formTags.push(t)});drawTags();$('#tagIn')?.focus()}
const subOpts=(cid,sel)=>`<option value="">None</option>`+(catOf(cid)?.subs||[]).map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${esc(s.name)}</option>`).join('')+`<option value="__new">+ New subcategory…</option>`;
function manage(){
  open(`${head('Your lists')}<div class="sh-body"><p class="hint" style="margin-top:0">Tap a list to rename it or edit its subcategories.</p>
  <nav class="mlist">${S.cats.map(c=>`<button data-act="opencat" data-id="${c.id}">${esc(c.name)}<small>${c.subs.length} sub${c.subs.length===1?'':'s'}${ic.chev}</small></button>`).join('')}</nav>
  <div style="margin-top:14px"><button class="btn acc wide" data-act="newcat">${ic.plus} New list</button></div></div>`,'manage');
}
let curFor='currency';
function curSheet(which='currency'){
  curFor=which;const sel=S.profile[which];
  const row=c=>`<button data-cur="${c}" class="${c===sel?'on':''}"><span><b>${c}</b> · ${esc(curName(c))}</span><small>${c===sel?ic.check:''}</small></button>`;
  const rest=ALLCUR.filter(c=>!COMMON.includes(c));
  open(`${head(which==='currency2'?'Second currency':'Currency')}<div class="sh-body"><label class="search" style="margin:0 0 14px">${ic.search}<input id="curQ" type="search" placeholder="Search, e.g. peso or DOP" aria-label="Search currencies" data-autofocus></label>
  <div id="curList"><div class="label" style="margin-top:0">Common</div><nav class="mlist">${COMMON.map(row).join('')}</nav>
  <div class="label">All currencies</div><nav class="mlist">${rest.map(row).join('')}</nav></div></div>`,'currency');
}
function devName(){const u=navigator.userAgent;const b=/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Firefox\//.test(u)?'Firefox':/Chrome\//.test(u)?'Chrome':/Safari\//.test(u)?'Safari':'Browser';
  const o=/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?'Android':/Mac OS X|Macintosh/.test(u)?'Mac':/Windows/.test(u)?'Windows':/Linux/.test(u)?'Linux':'this device';
  return {b,o,mobile:/iPhone|Android/.test(u)}}
let sessions=null;
function getSessions(){if(!sessions){const d=devName();sessions=[{id:'me',b:d.b,o:d.o,m:d.mobile,where:'This device',when:'Active now',me:true}]}return sessions}
const backTo=(act,label)=>`<button type="button" class="backlink sh-back" data-act="${act}">${ic.back}${label}</button>`;
function accountSheet(){
  const p=S.profile;
  open(`${head('Account & security')}<div class="sh-body">
  <nav class="mlist">
    <button data-act="acc-email">Email<small>${esc(p.email||'Add email')}${ic.chev}</small></button>
    <button data-act="acc-pass">Change password<small>${ic.chev}</small></button>
    <button data-act="acc-sess">Login sessions<small>${getSessions().length} device${getSessions().length===1?'':'s'}${ic.chev}</small></button>
  </nav>
  <nav class="mlist" style="margin-top:14px"><button data-act="signout">Sign out<small>${ic.chev}</small></button></nav>
  <div class="label">Danger zone</div>
  <button class="btn danger wide" data-act="acc-delete">Delete account</button>
  <p class="hint" style="margin-top:8px">Deletes your account and every list and item. This can't be undone.</p></div>`,'account');
}
function emailSheet(){
  open(`${head('Change email')}<form class="sh-body" id="emailF">${backTo('account','Account & security')}
  <label class="f"><span>Current email</span><input class="in" value="${esc(me.email||'')}" disabled></label>
  <label class="f"><span>New email</span><input class="in" name="email" type="email" autocomplete="email" required placeholder="you@email.com"></label>
  <label class="f"><span>Your password</span><input class="in" name="pw" type="password" autocomplete="current-password" required placeholder="To confirm it's you"></label>
  <p class="hint">We'll send a link to the new address. The change happens once you open it.</p>
  <p class="hint" id="emailErr" hidden></p>
  <button class="btn primary wide">Send confirmation link</button></form>`,'account-sub');
}
function passSheet(){
  open(`${head('Change password')}<form class="sh-body" id="passF">${backTo('account','Account & security')}
  <label class="f"><span>Current password</span><input class="in" name="cur" type="password" autocomplete="current-password" required></label>
  <label class="f"><span>New password</span><input class="in" name="n1" type="password" autocomplete="new-password" minlength="6" required placeholder="At least 6 characters"></label>
  <label class="f"><span>Confirm new password</span><input class="in" name="n2" type="password" autocomplete="new-password" minlength="6" required></label>
  <p class="hint" id="passErr" hidden></p>
  <button class="btn primary wide">Update password</button>
  <button type="button" class="wlink" style="display:block;margin:12px auto 0" data-act="acc-reset">Forgot your current password? Email me a reset link</button></form>`,'account-sub');
}
function sessSheet(){
  const ss=getSessions(),dev=x=>x.m?'<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>':'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20h8"/></svg>';
  open(`${head('Login sessions')}<div class="sh-body">${backTo('account','Account & security')}
  <p class="hint" style="margin-top:0">Places where you're logged in. Log out of any device you don't recognize.</p>
  <div class="sess">${ss.map(x=>`<div class="srow"><span class="sic">${dev(x)}</span><span class="rc-t"><b>${x.b} on ${x.o}</b><span>${x.me?'<em>This device</em> · Active now':`${x.where} · ${x.when}`}</span></span>${x.me?'':`<button class="btn ghost sm" data-logout="${x.id}">Log out</button>`}</div>`).join('')}</div>
  ${ss.length>1?`<button class="btn danger wide" style="margin-top:14px" data-act="acc-logout-all">Log out of all other devices</button>`:''}</div>`,'account-sub');
}
function newCat(){
  open(`${head('New list')}<form class="sh-body" data-newcat><label class="f"><span>List name</span><input class="in" name="n" required placeholder="e.g. Hair, Home, Fragrance" data-autofocus></label>
  <p class="hint">Next, you'll add its subcategories.</p><button class="btn acc wide">Create list</button></form>`,'newcat');
  sb.querySelector('[data-autofocus]')?.focus();
}
function catSheet(id,focus){
  const c=catOf(id);if(!c)return;
  open(`${head('Edit '+esc(c.name))}<div class="sh-body">
  <label class="f"><span>List name</span><input class="in" value="${esc(c.name)}" data-rename="${c.id}"></label>
  <div class="f"><span>Subcategories</span><p class="hint" style="margin:0 0 8px">They show as tabs inside ${esc(c.name)}.</p>
  <div class="chips">${c.subs.map(s=>`<span class="chip">${esc(s.name)}<button data-act="delsub" data-c="${c.id}" data-s="${s.id}" aria-label="Remove ${esc(s.name)}">${ic.x}</button></span>`).join('')||'<span class="hint" style="margin:0">None yet</span>'}</div>
  <form class="addrow" data-newsub="${c.id}"><input class="in" name="n" required placeholder="Add a subcategory" aria-label="New subcategory" data-autofocus><button class="btn acc">Add</button></form></div>
  ${budOn()?`<label class="f"><span>Monthly budget for ${esc(c.name)} (optional)</span><input class="in" type="number" min="0" step="1" inputmode="decimal" data-bud="${c.id}" value="${c.budget||''}" placeholder="No limit"></label>`:''}
  <button class="btn primary wide" data-close>Done</button>
  <button class="btn ghost wide" style="margin-top:8px" data-act="share" data-k="l:${c.id}">${ic.share} ${c.shareId?'Shared · manage link':'Share this list'}</button>
  <button class="btn danger wide" style="margin-top:8px" data-act="delcat" data-id="${c.id}">Delete this list</button></div>`,'cat:'+id);
  if(focus)sb.querySelector('[data-autofocus]')?.focus();
}
function resize(file,max,cb){
  const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{let m=max,u;for(const q of [.8,.65,.5,.5]){const k=Math.min(1,m/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);u=cv.toDataURL('image/jpeg',q);if(u.length<450000)break;m=Math.round(m*.8)}cb(u)};im.onerror=()=>toast('Could not read that image');im.src=r.result};r.readAsDataURL(file);
}

let armed=null;
function arm(btn,key,label){if(armed===key)return true;armed=key;btn.textContent=label;setTimeout(()=>{if(armed===key)armed=null},3000);return false}

document.addEventListener('click',e=>{
  if($('#tsw.open')&&!e.target.closest('#tsw')&&!tswBusy)tswClose();
  const lab=e.target.closest('.seg label');if(lab){const inp=document.getElementById(lab.htmlFor);if(inp&&['where','need','when'].includes(inp.name)&&inp.checked){e.preventDefault();inp.checked=false;return}}
  const t=e.target.closest('[data-nav],[data-cat],[data-sub],[data-f],[data-sort],[data-cur],[data-quick],[data-tagq],[data-tagf],[data-addtag],[data-tq],[data-restock],[data-logout],[data-store],[data-topcat],[data-theme-set],[data-auth],[data-rmtag],[data-open],[data-add],[data-star],[data-act],[data-close]');if(!t)return;
  const d=t.dataset;
  if('close' in d){close();return}
  if(d.nav){hide();ui.view=d.nav;ui.q='';ui.searchOn=false;render();scrollTo(0,0);return}
  if('cat' in d){hide();const was=ui.view;ui.view='home';ui.cat=d.cat||null;ui.sub='all';ui.tag='';render();if(was!=='home')scrollTo(0,0);$('.lt.on')?.scrollIntoView({block:'nearest',inline:'center',behavior:was==='home'?'smooth':'auto'});return}
  if(d.sub){ui.sub=d.sub;render();return}
  if(d.f||d.sort){if(d.sort)ui.sort=d.sort;else{const[g,v]=d.f.split(':');ui[g]=v}render();if(kind==='filters')filters();return}
  if(d.act==='gohome'){hide();Object.assign(ui,{view:'home',cat:null,sub:'all',tag:'',q:'',searchOn:false});render();scrollTo({top:0,behavior:'smooth'});return}
  if(d.act==='search-open'){hide();Object.assign(ui,{view:'home',searchOn:true,focusQ:true});render();scrollTo(0,0);return}
  if(d.act==='search'){ui.searchOn=!ui.searchOn;if(!ui.searchOn)ui.q='';ui.focusQ=ui.searchOn;render();return}
  if(d.tq!==undefined){const w=$('#tsw');if(w.classList.contains('closing'))return;if(!w.classList.contains('open')){tswOpen();return}tswPick(+d.tq);return}
  if(d.act==='menu'){menu();return}
  if(d.act==='share'){if(d.k)shareSheet(d.k);else shareChooser();return}
  if(d.act==='share-start'){startSharing(d.k,t);return}
  if(d.act==='share-send'){const T=shareTarget(d.k);if(!T)return;const u=shareUrl(T.tok);if(navigator.share)navigator.share({title:T.label+' · M Wishlist',text:(S.profile.name?S.profile.name+'’s ':'')+T.label+(T.kind==='item'?'':' list'),url:u}).catch(()=>{});else copyLink(u);return}
  if(d.act==='share-copy'){const T=shareTarget(d.k);if(T)copyLink(shareUrl(T.tok));return}
  if(d.act==='share-stop'){if(arm(t,'ss'+d.k,'Tap again — the link stops working')){const T=shareTarget(d.k);if(!T)return;store.stopShare(T.tok);T.set('');render();shareSheet(d.k);toast('Sharing stopped')}return}
  if(d.tagf!==undefined){ui.tag=ui.tag===d.tagf?'':d.tagf;render();return}
  if(d.act==='invite'){const u=new URL('invite/',location.href).href;if(navigator.share)navigator.share({title:'M Wishlist',text:'Come try M Wishlist',url:u}).catch(()=>{});else window.open(u,'_blank');return}
  if(d.tagq!==undefined){hide();const tq='#'+d.tagq,same=ui.q===tq&&ui.view==='home';Object.assign(ui,{view:'home',searchOn:true,q:same?'':tq,cat:same?ui.cat:null,sub:'all',st:same?ui.st:'all'});render();if(!same)scrollTo(0,0);return}
  if(d.topcat!==undefined){ui.topCat=d.topcat||null;render();$('.lt.on')?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});return}
  if(d.themeSet){setTheme(d.themeSet);document.querySelectorAll('[data-theme-set]').forEach(b=>{const on=b.dataset.themeSet===d.themeSet;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});const tw=$('#tsw');if(tw)tw.outerHTML=themePill();return}
  if(d.auth){ui.authMode=d.auth;render();$('#authF input')?.focus();return}
  if(d.act==='peek'){const i=t.parentElement.querySelector('input');const show=i.type==='password';i.type=show?'text':'password';t.setAttribute('aria-label',show?'Hide password':'Show password');t.classList.toggle('on',show);return}
  if(d.act==='account'){accountSheet();return}
  if(d.act==='acc-email'){emailSheet();return}
  if(d.act==='acc-pass'){passSheet();return}
  if(d.act==='acc-sess'){sessSheet();return}
  if(d.act==='acc-reset'){store.resetPassword(me.email).then(()=>toast('Reset link sent to '+me.email)).catch(e=>toast(authMsg(e),true));return}
  if(d.logout){sessions=getSessions().filter(x=>x.id!==d.logout);sessSheet();toast('Logged out of that device');return}
  if(d.act==='acc-logout-all'){if(arm(t,'lo','Tap again to log out everywhere else')){sessions=getSessions().filter(x=>x.me);sessSheet();toast('Logged out of all other devices')}return}
  if(d.act==='acc-delete'){if(arm(t,'del-acc','Tap again — this erases everything')){if(store.needsReauth())delSheet();else doDelete(t)}return}
  if(d.act==='signout'){if(arm(t,'so','Tap again to sign out')){hide();ui.authMode='login';if(unsub){unsub();unsub=null}store.signOutUser();scrollTo(0,0)}return}
  if(d.restock){const x=S.items.find(i=>i.id===d.restock);if(x){x.bought=false;x.boughtAt='';x.created=Date.now();store.saveItem(x);render();toast(x.name+' is back on your list')}return}
  if(d.addtag){addTag(d.addtag);return}
  if(d.store){$('#storeIn').value=d.store;return}
  if(d.rmtag){formTags=formTags.filter(t=>t!==d.rmtag);drawTags();return}
  if(d.quick){Object.assign(ui,{tobuy:{st:'tobuy',pr:'all',tm:'all'},neednow:{st:'tobuy',pr:'need',tm:'now'},bought:{st:'bought',pr:'all',tm:'all'}}[d.quick]);render();$('.listbar')?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.act==='currency'){curSheet();return}
  if(d.act==='currency2'){curSheet('currency2');return}
  if(d.cur){const k=curFor;S.profile[k]=d.cur;store.saveProfile({[k]:d.cur});close();toast((k==='currency2'?'Second currency: ':'Currency: ')+d.cur+' · '+curName(d.cur));return}
  if(d.act==='newcat'){newCat();return}
  if(d.act==='addsub'){catSheet(d.id,true);return}
  if(d.act==='editcat'||d.act==='opencat'){catSheet(d.id,false);return}
  if(d.act==='filters'){filters();return}
  if(d.act==='fclear'){ui.pr='all';ui.tm='all';ui.wh='all';ui.sort='new';ui.st='tobuy';render();filters();return}
  if(d.open){detail(d.open);return}
  if('add' in d){form(null,d.add||(ui.view==='recur'?'':ui.cat)||'',ui.view==='recur'?{recurring:true}:{});return}
  if(d.star){const it=S.items.find(i=>i.id===cur);it.rating=it.rating===+d.star?0:+d.star;store.saveItem(it);detail(cur);return}
  if(!S)return;
  const it=S.items.find(i=>i.id===cur);
  switch(d.act){
    case 'bought':it.bought=!it.bought;it.boughtAt=it.bought?today():'';store.saveItem(it);detail(cur);if(it.bought)budgetToast(it);else toast('Back on your list');break;
    case 'again':it.bought=false;it.boughtAt='';it.gifted=false;it.created=Date.now();store.saveItem(it);detail(cur);toast('Added back to your list');break;
    case 'edit':form(it);break;
    case 'del':if(arm(t,'del'+cur,'Tap again to delete')){stopShareTokens([it.shareId]);store.deleteItem(it);S.items=S.items.filter(i=>i.id!==cur);close();toast('Item deleted')}break;
    case 'rmimg':formImg='';$('#drop').innerHTML=`<span>${ic.cam}<br>Add a photo</span><input type="file" accept="image/*" id="imgIn">`;t.remove();break;
    case 'manage':manage();break;
    case 'delcat':{const n=S.items.filter(i=>i.cat===d.id).length;if(arm(t,'c'+d.id,n?`Tap again — deletes ${n} items too`:'Tap again to delete')){const dc=catOf(d.id);if(dc)stopShareTokens([dc.shareId,...dc.subs.map(x=>x.shareId),...S.items.filter(i=>i.cat===d.id).map(i=>i.shareId)]);store.deleteList(d.id,S.items.filter(i=>i.cat===d.id));S.cats=S.cats.filter(c=>c.id!==d.id);S.items=S.items.filter(i=>i.cat!==d.id);if(ui.cat===d.id)ui.cat=null;close();toast('List deleted')}break}
    case 'delsub':{const c=catOf(d.c);stopShareTokens([c.subs.find(x=>x.id===d.s)?.shareId]);c.subs=c.subs.filter(s=>s.id!==d.s);const ch=S.items.filter(i=>i.sub===d.s);ch.forEach(i=>{i.sub=''});store.saveList(c);if(ch.length)store.saveItems(ch);if(ui.sub===d.s)ui.sub='all';render();catSheet(c.id);break}
  }
});
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;rerenderGrid()}
  if(e.target.id==='curQ'){const q=e.target.value.trim().toLowerCase();const l=$('#curList');
    if(!q){curSheet();$('#curQ').focus();return}
    const m=ALLCUR.filter(c=>c.toLowerCase().includes(q)||curName(c).toLowerCase().includes(q));
    l.innerHTML=m.length?`<nav class="mlist">${m.map(c=>`<button data-cur="${c}" class="${c===S.profile.currency?'on':''}"><span><b>${c}</b> · ${esc(curName(c))}</span><small>${c===S.profile.currency?ic.check:''}</small></button>`).join('')}</nav>`:'<p class="hint">No currency matches that.</p>'}});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='sort'){ui.sort=t.value;rerenderGrid()}
  if(t.id==='catSel'){$('#subSel').innerHTML=subOpts(t.value,'');$('#newSubWrap').hidden=true}
  if(t.id==='boughtSw'){$('#planWrap').hidden=t.checked}
  if(t.id==='giftSw'){const g=t.checked;$('#boughtWrap').hidden=g;$('#fromWrap').hidden=!g;$('#whereWrap').hidden=g;$('#storeWrap').hidden=g;$('#planWrap').hidden=g||$('#boughtSw').checked;if(g)$('#fromWrap input').focus()}
  if(t.id==='subSel'){const on=t.value==='__new';$('#newSubWrap').hidden=!on;if(on)$('#newSubIn').focus()}
  if(t.dataset.rename){const c=catOf(t.dataset.rename);if(t.value.trim()){c.name=t.value.trim();store.saveList(c);render();sb.querySelector('.sh-head h3').textContent='Edit '+c.name;toast('Renamed')}}
  if(t.id==='imgIn'&&t.files[0])resize(t.files[0],800,u=>{formImg=u;const d=$('#drop');d.querySelector('span')?.remove();d.querySelector('img')?.remove();d.insertAdjacentHTML('afterbegin',`<img src="${u}" alt="">`)});
  if(t.id==='dualTog'){const patch={dualOn:t.checked};if(t.checked&&(!S.profile.currency2||S.profile.currency2===mainCur()))patch.currency2=mainCur()==='USD'?'DOP':'USD';Object.assign(S.profile,patch);store.saveProfile(patch);render();toast(t.checked?'Second currency is on: '+S.profile.currency2:'Second currency is off');return}
  if(t.id==='budTog'){S.profile.budgetOn=t.checked;store.saveProfile({budgetOn:t.checked});render();toast(t.checked?'Budgeting is on':'Budgeting is off')}
  if(t.dataset.bud){const v=parseFloat(t.value)||0;if(t.dataset.bud==='total'){S.profile.budget=v;store.saveProfile({budget:v})}else{const c=catOf(t.dataset.bud);if(c){c.budget=v;store.saveList(c)}}render();toast('Budget saved')}
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,fd=new FormData(f);
  if(f.id==='itemF'){saveItemForm(f,fd);return}
  if(f.id==='emailF'){emailSubmit(f,fd);return}
  if(f.id==='passF'){const e2=$('#passErr');if(fd.get('n1')!==fd.get('n2')){e2.textContent="The new passwords don't match.";e2.hidden=false;e2.classList.add('err');return}
    if(fd.get('n1')===fd.get('cur')){e2.textContent='Pick a password different from your current one.';e2.hidden=false;e2.classList.add('err');return}
    passSubmit(f,fd);return}
  if(f.id==='delF'){delSubmit(f,fd);return}
  if(f.id==='authF'){authSubmit(f,fd);return}
  if(f.id==='pf'){const pp={name:fd.get('name').trim(),tagline:fd.get('tagline').trim()};Object.assign(S.profile,pp);store.saveProfile(pp);render();toast('Profile saved')}
  if('newcat' in f.dataset){const c={id:uid(),name:fd.get('n').trim(),subs:[],budget:0,order:Math.max(-1,...S.cats.map(x=>+x.order||0))+1};if(!c.name)return;S.cats.push(c);store.saveList(c);ui.view='home';ui.cat=c.id;ui.sub='all';render();catSheet(c.id,true);toast(c.name+' created — add its subcategories')}
  if(f.dataset.newsub){const c=catOf(f.dataset.newsub),nm=fd.get('n').trim();if(!nm)return;if(c.subs.some(s=>s.name.toLowerCase()===nm.toLowerCase())){toast(nm+' already exists');return}c.subs.push({id:uid(),name:nm});store.saveList(c);render();catSheet(c.id,true);toast('Added '+nm)}
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='tagIn'){const v=e.target.value;
    if(e.key==='Enter'||e.key===','){e.preventDefault();if(v.trim()){addTag(v);$('#tagIn').value=''}return}
    if(e.key==='Backspace'&&!v&&formTags.length){formTags.pop();drawTags();$('#tagIn').focus();return}}
  if(e.key==='Escape'&&$('#tsw.open')){if(!tswBusy)tswClose();return}
  if(e.key==='Escape'&&!sheet.hidden)close()});
applyTheme();
render();

/* ---------- Firebase wiring (real app) ---------- */
function authMsg(e,ctx){
  const c=(e&&e.code)||'';
  if(/invalid-credential|wrong-password|user-not-found|invalid-login-credentials/.test(c))return ctx==='cur'?"That password isn't right.":"That email and password don't match.";
  return ({'auth/invalid-email':"That email doesn't look right.",'auth/email-already-in-use':'There is already an account with that email. Try logging in.',
    'auth/weak-password':'Use at least 6 characters.','auth/missing-password':'Enter your password.','auth/too-many-requests':'Too many tries. Wait a moment and try again.',
    'auth/network-request-failed':'No connection. Check your internet and try again.','auth/requires-recent-login':'For your security, enter your password again.',
    'auth/operation-not-allowed':'Email log-in is not turned on yet in Firebase.','auth/configuration-not-found':'Log-in is not set up yet in Firebase.','storage/quota-exceeded':'This browser is out of space. Try smaller photos.'})[c]||'Something went wrong. Please try again.';
}
function busy(btn,label){const old=btn.textContent;btn.disabled=true;btn.textContent=label;return()=>{btn.disabled=false;btn.textContent=old}}
function showErr(el,msg){if(!el)return toast(msg,true);el.textContent=msg;el.hidden=false;el.classList.add('err')}

async function authSubmit(f,fd){
  const m=f.dataset.mode,err=f.querySelector('.w-err'),em=(fd.get('email')||'').trim(),pw=fd.get('password')||'';
  err.hidden=true;const done=busy(f.querySelector('.wbtn'),m==='reset'?'Sending…':m==='signup'?'Creating your account…':'Logging in…');
  try{
    if(m==='reset'){await store.resetPassword(em);ui.authMode='login';render();toast('If that email has an account, a reset link is on its way');return}
    greet=true;
    if(m==='signup')await store.signUp((fd.get('name')||'').trim(),em,pw);else await store.signIn(em,pw);
  }catch(e){greet=false;done();showErr(err,authMsg(e))}
}
async function emailSubmit(f,fd){
  const em=(fd.get('email')||'').trim(),done=busy(f.querySelector('.btn.primary'),'Sending…');
  try{await store.changeEmail(em,fd.get('pw')||'');if(store.mode==='demo'){me.email=em;S.profile.email=em}accountSheet();
    toast(store.mode==='demo'?'Email changed to '+em:'Confirmation link sent to '+em)}
  catch(e){done();showErr($('#emailErr'),authMsg(e,'cur'))}
}
async function passSubmit(f,fd){
  const done=busy(f.querySelector('.btn.primary'),'Updating…');
  try{await store.changePassword(fd.get('cur')||'',fd.get('n1')||'');accountSheet();toast('Password updated')}
  catch(e){done();showErr($('#passErr'),authMsg(e,'cur'))}
}
function delSheet(){
  open(`${head('Delete account')}<form class="sh-body" id="delF">${backTo('account','Account & security')}
  <p class="hint" style="margin-top:0">Enter your password to confirm. This deletes your account and every list, item and photo. It can't be undone.</p>
  <label class="f"><span>Your password</span><input class="in" name="pw" type="password" autocomplete="current-password" required data-autofocus></label>
  <p class="hint" id="delErr" hidden></p>
  <button class="btn danger wide">Delete my account</button></form>`,'account-sub');
  sb.querySelector('[data-autofocus]')?.focus();
}
async function delSubmit(f,fd){
  const done=busy(f.querySelector('.btn.danger'),'Checking…');
  try{await store.reauth(fd.get('pw')||'')}catch(e){done();showErr($('#delErr'),authMsg(e,'cur'));return}
  doDelete(f.querySelector('.btn.danger'));
}
async function doDelete(btn){
  busy(btn,'Deleting…');
  if(unsub){unsub();unsub=null}
  try{await store.deleteAccount();hide();ui.authMode='signup';render();scrollTo(0,0);toast('Your account was deleted')}
  catch(e){console.error(e);unsub=me?store.subscribe(onData):null;
    if(e&&e.code==='auth/requires-recent-login')delSheet();else{accountSheet();toast(authMsg(e),true)}}
}
async function saveItemForm(f,fd){
  const btn=f.querySelector('.btn.primary');if(btn.disabled)return;
  const was=S.items.find(i=>i.id===cur);const gifted=fd.get('gifted')==='on';const bought=gifted||fd.get('bought')==='on';
  let sub=fd.get('sub');
  if(sub==='__new'){const nm=(fd.get('newsub')||'').trim();sub='';if(nm){const c=catOf(fd.get('cat'));const ex=c.subs.find(s=>s.name.toLowerCase()===nm.toLowerCase());if(ex)sub=ex.id;else{const ns={id:uid(),name:nm};c.subs.push(ns);store.saveList(c);sub=ns.id}}}
  const pendTag=$('#tagIn')?.value.trim();if(pendTag)pendTag.split(/,+/).map(normTag).filter(Boolean).forEach(t=>{if(!formTags.includes(t))formTags.push(t)});
  const v={where:fd.get('where')||'',store:(fd.get('store')||'').trim(),tags:[...formTags],name:fd.get('name').trim(),price:parseFloat(fd.get('price'))||0,link:(l=>l?(/^https?:\/\//i.test(l)?l:'https://'+l):'')(fd.get('link').trim()),cat:fd.get('cat'),sub,need:fd.get('need')||'',when:fd.get('when')||'',recurring:fd.get('recurring')==='on',bought,gifted,giftFrom:gifted?(fd.get('giftFrom')||'').trim():'',notes:fd.get('notes').trim()};
  if(fd.get('cur')){const c=fd.get('cur');v.cur=c===mainCur()?'':c;try{localStorage.setItem('mw.lastCur',c)}catch(x){}}
  if(gifted){v.where='';v.store='';v.need='';v.when=''}
  if(!v.name)return;
  const id=was?was.id:uid();
  let img=formImg,imgPath=was?.imgPath||'';
  if(formImg&&formImg.startsWith('data:')){
    const done=busy(btn,'Saving photo…');
    try{const r=await store.uploadPhoto('item',id,formImg);img=r.url;imgPath=r.path}
    catch(e){console.error(e);done();toast("Couldn't upload the photo. Check your connection and try again.",true);return}
  }else if(!formImg&&imgPath){store.deletePhoto(imgPath);imgPath=''}
  v.img=img;v.imgPath=imgPath;
  const now=S.items.find(i=>i.id===id);
  if(now){v.boughtAt=bought?(now.boughtAt||today()):'';Object.assign(now,v);store.saveItem(now);detail(now.id);toast('Saved')}
  else{const n={id,rating:0,created:Date.now(),boughtAt:bought?today():'',...v};S.items.push(n);store.saveItem(n);if(n.bought){render();detail(n.id);toast('Added — give it a rating')}else{close();toast('Added to '+(catOf(n.cat)?.name||'list'))}}
}

// Live data: arrives once after log-in, then whenever anything changes (here or on another device).
function onData(d){
  const first=!S;S=d;S.profile.email=me?.email||S.profile.email||'';syncShares();
  try{if(S.profile.theme)localStorage.setItem('shoplists.theme',S.profile.theme)}catch(e){}
  applyTheme();
  if(first){render();if(greet){greet=false;toast('Welcome'+(S.profile.name?', '+S.profile.name:'')+' ✿')}whatsNew();return}
  refresh();
}
// Redraw the page without interrupting typing or the theme switch animation.
function refresh(){
  const a=document.activeElement,typing=a&&app.contains(a)&&(/^(TEXTAREA|SELECT)$/.test(a.tagName)||(a.tagName==='INPUT'&&!/^(file|checkbox|radio|button|submit)$/.test(a.type)));
  if(tswBusy||$('#tsw.open')||typing){if(typing&&a.id==='q')rerenderGrid();else pend=true;return}
  pend=false;render();
}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend)refresh()},0));

store.onAuth(u=>{
  const keepForm=!u&&!me&&authKnown&&$('#authF');authKnown=true;
  if(keepForm)return; // still signed out: don't wipe what is being typed
  if(unsub){unsub();unsub=null}
  me=u;S=null;sessions=null;
  Object.assign(ui,{view:'home',cat:null,sub:'all',q:'',searchOn:false});
  if(u)unsub=store.subscribe(onData);else hide();
  applyTheme();render();
});

/* ---------- updates: pick up a new version without the user doing anything ---------- */
// iPhone home-screen apps often resume the old page instead of reloading it, so look for a new
// version every time the app comes back, and reload once nothing is being typed or edited.
let newVer=false;
function safeToReload(){return sheet.hidden&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))}
function reloadIfNew(){if(newVer&&safeToReload()){newVer=false;location.reload()}}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  const hadSW=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW){newVer=true;reloadIfNew()}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const check=()=>reg.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){check();reloadIfNew()}});
    window.addEventListener('pageshow',e=>{if(e.persisted)check()});
    setInterval(check,30*60*1000);
  }).catch(()=>{});
}


/* ---------- slim bar with the menu that appears once the header scrolls away (phones and tablets) ---------- */
function miniBar(){const m=$('.minibar');if(!m)return;const h=$('.hpanel'),gone=h?h.getBoundingClientRect().bottom<8:scrollY>90;
  const show=!!(me&&S)&&gone;if(m.hidden===!show)return;m.hidden=!show;document.body.classList.toggle('mb',show)}
let mbT=0;addEventListener('scroll',()=>{if(mbT)return;mbT=requestAnimationFrame(()=>{mbT=0;miniBar()})},{passive:true});

/* ---------- swipe down to close a panel (phones and tablets) ---------- */
let drag=null,hintT=0;
const scrimEl=()=>sheet.querySelector('.scrim');
const EASE='cubic-bezier(.65,0,.35,1)';
function dropHint(){const h=sb.querySelector('.swhint');if(!h)return;clearTimeout(hintT);sb.classList.remove('nudge');h.classList.add('out');setTimeout(()=>h.remove(),400)}
let dsx=null;
sb.addEventListener('touchstart',e=>{if(sheet.classList.contains('drawer'))dsx={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
sb.addEventListener('touchend',e=>{if(!dsx||!sheet.classList.contains('drawer'))return;const t=e.changedTouches[0],dx=t.clientX-dsx.x,dy=t.clientY-dsx.y;dsx=null;if(dx<-60&&Math.abs(dx)>Math.abs(dy)*1.5)hide()},{passive:true});
sb.addEventListener('touchstart',e=>{
  if(sheet.classList.contains('drawer'))return;
  dropHint();
  if(e.touches.length!==1||sb.scrollTop>0||e.target.closest('input,textarea,select,.trow,.tagbox'))return;
  drag={y:e.touches[0].clientY,x:e.touches[0].clientX,t:Date.now(),dy:0,on:false,last:e.touches[0].clientY,lt:Date.now(),v:0};
},{passive:true});
sb.addEventListener('touchmove',e=>{
  if(!drag)return;
  const y=e.touches[0].clientY,dy=y-drag.y,dx=e.touches[0].clientX-drag.x;
  if(!drag.on){
    // decide on the very first movement, before the phone starts its own scroll/bounce
    if(dy<0||sb.scrollTop>0||Math.abs(dx)>Math.abs(dy)){drag=null;return}
    drag.on=true;sb.style.transition='none';scrimEl().style.transition='none';
  }
  e.preventDefault();
  const now=Date.now();drag.v=(y-drag.last)/Math.max(1,now-drag.lt);drag.last=y;drag.lt=now;
  drag.dy=Math.max(0,dy);
  sb.style.transform=`translate3d(0,${drag.dy}px,0)`;
  scrimEl().style.opacity=String(Math.max(0,1-drag.dy/(sb.offsetHeight||600)));
},{passive:false});
function endDrag(){
  if(!drag)return;const d=drag;drag=null;if(!d.on)return;
  // closes once pulled down "enough" (a fifth of the card, at most 120px) or flicked down
  const enough=d.dy>Math.min(120,sb.offsetHeight*.2)||(d.v>.45&&d.dy>30);
  if(enough){
    sb.style.transition=`transform .3s ${EASE}`;sb.style.transform='translate3d(0,110%,0)';
    scrimEl().style.transition=`opacity .3s ${EASE}`;scrimEl().style.opacity='0';
    setTimeout(()=>{scrimEl().style.transition='';close()},290);
  }else{
    sb.style.transition=`transform .35s ${EASE}`;sb.style.transform='';
    scrimEl().style.transition=`opacity .35s ${EASE}`;scrimEl().style.opacity='';
    setTimeout(()=>{sb.style.transition='';scrimEl().style.transition=''},360);
  }
}
sb.addEventListener('touchend',endDrag);sb.addEventListener('touchcancel',endDrag);

// One-time hint, shown the first time an item is opened on a touch device after this update.
const HAND='<svg viewBox="0 0 24 24"><path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';
function swipeHint(){
  let seen=true;try{seen=!!localStorage.getItem('mw.swipeHint2')}catch(e){}
  if(seen||!matchMedia('(pointer:coarse)').matches)return;
  try{localStorage.setItem('mw.swipeHint2','1')}catch(e){}
  sb.insertAdjacentHTML('afterbegin',`<div class="swhint" role="status"><div class="swbox"><span class="swtrack"><i class="swtrail"></i><span class="swhand">${HAND}</span></span><b>Swipe down to close</b><small>Pull the card down to go back</small></div></div>`);
  setTimeout(()=>{if(sb.querySelector('.swhint'))sb.classList.add('nudge')},500);
  hintT=setTimeout(dropHint,5200);
}
// Profile photo: bound to the input itself so it still works if the page redraws while the photo picker is open.
function bindAvatar(){const av=$('#avIn');if(av)av.onchange=()=>{const t=av;if(t.files[0])resize(t.files[0],400,async u=>{const old=S.profile.avatar;S.profile.avatar=u;render();try{const r=await store.uploadPhoto('avatar','',u);S.profile.avatar=r.url;store.saveProfile({avatar:r.url});toast('Photo updated')}catch(e){console.error(e);S.profile.avatar=old;render();toast("Couldn't upload the photo. Check your connection and try again.",true)}});}}

/* ---------- share a list by private, view-only link ---------- */
const shareUrl=t=>new URL('share/?id='+encodeURIComponent(t),location.href.split('#')[0]).href;
function copyLink(u){const legacy=()=>{const i=$('#shareLink');let ok=false;if(i){i.focus();i.select();i.setSelectionRange(0,u.length);try{ok=document.execCommand('copy')}catch(e){}}toast(ok?'Link copied':'Press and hold the link to copy it')};(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Link copied')).catch(legacy)}
// What can be shared: a whole list (l:listId), one subcategory (s:listId:subId) or one item (i:itemId).
function shareTarget(k){
  const [t,a,b]=String(k||'').split(':');
  if(t==='l'){const c=catOf(a);if(!c)return null;return {k,kind:'list',label:c.name,tok:c.shareId||'',set:v=>{c.shareId=v;store.saveList(c)},
    view:{scope:'list',listName:c.name,subs:c.subs},items:()=>S.items.filter(i=>i.cat===c.id)}}
  if(t==='s'){const c=catOf(a),sc=c&&c.subs.find(x=>x.id===b);if(!sc)return null;return {k,kind:'subcategory',label:sc.name,tok:sc.shareId||'',set:v=>{if(v)sc.shareId=v;else delete sc.shareId;store.saveList(c)},
    view:{scope:'sub',listName:c.name,subName:sc.name,subs:[sc]},items:()=>S.items.filter(i=>i.cat===c.id&&i.sub===sc.id)}}
  if(t==='i'){const it=S.items.find(i=>i.id===a);if(!it)return null;const c=catOf(it.cat),sc=c&&c.subs.find(x=>x.id===it.sub);return {k,kind:'item',label:it.name,tok:it.shareId||'',set:v=>{it.shareId=v;store.saveItem(it)},
    view:{scope:'item',listName:c?c.name:'',subName:sc?sc.name:'',subs:sc?[sc]:[]},items:()=>[it]}}
  return null;
}
function allShareTargets(){
  const r=[];S.cats.forEach(c=>{if(c.shareId)r.push('l:'+c.id);c.subs.forEach(x=>{if(x.shareId)r.push(`s:${c.id}:${x.id}`)})});
  S.items.forEach(i=>{if(i.shareId)r.push('i:'+i.id)});return r.map(shareTarget).filter(Boolean);
}
function stopShareTokens(toks){toks.filter(Boolean).forEach(t=>store.stopShare(t))}
function shareSheet(k){
  const T=shareTarget(k);if(!T)return;
  const on=!!T.tok,what=T.kind==='list'?'list':T.kind==='subcategory'?'subcategory':'item';
  const sees=T.kind==='item'?'the photo, name, price and link':'the photos, names, prices and links';
  open(`${head('Share '+esc(T.label))}<div class="sh-body">
  <p class="hint" style="margin-top:0">${on?`Anyone with this link can see this ${what}${T.kind==='item'?'':', and only this '+what}. Changes you make show up for them on their own.`:`Make a private link to this ${what}. Anyone you send it to can see ${sees}${T.kind==='item'?' of just this item':T.kind==='subcategory'?', only from this subcategory':''}. They can't add, edit or delete anything, and your notes stay private.`}</p>
  ${on?`<label class="f"><span>Link</span><input class="in" id="shareLink" readonly value="${esc(shareUrl(T.tok))}"></label>
  <div class="actions"><button class="btn primary" data-act="share-send" data-k="${esc(k)}">Send link</button><button class="btn ghost" data-act="share-copy" data-k="${esc(k)}">Copy link</button></div>
  <button class="btn danger wide" style="margin-top:14px" data-act="share-stop" data-k="${esc(k)}">Stop sharing</button>`
  :`<button class="btn acc wide" data-act="share-start" data-k="${esc(k)}">Create share link</button>`}</div>`,'share:'+k);
}
async function startSharing(k,btn){
  const T=shareTarget(k);if(!T||T.tok)return;
  const done=busy(btn,'Creating link…'),tok=store.newShareToken();
  try{await store.startShare(tok,T.view,S.profile,T.items());T.set(tok);render();shareSheet(k);toast('Link ready')}
  catch(e){console.error(e);done();toast(e&&e.code==='share/unavailable'?'Sharing works in the online version of the app':(e&&e.code==='permission-denied'?'Sharing isn’t switched on in Firebase yet':'Couldn’t create the link. Check your connection.'),true)}
}
let shareT=0;
function syncShares(){clearTimeout(shareT);shareT=setTimeout(()=>{if(!S)return;allShareTargets().forEach(T=>store.syncShare(T.tok,T.view,S.profile,T.items()).catch(e=>console.warn('share sync',e)))},800)}

/* ---------- "What's new": shown once per device after an update ---------- */
const NEWS_KEY='mw.news.2026-12-22';
function whatsNew(){
  let seen=true;try{seen=!!localStorage.getItem(NEWS_KEY)}catch(e){}
  if(seen)return;
  try{localStorage.setItem(NEWS_KEY,'1')}catch(e){}
  if(!S.items.length||!sheet.hidden)return; // brand-new accounts don't need it
  const missed=(()=>{try{return !localStorage.getItem('mw.news.2026-12-20b')}catch(e){return true}})(); // missed the last popup too
  open(`${head('What’s new')}<div class="sh-body news">
  <div class="nrow"><span class="nic">${ic.menu}</span><span><b>A real side menu</b>Tap the menu button to open your lists and pages from the side. Tap your photo or greeting to go back Home.</span></div>
  <div class="nrow"><span class="nic"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8"/></svg></span><span><b>Two currencies</b>Shop in pesos and dollars? Turn on <em>Use a second currency</em> in Profile, then pick the currency for each item.</span></div>
  <div class="nrow"><span class="nic">${ic.star}</span><span><b>Favorites</b>Top is now called Favorites: your best rated buys.</span></div>
  <div class="nrow"><span class="nic">${ic.moon}</span><span><b>Clearer dark mode</b>Brighter text and borders so everything is easier to read.</span></div>
  ${missed?`<div class="nrow"><span class="nic">${ic.share}</span><span><b>Share just what you want</b>Share a whole list, one subcategory, or a single item. Tags now show as buttons to filter your list.</span></div>`:''}
  <button class="btn primary wide" data-close style="margin-top:8px">Got it</button></div>`,'news');
}

function shareChooser(){
  open(`${head('Share a list')}<div class="sh-body"><p class="hint" style="margin-top:0">Pick a list or one of its subcategories. To share one item, open it and tap Share. People with the link can only look, not change anything.</p>
  <nav class="mlist">${S.cats.map(c=>`<button data-act="share" data-k="l:${c.id}">${esc(c.name)}<small>${c.shareId?'Shared ':''}${ic.chev}</small></button>${c.subs.map(x=>`<button class="msub" data-act="share" data-k="s:${c.id}:${x.id}">${esc(c.name)} › ${esc(x.name)}<small>${x.shareId?'Shared ':''}${ic.chev}</small></button>`).join('')}`).join('')}</nav></div>`,'share');
}
