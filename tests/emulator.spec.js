// Tests the real Firebase code path against the local Firebase emulators.
// Start them first:  npm run emulators     then:  npx playwright test --project=firebase-emulator
import { test, expect } from '@playwright/test';

const PHOTO = new URL('./photo.png', import.meta.url).pathname;
const URL_ = '/?emulator=1';
const FS = 'http://127.0.0.1:8081/v1/projects/demo-shopping/databases/(default)/documents';
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const admin = { Authorization: 'Bearer owner' };
const uniq = () => `t${Date.now()}${Math.floor(Math.random() * 1e4)}@example.com`;

async function signUp(page, email, pw = 'secret1', name = 'Mereysa') {
  await page.goto(URL_);
  await page.click('[data-auth=signup]');
  await page.fill('#authF input[name=name]', name);
  await page.fill('#authF input[name=email]', email);
  await page.fill('#authF input[name=password]', pw);
  await page.click('#authF .wbtn');
  await expect(page.locator('.greet')).toContainText(name, { timeout: 15000 });
}
async function logIn(page, email, pw) {
  await page.goto(URL_);
  await page.fill('#authF input[name=email]', email);
  await page.fill('#authF input[name=password]', pw);
  await page.click('#authF .wbtn');
}
async function signInRest(email, pw) {
  const r = await (await fetch(`${AUTH}/accounts:signInWithPassword?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) })).json();
  return r;
}

test('sign up creates the profile and four lists in Firestore', async ({ page }) => {
  const email = uniq();
  await signUp(page, email);
  await expect(page.locator('.ltiles .lt b')).toHaveText(['All items', 'Makeup', 'Skincare', 'Clothes', 'Gym stuff', 'New list']);
  const { localId } = await signInRest(email, 'secret1');
  const prof = await (await fetch(`${FS}/users/${localId}`, { headers: admin })).json();
  expect(prof.fields.name.stringValue).toBe('Mereysa');
  const lists = await (await fetch(`${FS}/users/${localId}/lists`, { headers: admin })).json();
  expect(lists.documents.length).toBe(4);
});

test('items with photos sync live between two devices, and nobody else can read them', async ({ browser }) => {
  const email = uniq();
  const a = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await signUp(a, email);

  await a.click('.tabbar .tab.add');
  await a.setInputFiles('#imgIn', PHOTO);
  await expect(a.locator('#drop img')).toBeVisible();
  await a.fill('#itemF input[name=name]', 'Skin tint SPF 30');
  await a.fill('#itemF input[name=price]', '38');
  await a.selectOption('#catSel', { label: 'Makeup' });
  await a.click('#itemF .btn.primary');
  const tileA = a.locator('.grid .tile', { hasText: 'Skin tint' });
  await expect(tileA).toBeVisible({ timeout: 15000 });
  await expect(tileA.locator('img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);

  // a second device logged in to the same account sees it, and sees changes live
  const b = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
  await logIn(b, email, 'secret1');
  const tileB = b.locator('.grid .tile', { hasText: 'Skin tint' });
  await expect(tileB).toBeVisible({ timeout: 15000 });
  await tileA.click();
  await a.click('[data-act=bought]');
  await expect(b.locator('.c-chips')).toContainText('1 bought', { timeout: 10000 });

  // Firestore holds the documented data model
  const { localId, idToken } = await signInRest(email, 'secret1');
  const items = await (await fetch(`${FS}/users/${localId}/items`, { headers: admin })).json();
  const f = items.documents[0].fields;
  expect(f.listId.stringValue).toBe('makeup');
  expect(f.bought.booleanValue).toBe(true);
  expect(f.imgUrl.stringValue).toMatch(/^data:image\/jpeg;base64,/);

  // another account cannot read this user's items or photo
  const other = uniq();
  const s = await (await fetch(`${AUTH}/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: other, password: 'secret1', returnSecureToken: true }) })).json();
  const denied = await fetch(`${FS}/users/${localId}/items`, { headers: { Authorization: 'Bearer ' + s.idToken } });
  expect(denied.status).toBe(403);
  const own = await fetch(`${FS}/users/${localId}/items`, { headers: { Authorization: 'Bearer ' + idToken } });
  expect(own.status).toBe(200);
  // deleting the item removes it from the database
  await a.click('[data-act=del]'); await a.click('[data-act=del]');
  await expect(a.locator('.grid .tile')).toHaveCount(0);
  await expect.poll(async () => ((await (await fetch(`${FS}/users/${localId}/items`, { headers: admin })).json()).documents || []).length).toBe(0);
});

test('wrong password, change password, sign out, log back in', async ({ page }) => {
  const email = uniq();
  await signUp(page, email);
  await page.click('.tab[data-nav=profile]');
  await page.click('[data-act=account]');
  await page.click('[data-act=acc-pass]');
  await page.fill('#passF input[name=cur]', 'wrong12');
  await page.fill('#passF input[name=n1]', 'newpass1');
  await page.fill('#passF input[name=n2]', 'newpass1');
  await page.click('#passF .btn.primary');
  await expect(page.locator('#passErr')).toHaveText("That password isn't right.");
  await page.fill('#passF input[name=cur]', 'secret1');
  await page.click('#passF .btn.primary');
  await expect(page.locator('#toast')).toHaveText('Password updated');
  await page.click('[data-act=acc-email]');
  await page.fill('#emailF input[name=email]', uniq());
  await page.fill('#emailF input[name=pw]', 'newpass1');
  await page.click('#emailF .btn.primary');
  await expect(page.locator('#toast')).toContainText('Confirmation link sent');
  await page.click('[data-act=signout]'); await page.click('[data-act=signout]');
  await expect(page.locator('#authF')).toBeVisible();

  await page.fill('#authF input[name=email]', email);
  await page.fill('#authF input[name=password]', 'secret1');
  await page.click('#authF .wbtn');
  await expect(page.locator('.w-err')).toHaveText("That email and password don't match.");
  await page.fill('#authF input[name=password]', 'newpass1');
  await page.click('#authF .wbtn');
  await expect(page.locator('.greet')).toContainText('Mereysa', { timeout: 15000 });
});

test('delete account removes the login and all data', async ({ page }) => {
  const email = uniq();
  await signUp(page, email);
  const { localId } = await signInRest(email, 'secret1');
  await page.click('.tab[data-nav=profile]');
  await page.setInputFiles('#avIn', PHOTO);
  await expect(page.locator('#toast')).toHaveText('Photo updated', { timeout: 15000 });
  await page.click('[data-act=account]');
  await page.click('[data-act=acc-delete]'); await page.click('[data-act=acc-delete]');
  await expect(page.locator('#authF[data-mode=signup]')).toBeVisible({ timeout: 15000 });
  expect((await signInRest(email, 'secret1')).error).toBeTruthy();
  expect((await fetch(`${FS}/users/${localId}`, { headers: admin })).status).toBe(404);
  const lists = await (await fetch(`${FS}/users/${localId}/lists`, { headers: admin })).json();
  expect(lists.documents || []).toHaveLength(0);
});

test('share a list by link: view only, live, private notes hidden, can be stopped', async ({ browser }) => {
  const email = uniq();
  const owner = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await signUp(owner, email);
  await owner.click('.tabbar .tab.add');
  await owner.fill('#itemF input[name=name]', 'Lip oil');
  await owner.fill('#itemF input[name=price]', '24');
  await owner.selectOption('#catSel', { label: 'Makeup' });
  await owner.fill('#itemF textarea[name=notes]', 'secret note');
  await owner.click('#itemF .btn.primary');
  await owner.click('.lt[data-cat]:has-text("Makeup")');
  await owner.click('.sec [data-act=share]');
  await owner.click('[data-act=share-start]');
  const link = await owner.locator('#shareLink').inputValue({ timeout: 15000 });
  const token = new URL(link).searchParams.get('id');
  expect(token).toMatch(/^[a-z0-9]{20,}$/);

  // someone with no account opens the link
  const guest = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await guest.goto(`/share/?id=${token}&emulator=1`);
  await expect(guest.locator('.greet')).toHaveText('Makeup');
  await expect(guest.locator('.h-sub')).toContainText('Shared by Mereysa');
  await expect(guest.locator('.grid .tile')).toContainText('Lip oil');
  await guest.locator('.grid .tile').first().click();
  await expect(guest.locator('.d-name')).toHaveText('Lip oil');
  await expect(guest.locator('#sheetBody')).not.toContainText('secret note');
  await expect(guest.locator('[data-act=edit],[data-act=del],[data-act=bought]')).toHaveCount(0);
  await guest.keyboard.press('Escape');

  // the copy has no private notes, and nobody but the owner can write to it
  const SH = `${FS}/shares/${token}/items`;
  const docs = (await (await fetch(SH, { headers: admin })).json()).documents;
  expect(JSON.stringify(docs)).not.toContain('secret note');
  const write = await fetch(`${SH}?documentId=hack`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: { name: { stringValue: 'x' } } }) });
  expect(write.status).toBe(403);
  const other = await (await fetch(`${AUTH}/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: uniq(), password: 'secret1', returnSecureToken: true }) })).json();
  const del = await fetch(`${FS}/shares/${token}`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + other.idToken } });
  expect(del.status).toBe(403);
  const anonList = await fetch(`${FS}/shares`);
  expect(anonList.status).toBe(403);

  // changes show up live for the guest
  await owner.keyboard.press('Escape');
  await owner.click('.tabbar .tab.add');
  await owner.fill('#itemF input[name=name]', 'Blush stick');
  await owner.click('#itemF .btn.primary');
  await expect(guest.locator('.grid .tile')).toHaveCount(2, { timeout: 10000 });

  // stop sharing: the link stops working
  await owner.click('.sec [data-act=share]');
  await owner.click('[data-act=share-stop]'); await owner.click('[data-act=share-stop]');
  await expect(guest.locator('.gone')).toContainText('isn’t active', { timeout: 10000 });
  await guest.reload();
  await expect(guest.locator('.gone')).toBeVisible({ timeout: 10000 });
});

test('share one subcategory or one item: the guest sees only that', async ({ browser }) => {
  const email = uniq();
  const owner = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await signUp(owner, email);
  const add = async (name, sub) => {
    await owner.click('.tabbar .tab.add');
    await owner.fill('#itemF input[name=name]', name);
    await owner.selectOption('#catSel', { label: 'Makeup' });
    if (sub) await owner.selectOption('#subSel', { label: sub });
    await owner.click('#itemF .btn.primary');
    await expect(owner.locator('#toast')).toContainText('Added');
  };
  await add('Lip oil', 'Lips');
  await add('Mascara', 'Eyes');
  await owner.click('.lt[data-cat]:has-text("Makeup")');
  await owner.click('.stabs [data-sub]:has-text("Lips")');
  await owner.click('.sec [data-act=share]');
  await owner.click('[data-act=share-start]');
  const subTok = new URL(await owner.locator('#shareLink').inputValue({ timeout: 15000 })).searchParams.get('id');
  await owner.keyboard.press('Escape');
  await expect(owner.locator('.sec [data-act=share]')).toContainText('Shared');

  const guest = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await guest.goto(`/share/?id=${subTok}&emulator=1`);
  await expect(guest.locator('.greet')).toHaveText('Lips');
  await expect(guest.locator('.h-sub')).toContainText('From Makeup');
  await expect(guest.locator('.grid .tile')).toHaveCount(1);
  await expect(guest.locator('.grid .tile')).toContainText('Lip oil');
  await expect(guest.locator('.stabs')).toHaveCount(0);

  // a new item in Lips shows up for the guest; one in Eyes doesn't
  await add('Lip liner', 'Lips');
  await expect(guest.locator('.grid .tile')).toHaveCount(2, { timeout: 15000 });

  // one item
  await owner.click('.stabs [data-sub=all]');
  await owner.locator('.grid .tile:has-text("Mascara")').click();
  await owner.click('#sheetBody [data-act=share]');
  await owner.click('[data-act=share-start]');
  const itemTok = new URL(await owner.locator('#shareLink').inputValue({ timeout: 15000 })).searchParams.get('id');
  const g2 = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await g2.goto(`/share/?id=${itemTok}&emulator=1`);
  await expect(g2.locator('.d-name')).toHaveText('Mascara');
  await g2.keyboard.press('Escape');
  await expect(g2.locator('.grid .tile')).toHaveCount(1);
  await expect(g2.locator('.greet')).toHaveText('Mascara');

  // deleting the item turns its link off
  await owner.click('[data-close]').catch(() => {});
  await owner.keyboard.press('Escape');
  await owner.locator('.grid .tile:has-text("Mascara")').click();
  await owner.click('[data-act=del]'); await owner.click('[data-act=del]');
  await expect(g2.locator('.gone')).toBeVisible({ timeout: 15000 });
});
