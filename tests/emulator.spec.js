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
  await expect(tileA.locator('img')).toHaveAttribute('src', /127\.0\.0\.1:9199.*items%2F.*\.jpg/);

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
  expect(f.imgPath.stringValue).toMatch(new RegExp(`users/${localId}/items/.+\\.jpg`));

  // another account cannot read this user's items or photo
  const other = uniq();
  const s = await (await fetch(`${AUTH}/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: other, password: 'secret1', returnSecureToken: true }) })).json();
  const denied = await fetch(`${FS}/users/${localId}/items`, { headers: { Authorization: 'Bearer ' + s.idToken } });
  expect(denied.status).toBe(403);
  const own = await fetch(`${FS}/users/${localId}/items`, { headers: { Authorization: 'Bearer ' + idToken } });
  expect(own.status).toBe(200);
  const photo = await fetch(`http://127.0.0.1:9199/v0/b/demo-shopping.appspot.com/o/${encodeURIComponent(f.imgPath.stringValue)}?alt=media`, { headers: { Authorization: 'Firebase ' + s.idToken } });
  expect(photo.status).toBe(403);

  // deleting the item removes the photo file too
  await a.click('[data-act=del]'); await a.click('[data-act=del]');
  await expect(a.locator('.grid .tile')).toHaveCount(0);
  await expect.poll(async () => (await fetch(`http://127.0.0.1:9199/v0/b/demo-shopping.appspot.com/o/${encodeURIComponent(f.imgPath.stringValue)}`, { headers: { Authorization: 'Bearer owner' } })).status).toBe(404);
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

test('delete account removes the login, data and photos', async ({ page }) => {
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
  expect((await fetch(`http://127.0.0.1:9199/v0/b/demo-shopping.appspot.com/o/${encodeURIComponent(`users/${localId}/avatar.jpg`)}`, { headers: admin })).status).toBe(404);
});
