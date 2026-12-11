// Makes the shareable invite images in docs/invite/ (card.png, card-es.png, preview.jpg).
// Run: node scripts/make-invite-images.mjs   (needs the dev dependencies: npm install)
import { chromium } from 'playwright-core';
import QRCode from 'qrcode';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const LINK = 'https://emmymc.github.io/WishList/invite/';
const font = w => `url(data:font/woff2;base64,${readFileSync(root + `fonts/manrope-latin-${w}-normal.woff2`).toString('base64')})`;
const icon = 'data:image/png;base64,' + readFileSync(root + 'icons/icon-rounded-1024.png').toString('base64');
const qr = await QRCode.toString(LINK, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1E2919', light: '#0000' } });

const T = {
  en: { kick: 'Come try it', l1: 'Everything you want,', l2: 'beautifully kept.', sub: 'Lists for makeup, skincare, clothes and more.<br>Check things off, then rate what you loved.', scan: 'Scan it with your camera', foot: 'Free · iPhone · iPad · Android · Mac · Windows' },
  es: { kick: 'Te invito a usarla', l1: 'Todo lo que quieres,', l2: 'bien guardado.', sub: 'Listas de maquillaje, skincare, ropa y más.<br>Márcalas al comprar y califica lo que te encantó.', scan: 'Escanéalo con la cámara', foot: 'Gratis · iPhone · iPad · Android · Mac · Windows' }
};

const css = `
@font-face{font-family:M;font-weight:300;src:${font(300)}}@font-face{font-family:M;font-weight:400;src:${font(400)}}
@font-face{font-family:M;font-weight:600;src:${font(600)}}@font-face{font-family:M;font-weight:700;src:${font(700)}}
*{box-sizing:border-box;margin:0}body{font-family:M;color:#E7EFDB;-webkit-font-smoothing:antialiased}
.bg{position:relative;overflow:hidden;background:#10150D}
.bg::before,.bg::after{content:"";position:absolute;border-radius:50%;filter:blur(90px)}
.bg::before{width:900px;height:900px;right:-380px;top:-420px;background:rgba(137,151,112,.55)}
.bg::after{width:760px;height:760px;left:-360px;bottom:-380px;background:rgba(107,29,42,.55)}
.sq{position:absolute;width:var(--s);height:var(--s);background:var(--c);transform:rotate(var(--r));opacity:.9;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
.in{position:relative;z-index:1;height:100%;display:flex;flex-direction:column;align-items:center;text-align:center}
.ico{border-radius:22%;box-shadow:0 24px 50px -20px rgba(0,0,0,.8)}
.kick{color:#D27186;font-weight:700;letter-spacing:.22em;text-transform:uppercase}
h1{font-weight:300;letter-spacing:-.025em;line-height:1.02}h1 b{font-weight:700}
.name{font-weight:300;letter-spacing:-.02em}.name b{font-weight:700}
.sub{color:#9DAA8C;font-weight:400}
.qr{background:#EAF3DE;border-radius:44px;display:grid;place-items:center}.qr svg{width:100%;height:100%}
.scan{color:#9DAA8C}.url{font-weight:600}.foot{color:#9DAA8C}`;

const card = t => `<div class="bg" style="width:1080px;height:1350px">
 <div class="sq" style="--s:150px;--c:#B8C89D;--r:-9deg;left:-40px;top:300px"></div>
 <div class="sq" style="--s:110px;--c:#B76E7C;--r:8deg;right:40px;top:520px"></div>
 <div class="sq" style="--s:90px;--c:#33452A;--r:12deg;left:90px;bottom:160px"></div>
 <div class="in" style="padding:96px 90px 0">
  <img class="ico" src="${icon}" width="150" height="150">
  <div class="name" style="font-size:44px;margin-top:26px">M <b>Wishlist</b></div>
  <div class="kick" style="font-size:22px;margin-top:40px">${t.kick}</div>
  <h1 style="font-size:84px;margin-top:22px">${t.l1}<br><b>${t.l2}</b></h1>
  <p class="sub" style="font-size:30px;line-height:1.45;margin-top:28px">${t.sub}</p>
  <div class="qr" style="width:290px;height:290px;padding:34px;margin-top:52px">${qr}</div>
  <p class="scan" style="font-size:24px;margin-top:24px">${t.scan}</p>
  <p class="url" style="font-size:28px;margin-top:4px">emmymc.github.io/WishList/invite</p>
  <p class="foot" style="font-size:22px;margin-top:30px">${t.foot}</p>
 </div></div>`;

const preview = t => `<div class="bg" style="width:1200px;height:630px">
 <div class="sq" style="--s:120px;--c:#B8C89D;--r:-9deg;right:330px;top:-30px"></div>
 <div class="sq" style="--s:90px;--c:#B76E7C;--r:8deg;right:60px;bottom:70px"></div>
 <div class="in" style="flex-direction:row;align-items:center;text-align:left;padding:0 90px;gap:60px">
  <img class="ico" src="${icon}" width="230" height="230" style="flex:none">
  <div><div class="name" style="font-size:40px">M <b>Wishlist</b></div>
  <h1 style="font-size:72px;margin-top:14px">${t.l1}<br><b>${t.l2}</b></h1>
  <p class="foot" style="font-size:24px;margin-top:26px">${t.foot}</p></div>
 </div></div>`;

const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ deviceScaleFactor: 1 });
async function shot(html, w, h, path, type = 'png') {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<style>${css}</style>${html}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path, type, ...(type === 'jpeg' ? { quality: 88 } : {}) });
}
await shot(card(T.en), 1080, 1350, root + 'invite/card.png');
await shot(card(T.es), 1080, 1350, root + 'invite/card-es.png');
await shot(preview(T.en), 1200, 630, root + 'invite/preview.jpg', 'jpeg');
await b.close();
console.log('done');
