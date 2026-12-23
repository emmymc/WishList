// End-to-end tests in demo mode (no Firebase needed). Run: npm test
import { test, expect } from '@playwright/test';

const PHOTO = new URL('./photo.png', import.meta.url).pathname;

async function signUp(page, name = 'Mereysa', email = 'me@example.com', pw = 'secret1') {
  await page.goto('/?demo=1');
  await page.click('[data-auth=signup]');
  await page.fill('#authF input[name=name]', name);
  await page.fill('#authF input[name=email]', email);
  await page.fill('#authF input[name=password]', pw);
  await page.click('#authF .wbtn');
  await expect(page.locator('.greet')).toContainText(name);
}

async function addItem(page, { name, price = '', list, photo = false, bought = false, recurring = false, tags = [] }) {
  await page.locator('.tabbar .tab.add, .topnav .tadd').locator('visible=true').click();
  const f = page.locator('#itemF');
  await expect(f).toBeVisible();
  if (photo) { await page.setInputFiles('#imgIn', PHOTO); await expect(page.locator('#drop img')).toBeVisible() }
  await f.locator('input[name=name]').fill(name);
  if (price) await f.locator('input[name=price]').fill(String(price));
  if (list) await page.selectOption('#catSel', { label: list });
  if (bought) await f.locator('label.sw:has(#boughtSw)').click();
  if (recurring) await f.locator('label.sw:has(input[name=recurring])').click();
  for (const t of tags) { await page.fill('#tagIn', t); await page.press('#tagIn', 'Enter') }
  await f.locator('.btn.primary').click();
}

const closeSheet = page => page.keyboard.press('Escape');

test('new account starts with the four lists and no items', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await signUp(page);
  await expect(page.locator('.ltiles .lt b')).toHaveText(['All items', 'Makeup', 'Skincare', 'Clothes', 'Gym stuff', 'New list']);
  await expect(page.locator('.grid .tile')).toHaveCount(0);
  await expect(page.locator('text=Sample items')).toHaveCount(0);
  await page.click('.lt[data-cat]:has-text("Clothes")');
  await expect(page.locator('.stabs button')).toHaveText(['All', 'Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories', '+ Subcategory']);
  expect(errors).toEqual([]);
});

test('add, buy, rate, edit and delete an item', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Niacinamide serum', price: 29, list: 'Skincare', photo: true, tags: ['Holy Grail'] });
  const tile = page.locator('.grid .tile', { hasText: 'Niacinamide serum' });
  await expect(tile).toBeVisible();
  await expect(tile.locator('img')).toBeVisible();
  await expect(tile).toContainText('$29');

  await tile.click();
  await expect(page.locator('.htags')).toContainText('#holy-grail');
  await page.click('[data-act=bought]');
  await page.click('[data-star="5"]');
  await expect(page.locator('.stars button.on')).toHaveCount(5);
  await closeSheet(page);

  await page.locator('.tab[data-nav=top], .topnav [data-nav=top]').locator('visible=true').first().click();
  await expect(page.locator('.tgroup h3').first()).toContainText('Loved');
  await expect(page.locator('.grid .tile')).toContainText('★ 5');

  await page.locator('.tab[data-nav=home], .topnav [data-nav=home]').locator('visible=true').first().click();
  await page.click('.mseg [data-f="st:bought"]');
  await page.locator('.grid .tile').first().click();
  await page.click('.actions [data-act=edit]:has-text("Edit")');
  await page.locator('#itemF input[name=name]').fill('Niacinamide 10% serum');
  await page.click('#itemF .btn.primary');
  await expect(page.locator('.d-name')).toHaveText('Niacinamide 10% serum');
  await page.click('[data-act=del]');
  await page.click('[data-act=del]');
  await expect(page.locator('.grid .tile')).toHaveCount(0);

  // survives a reload (saved, not just in memory)
  await addItem(page, { name: 'Grip socks', price: 16, list: 'Gym stuff' });
  await page.reload();
  await expect(page.locator('.grid .tile', { hasText: 'Grip socks' })).toBeVisible();
});

test('recurring purchases fill themselves and can be restocked', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Gentle cleanser', price: 18, list: 'Skincare', recurring: true });
  await addItem(page, { name: 'Mascara', price: 26, list: 'Makeup', recurring: true, bought: true });
  await closeSheet(page);
  await page.locator('.tab[data-nav=cats], .topnav [data-nav=cats]').locator('visible=true').first().click();
  await expect(page.locator('.rcard')).toContainText('2 items');
  await page.click('.rcard');
  await expect(page.locator('.tgroup h3')).toContainText(['To restock', 'In stock']);
  await page.click('[data-restock]');
  await expect(page.locator('.tgroup h3')).toHaveText(['To restock2']);
});

test('lists and subcategories can be created, renamed and deleted', async ({ page }) => {
  await signUp(page);
  await page.click('.lt.new');
  await page.fill('[data-newcat] input', 'Fragrance');
  await page.click('[data-newcat] .btn');
  await page.fill('[data-newsub] input', 'Perfume');
  await page.click('[data-newsub] .btn');
  await page.fill('[data-newsub] input', 'perfume');
  await page.click('[data-newsub] .btn');
  await expect(page.locator('#toast')).toContainText('already exists');
  await page.locator('[data-rename]').fill('Fragrances');
  await page.locator('[data-rename]').blur();
  await closeSheet(page);
  await expect(page.locator('.stabs')).toContainText('Perfume');
  await expect(page.locator('.lt.on b')).toHaveText('Fragrances');
  await addItem(page, { name: 'Eau de parfum', list: 'Fragrances' });
  await page.reload();
  await page.click('[data-act=manage]');
  await page.click('[data-act=opencat]:has-text("Fragrances")');
  await page.click('[data-act=delcat]');
  await expect(page.locator('[data-act=delcat]')).toContainText('deletes 1 items');
  await page.click('[data-act=delcat]');
  await expect(page.locator('.lt b')).not.toContainText(['Fragrances']);
  await expect(page.locator('.lt:has-text("All items") span').last()).toHaveText('0 items');
});

test('typed text is shown as text, never run as code', async ({ page }) => {
  let alerted = false; page.on('dialog', d => { alerted = true; d.dismiss() });
  await signUp(page, '<b>X</b>');
  await expect(page.locator('.greet b')).toHaveText('<b>X</b>');
  await addItem(page, { name: '<img src=x onerror=alert(1)>' });
  await expect(page.locator('.grid .tile b')).toHaveText('<img src=x onerror=alert(1)>');
  expect(alerted).toBe(false);
});

test('log in, wrong password, forgot password, sign out', async ({ page }) => {
  await signUp(page);
  await page.locator('.tab[data-nav=profile], .topnav [data-nav=profile]').locator('visible=true').first().click();
  await page.click('[data-act=account]');
  await page.click('[data-act=signout]');
  await page.click('[data-act=signout]');
  await expect(page.locator('#authF')).toBeVisible();
  await expect(page.locator('.tabbar')).toBeHidden();

  await page.fill('#authF input[name=email]', 'me@example.com');
  await page.fill('#authF input[name=password]', 'wrong-pw');
  await page.click('#authF .wbtn');
  await expect(page.locator('.w-err')).toHaveText("That email and password don't match.");

  await page.click('[data-auth=reset]');
  await page.fill('#authF input[name=email]', 'me@example.com');
  await page.click('#authF .wbtn');
  await expect(page.locator('#toast')).toContainText('reset link');

  await page.fill('#authF input[name=email]', 'me@example.com');
  await page.fill('#authF input[name=password]', 'secret1');
  await page.click('#authF .wbtn');
  await expect(page.locator('.greet')).toContainText('Mereysa');
});

test('account: change password, change email, delete account', async ({ page }) => {
  await signUp(page);
  await page.locator('.tab[data-nav=profile], .topnav [data-nav=profile]').locator('visible=true').first().click();
  await page.click('[data-act=account]');
  await page.click('[data-act=acc-pass]');
  await page.fill('#passF input[name=cur]', 'secret1');
  await page.fill('#passF input[name=n1]', 'newpass1');
  await page.fill('#passF input[name=n2]', 'newpass2');
  await page.click('#passF .btn.primary');
  await expect(page.locator('#passErr')).toHaveText("The new passwords don't match.");
  await page.fill('#passF input[name=cur]', 'nope123');
  await page.fill('#passF input[name=n2]', 'newpass1');
  await page.click('#passF .btn.primary');
  await expect(page.locator('#passErr')).toHaveText("That password isn't right.");
  await page.fill('#passF input[name=cur]', 'secret1');
  await page.click('#passF .btn.primary');
  await expect(page.locator('#toast')).toHaveText('Password updated');

  await page.click('[data-act=acc-email]');
  await page.fill('#emailF input[name=email]', 'new@example.com');
  await page.fill('#emailF input[name=pw]', 'newpass1');
  await page.click('#emailF .btn.primary');
  await expect(page.locator('[data-act=acc-email]')).toContainText('new@example.com');

  await page.click('[data-act=acc-delete]');
  await page.click('[data-act=acc-delete]');
  await expect(page.locator('#authF[data-mode=signup]')).toBeVisible();
  await page.click('[data-auth=login]');
  await page.fill('#authF input[name=email]', 'new@example.com');
  await page.fill('#authF input[name=password]', 'newpass1');
  await page.click('#authF .wbtn');
  await expect(page.locator('.w-err')).toBeVisible();
});

test('profile, currency, budget and theme are saved', async ({ page }) => {
  await signUp(page);
  await page.locator('.tab[data-nav=profile], .topnav [data-nav=profile]').locator('visible=true').first().click();
  await page.fill('#pf input[name=tagline]', 'Curating slowly, buying well.');
  await page.click('#pf .btn.primary');
  await page.click('[data-act=currency]');
  await page.fill('#curQ', 'DOP');
  await page.click('[data-cur=DOP]');
  await page.locator('label.sw:has(#budTog)').click();
  await page.fill('[data-bud=total]', '400');
  await page.locator('[data-bud=total]').blur();
  await page.click('.mseg.theme [data-theme-set=dark]');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.setInputFiles('#avIn', PHOTO);
  await expect(page.locator('.avatar img')).toBeVisible();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await expect(page.locator('.h-sub')).toHaveText('Curating slowly, buying well.');
  await expect(page.locator('.c-amt')).toHaveText('RD$0');
  await expect(page.locator('.c-lbl')).toContainText('of RD$400');
  await expect(page.locator('.hpanel .av img')).toBeVisible();

  // header wheel switch back to light
  await page.click('#tsw button.on');
  await expect(page.locator('#tsw')).toHaveClass(/open/);
  await page.click('#tsw button[data-tq="7"]');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('search by words and #tags, filter sheet', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Linen shirt', list: 'Clothes', tags: ['summer'] });
  await addItem(page, { name: 'Lip balm', list: 'Makeup', tags: ['everyday'] });
  await page.click('[data-act=search]');
  await page.fill('#q', '#sum');
  await expect(page.locator('.grid .tile')).toHaveCount(1);
  await page.fill('#q', 'lip');
  await expect(page.locator('.grid .tile b')).toHaveText(['Lip balm']);
  await page.click('[data-act=search]');
  await page.click('[data-act=filters]');
  await page.click('[data-sort=name]');
  await page.click('.sheet [data-close].btn');
  await expect(page.locator('.listbar .badge')).toHaveText('1');
});

test('screenshot of each main screen', async ({ page }, info) => {
  await signUp(page);
  await addItem(page, { name: 'Skin tint SPF 30', price: 38, list: 'Makeup', photo: true });
  await addItem(page, { name: 'Linen shirt', price: 78, list: 'Clothes' });
  for (const v of ['home', 'cats', 'top', 'profile']) {
    await page.locator(`.tab[data-nav=${v}], .topnav [data-nav=${v}]`).locator('visible=true').first().click();
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${v}.png` });
  }
  await page.click('[data-act=account]');
  await page.click('[data-act=signout]'); await page.click('[data-act=signout]');
  await page.screenshot({ path: `test-results/shots/${info.project.name}-welcome.png` });
});

test('swipe down closes an item, and the hint shows only the first time', async ({ page }, info) => {
  test.skip(!['iphone', 'android'].includes(info.project.name), 'touch devices only');
  await signUp(page);
  await addItem(page, { name: 'Lip balm', list: 'Makeup' });
  await page.locator('.grid .tile').first().click();
  await expect(page.locator('.swhint')).toBeVisible();
  await expect(page.locator('.swhint')).toContainText('Swipe down to close');
  await expect(page.locator('.swhand svg')).toBeVisible();
  const box = await page.locator('#sheetBody').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + box.width / 2, y0 = box.y + 60;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
  for (let k = 1; k <= 10; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + k * 25 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('#sheet')).toBeHidden();
  // a short drag springs back instead of closing
  await page.locator('.grid .tile').first().click();
  await expect(page.locator('.d-name')).toBeVisible();
  await expect(page.locator('.swhint')).toHaveCount(0);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
  for (let k = 1; k <= 3; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + k * 12 }] });
  await page.waitForTimeout(200);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(600);
  await expect(page.locator('#sheet')).toBeVisible();
  await page.reload();
  await page.locator('.grid .tile').first().click();
  await expect(page.locator('.d-name')).toBeVisible();
  await expect(page.locator('.swhint')).toHaveCount(0);
});

test('gifted items: no price or store needed, shown as Gifted, not counted as spending', async ({ page }) => {
  await signUp(page);
  await page.locator('.tabbar .tab.add, .topnav .tadd').locator('visible=true').click();
  await page.fill('#itemF input[name=name]', 'Perfume');
  await page.locator('label.sw:has(#giftSw)').click();
  await expect(page.locator('#boughtWrap')).toBeHidden();
  await expect(page.locator('#whereWrap')).toBeHidden();
  await expect(page.locator('#storeWrap')).toBeHidden();
  await expect(page.locator('#planWrap')).toBeHidden();
  await page.fill('#itemF input[name=giftFrom]', 'Mom');
  await page.click('#itemF .btn.primary');
  await expect(page.locator('.d-price')).toHaveText('Gifted by Mom');
  await expect(page.locator('.tags')).toContainText('Gifted');
  await expect(page.locator('[data-act=bought]')).toHaveCount(0);
  await expect(page.locator('.stars')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.click('.mseg [data-f="st:bought"]');
  await expect(page.locator('.grid .tile em')).toHaveText('Gifted');
  await expect(page.locator('.c-lbl')).toContainText('$0 bought so far');
  // turning it off brings back the normal fields
  await page.locator('.grid .tile').first().click();
  await page.click('.actions [data-act=edit]:has-text("Edit")');
  await expect(page.locator('#giftSw')).toBeChecked();
  await page.locator('label.sw:has(#giftSw)').click();
  await expect(page.locator('#whereWrap')).toBeVisible();
});

test('what’s new appears once for existing users, never again', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Lip balm', list: 'Makeup' });
  await page.evaluate(() => localStorage.removeItem('mw.news.2026-12-22'));
  await page.reload();
  await expect(page.locator('.news')).toBeVisible();
  await expect(page.locator('.news')).toContainText('Two currencies');
  await expect(page.locator('.news')).toContainText('Favorites');
  await page.click('.news [data-close]');
  await page.reload();
  await expect(page.locator('.greet')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('.news')).toHaveCount(0);
});

test('share is easy to find on a phone', async ({ page }) => {
  await signUp(page);
  await page.click('.lt[data-cat]:has-text("Makeup")');
  await expect(page.locator('.sec [data-act=share]')).toBeInViewport();
  await page.click('.sec [data-act=share]');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Makeup');
  await page.keyboard.press('Escape');
  await page.click('.hpanel [data-act=menu]');
  await page.click('.dnav [data-act=share]');
  await expect(page.locator('.sh-head h3')).toHaveText('Share a list');
  await page.click('.mlist [data-act=share]:has-text("Clothes")');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Clothes');
});

test('share button shares the subcategory you are on, or a single item', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Lip oil', list: 'Makeup' });
  await page.click('.lt[data-cat]:has-text("Makeup")');
  await page.click('.stabs [data-sub]:has-text("Lips")');
  await page.click('.sec [data-act=share]');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Lips');
  await expect(page.locator('#sheetBody')).toContainText('only from this subcategory');
  await page.keyboard.press('Escape');
  await page.click('.stabs [data-sub=all]');
  await page.click('.sec [data-act=share]');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Makeup');
  await page.keyboard.press('Escape');
  await page.locator('.grid .tile:has-text("Lip oil")').click();
  await page.click('#sheetBody [data-act=share]');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Lip oil');
  await expect(page.locator('#sheetBody')).toContainText('of just this item');
  await page.keyboard.press('Escape');
  await page.click('.hpanel [data-act=menu]');
  await page.click('.dnav [data-act=share]');
  await page.click('.mlist .msub:has-text("Makeup › Eyes")');
  await expect(page.locator('.sh-head h3')).toHaveText('Share Eyes');
});

test('tag chips filter the current list and only show its tags', async ({ page }) => {
  await signUp(page);
  await addItem(page, { name: 'Red lipstick', list: 'Makeup', tags: ['mom'] });
  await addItem(page, { name: 'Mascara', list: 'Makeup', tags: ['christmas'] });
  await addItem(page, { name: 'Sneakers', list: 'Clothes', tags: ['gym'] });
  await page.click('.lt[data-cat]:has-text("Makeup")');
  const chips = page.locator('.tagf button');
  await expect(chips).toHaveText(['#christmas', '#mom']);
  await expect(page.locator('.grid .tile')).toHaveCount(2);
  await page.click('.tagf [data-tagf=mom]');
  await expect(page.locator('.tagf [data-tagf=mom]')).toHaveClass(/on/);
  await expect(page.locator('.grid .tile')).toHaveCount(1);
  await expect(page.locator('.grid .tile')).toContainText('Red lipstick');
  await page.click('.tagf [data-tagf=mom]');
  await expect(page.locator('.grid .tile')).toHaveCount(2);
  await page.click('.lt[data-cat]:has-text("Clothes")');
  await expect(chips).toHaveText(['#gym']);
  await page.click('.lt[data-cat]:has-text("Gym stuff")');
  await expect(page.locator('.tagf')).toHaveCount(0);
});

test('side menu, greeting goes Home, Favorites', async ({ page }, info) => {
  await signUp(page);
  await page.click('.hpanel [data-act=menu]');
  await expect(page.locator('#sheet')).toHaveClass(/drawer/);
  await expect(page.locator('.dlists button[data-cat]')).toHaveCount(5);
  await page.click('.dnav [data-nav=top]');
  await expect(page.locator('.greet')).toHaveText('Favorites');
  await page.locator('.tab[data-nav=home], .topnav [data-nav=home]').locator('visible=true').first().click();
  await page.click('.lt[data-cat]:has-text("Makeup")');
  await page.click('.hpanel .hhome');
  await expect(page.locator('.lt.on')).toContainText('All items');
  await page.click('.hpanel [data-act=menu]');
  await page.click('.dlists [data-cat]:has-text("Clothes")');
  await expect(page.locator('#sheet')).toBeHidden();
  await expect(page.locator('.lt.on')).toContainText('Clothes');
  if (info.project.name === 'desktop') {
    await expect(page.locator('.topnav')).toBeVisible();
    await expect(page.locator('.tabbar')).toBeHidden();
  } else {
    await expect(page.locator('.tabbar')).toBeVisible();
    await expect(page.locator('.tabbar')).toContainText('Favorites');
  }
});

test('second currency is optional, per item, and totals stay separate', async ({ page }) => {
  await signUp(page);
  await page.locator('.tab[data-nav=profile], .topnav [data-nav=profile]').locator('visible=true').first().click();
  await page.click('[data-act=currency]'); await page.fill('#curQ', 'DOP'); await page.click('[data-cur=DOP]');
  // off by default: no picker
  await page.locator('.tabbar .tab.add, .topnav .tadd').locator('visible=true').click();
  await expect(page.locator('.curseg')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.locator('label.sw:has(#dualTog)').click();
  await expect(page.locator('[data-act=currency2]')).toContainText('USD');
  await addItem(page, { name: 'Shampoo', price: 500, list: 'Makeup' });
  await page.locator('.tabbar .tab.add, .topnav .tadd').locator('visible=true').click();
  await page.click('.curseg label[for=cur-USD]');
  await page.locator('#itemF input[name=name]').fill('Lip oil');
  await page.locator('#itemF input[name=price]').fill('24');
  await page.locator('#itemF .btn.primary').click();
  await page.locator('.tab[data-nav=home], .topnav [data-nav=home]').locator('visible=true').first().click();
  await expect(page.locator('.c-amt')).toContainText('RD$500');
  await expect(page.locator('.c-amt2')).toHaveText('+ US$24');
  await expect(page.locator('.grid .tile:has-text("Lip oil")')).toContainText('US$24');
  // next new item remembers the last currency
  await page.locator('.tabbar .tab.add, .topnav .tadd').locator('visible=true').click();
  await expect(page.locator('#cur-USD')).toBeChecked();
});

test('menu stays reachable after scrolling down', async ({ page }) => {
  test.skip((page.viewportSize()?.width || 0) >= 1024, 'computers have the top bar');
  await signUp(page);
  for (const n of ['A', 'B', 'C', 'D', 'E', 'F']) await addItem(page, { name: 'Item ' + n, list: 'Makeup' });
  await expect(page.locator('.minibar')).toBeHidden();
  await page.evaluate(() => { document.getElementById('app').style.minHeight = '3000px'; scrollTo(0, 900) });
  await expect(page.locator('.minibar')).toBeVisible();
  await page.click('.minibar [data-act=menu]');
  await expect(page.locator('#sheet')).toHaveClass(/drawer/);
  await page.keyboard.press('Escape');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('.minibar')).toBeHidden();
});
