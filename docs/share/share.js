// View-only page for a shared list. Reads shares/{id} and its items; never writes anything.
import { initializeApp, initializeFirestore, connectFirestoreEmulator, doc, collection, onSnapshot } from '../js/vendor/firebase.js';
import { firebaseConfig } from '../js/firebase-config.js';

const $ = s => document.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), sb = $('#sheetBody');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u) ? u : 'https://' + u;
const shade = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; return 1 + h % 5 };
const SYM = { DOP: 'RD$', USD: '$', MXN: 'MX$', COP: 'COL$', ARS: 'AR$', CLP: 'CLP$', CAD: 'CA$', AUD: 'A$', BRL: 'R$', PEN: 'S/', GTQ: 'Q', CRC: '₡', HNL: 'L', NIO: 'C$', PAB: 'B/.', JMD: 'J$', TTD: 'TT$', UYU: '$U', BOB: 'Bs', PYG: '₲', VES: 'Bs.', CUP: '$MN', HTG: 'G' };
const ic = {
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 9 8 12 8zM12 8s1.5-4.5 4-3.5S15 8 12 8z"/></svg>',
  rec: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
};
const WHEN = { now: 'Buy now', soon: 'Soon', later: 'Someday' };

let share = null, items = null;
const ui = { sub: 'all', st: 'tobuy' };

function money(n, cur) {
  const v = Number(n) || 0, c = cur || share?.currency || 'USD', d = v % 1 ? 2 : 0;
  try {
    if (SYM[c]) return SYM[c] + new Intl.NumberFormat(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: d }).format(v);
  } catch (e) { return c + ' ' + v }
}

function gone() {
  document.title = 'M Wishlist';
  app.innerHTML = `<div class="gone"><img src="../icons/icon-rounded-256.png" alt="" width="56" height="56" style="border-radius:14px"><h1>This link isn’t <b>active</b></h1><p>The owner may have stopped sharing this list.</p><a class="btn ghost sm" href="../invite/">About M Wishlist</a></div>`;
}

function tile(it) {
  return `<button class="tile ${it.bought ? 'is-bought' : ''}" data-open="${esc(it.id)}" style="--ph:var(--g${shade(it.id)})" aria-label="${esc(it.name)}">
  ${it.imgUrl ? `<img src="${esc(it.imgUrl)}" alt="" loading="lazy">` : `<span class="ph">${esc((it.name.trim()[0] || '·').toUpperCase())}</span>`}
  ${it.need === 'need' && !it.bought ? '<i class="dot" title="Need"></i>' : ''}
  ${it.bought ? `<i class="chk">${it.gifted ? ic.gift : ic.check}</i>` : ''}${it.recurring ? `<i class="rec" title="Recurring">${ic.rec}</i>` : ''}
  <span class="cap"><b>${esc(it.name)}</b><em>${it.gifted ? 'Gifted' : money(it.price, it.currency)}</em></span></button>`;
}

function render() {
  if (!share || !items) return;
  const scope = share.scope || 'list', whole = scope === 'list';
  const subs = whole ? share.subs || [] : [];
  if (ui.sub !== 'all' && !subs.some(s => s.id === ui.sub)) ui.sub = 'all';
  if (scope === 'item') ui.st = 'all';
  const title = scope === 'sub' ? share.subName : scope === 'item' ? (items[0]?.name || share.listName) : share.listName;
  const from = scope === 'sub' ? 'From ' + esc(share.listName) + ' · ' : '';
  const list = items.filter(i => (ui.sub === 'all' || i.subId === ui.sub) && (ui.st === 'all' || (ui.st === 'bought') === !!i.bought))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const left = items.filter(i => !i.bought).length;
  const b = (v, l) => `<button class="${ui.st === v ? 'on' : ''}" data-st="${v}">${l}</button>`;
  document.title = `${title} · M Wishlist`;
  app.innerHTML = `<header class="hpanel" style="margin-top:16px"><div class="h-row"><span class="av" style="background:var(--forest);color:var(--on-forest)">${esc((share.ownerName || share.listName || '?')[0].toUpperCase())}</span>
  <div class="h-txt"><h1 class="greet"><b>${esc(title)}</b></h1><p class="h-sub">${share.ownerName ? 'Shared by ' + esc(share.ownerName) : ''}${scope === 'item' ? '' : (share.ownerName ? ' · ' : '') + from + `${items.length} item${items.length === 1 ? '' : 's'}, ${left} to buy`}</p>
  <span class="viewonly">${ic.eye}View only</span></div></div></header>
  ${subs.length ? `<nav class="stabs" aria-label="Subcategories"><button class="${ui.sub === 'all' ? 'on' : ''}" data-sub="all">All</button>${subs.map(s => `<button class="${ui.sub === s.id ? 'on' : ''}" data-sub="${esc(s.id)}">${esc(s.name)}</button>`).join('')}</nav>` : ''}
  ${scope === 'item' ? '' : `<div class="listbar"><div class="mseg" role="group" aria-label="Status">${b('tobuy', 'To buy')}${b('bought', 'Bought')}${b('all', 'All')}</div></div>`}
  ${list.length ? `<div class="grid">${list.map(tile).join('')}</div>` : `<div class="empty"><b>Nothing here</b>Try another tab.</div>`}
  ${scope === 'item' && list[0] ? `<p class="share-tap">Tap the item to see the details</p>` : ''}
  <p class="share-foot">Made with <a href="../invite/">M Wishlist</a>. Make your own lists, it’s free.</p>`;
}

function detail(id) {
  const it = items.find(i => i.id === id); if (!it) return;
  const sn = (share.subs || []).find(s => s.id === it.subId)?.name || '';
  const where = [it.where === 'online' ? 'Online' : it.where === 'store' ? 'In store' : '', esc(it.store || '')].filter(Boolean).join(' · ');
  sb.innerHTML = `<div class="d-img" style="--ph:var(--g${shade(it.id)})">${it.imgUrl ? `<img src="${esc(it.imgUrl)}" alt="">` : `<span class="ph">${esc((it.name[0] || '').toUpperCase())}</span>`}<button class="icon-btn d-close" data-close aria-label="Close">${ic.x}</button></div>
  <div class="sh-body"><p class="crumb">${esc(share.listName)}${sn ? ' · ' + esc(sn) : ''}</p><h2 class="d-name">${esc(it.name)}</h2>
  <p class="d-price">${it.gifted ? 'Gifted' + (+it.price ? ' · ' + money(it.price, it.currency) : '') : money(it.price, it.currency)}</p>
  <div class="tags">${it.need ? `<span class="tag ${it.need === 'need' ? 'need' : ''}">${it.need === 'need' ? 'Need' : 'Want'}</span>` : ''}${WHEN[it.when] ? `<span class="tag">${WHEN[it.when]}</span>` : ''}${where ? `<span class="tag">${where}</span>` : ''}${it.recurring ? '<span class="tag">Recurring</span>' : ''}${it.gifted ? '<span class="tag">Gifted</span>' : it.bought ? '<span class="tag">Bought</span>' : ''}</div>
  ${(it.tags || []).length ? `<div class="htags">${it.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
  ${it.bought && it.rating ? `<div class="box"><div class="row" style="justify-content:space-between"><b>Rating</b><div class="stars">${[1, 2, 3, 4, 5].map(n => `<span class="${n <= it.rating ? 'on' : ''}" style="display:inline-grid">${ic.star}</span>`).join('')}</div></div></div>` : ''}
  ${it.link ? `<a class="btn primary wide" href="${esc(safeUrl(it.link))}" target="_blank" rel="noopener">${ic.link} Open link</a>` : ''}
  <button class="btn ghost wide" style="margin-top:8px" data-close>Close</button></div>`;
  sheet.hidden = false; sb.scrollTop = 0; document.body.style.overflow = 'hidden';
}
// A link to one item opens straight to that item.
let opened = false;
function autoOpen() { if (!opened && share && items && share.scope === 'item' && items[0]) { opened = true; detail(items[0].id) } }
const hide = () => { sheet.hidden = true; sb.innerHTML = ''; document.body.style.overflow = '' };

document.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-open],[data-sub],[data-st]'); if (!t) return;
  const d = t.dataset;
  if ('close' in d) return hide();
  if (d.open) return detail(d.open);
  if (d.sub) { ui.sub = d.sub; render() }
  if (d.st) { ui.st = d.st; render() }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) hide() });

const id = new URLSearchParams(location.search).get('id') || '';
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), emulator = local && new URLSearchParams(location.search).has('emulator');
if (!/^[a-z0-9]{8,64}$/.test(id) || !(emulator || firebaseConfig)) gone();
else {
  const fbApp = initializeApp(emulator ? { apiKey: 'demo-key', projectId: 'demo-shopping', appId: 'demo-app' } : firebaseConfig);
  const fs = initializeFirestore(fbApp, {});
  if (emulator) connectFirestoreEmulator(fs, '127.0.0.1', 8081);
  onSnapshot(doc(fs, 'shares', id), s => {
    if (!s.exists() || !s.data().active) { share = null; return gone() }
    share = s.data(); render(); autoOpen();
  }, gone);
  onSnapshot(collection(fs, 'shares', id, 'items'), s => {
    items = s.docs.map(d => ({ id: d.id, ...d.data() })); render(); autoOpen();
  }, () => {});
}
