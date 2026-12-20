// Demo mode: used until Firebase is connected (firebase-config.js is empty).
// Same functions as store-firebase.js, but everything lives in this browser only.
import { DEFAULT_LISTS, DEFAULT_PROFILE, newId, authError } from './defaults.js';

const KEY = 'shoplists.demo.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } };
let db = load();
db.accounts ||= {}; db.data ||= {};
const persist = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)) }
  catch (e) { throw authError('storage/quota-exceeded') }
};
const clone = o => JSON.parse(JSON.stringify(o));

let authCb = () => {}, user = null, listeners = new Set();
const userFor = uid => {
  const email = Object.keys(db.accounts).find(e => db.accounts[e].uid === uid);
  return email ? { uid, email, displayName: db.data[uid]?.profile?.name || '', metadata: { lastSignInTime: new Date(db.accounts[email].at || Date.now()).toUTCString() } } : null;
};
const setUser = uid => { db.current = uid || null; persist(); user = uid ? userFor(uid) : null; authCb(user) };
const notify = () => setTimeout(() => { if (!user || !db.data[user.uid]) return; const d = clone(db.data[user.uid]); listeners.forEach(cb => cb(d)) }, 0);
const mine = () => db.data[user.uid];
const findAccount = email => db.accounts[(email || '').trim().toLowerCase()];
const checkPw = (email, pw) => { const a = findAccount(email); if (!a || a.pw !== pw) throw authError('auth/invalid-credential'); return a };
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

export const mode = 'demo';
export { newId };

export function onAuth(cb) {
  authCb = cb;
  user = db.current ? userFor(db.current) : null;
  setTimeout(() => cb(user), 0);
}

export async function signIn(email, pw) {
  if (!validEmail(email)) throw authError('auth/invalid-email');
  const a = checkPw(email, pw); a.at = Date.now(); setUser(a.uid);
}

export async function signUp(name, email, pw) {
  email = (email || '').trim().toLowerCase();
  if (!validEmail(email)) throw authError('auth/invalid-email');
  if (db.accounts[email]) throw authError('auth/email-already-in-use');
  if ((pw || '').length < 6) throw authError('auth/weak-password');
  const uid = newId();
  db.accounts[email] = { uid, pw, at: Date.now() };
  db.data[uid] = { profile: { ...DEFAULT_PROFILE, name, theme: localStorage.getItem('shoplists.theme') || 'auto' }, cats: clone(DEFAULT_LISTS), items: [] };
  setUser(uid);
}

export async function resetPassword(email) {
  if (!validEmail(email)) throw authError('auth/invalid-email');
}

export async function signOutUser() { setUser(null) }

export async function changeEmail(newEmail, pw) {
  checkPw(user.email, pw);
  if (!validEmail(newEmail)) throw authError('auth/invalid-email');
  if (findAccount(newEmail)) throw authError('auth/email-already-in-use');
  // Firebase only switches after the link in the email is opened; the demo switches right away.
  const a = db.accounts[user.email]; delete db.accounts[user.email]; db.accounts[newEmail.trim().toLowerCase()] = a;
  persist(); user = userFor(user.uid);
}

export async function changePassword(cur, next) {
  const a = checkPw(user.email, cur);
  if ((next || '').length < 6) throw authError('auth/weak-password');
  a.pw = next; persist();
}

export async function reauth(pw) { checkPw(user.email, pw) }
export const needsReauth = () => false;

export async function deleteAccount() {
  const uid = user.uid;
  delete db.accounts[user.email]; delete db.data[uid];
  setUser(null);
}

export function subscribe(cb) {
  listeners.add(cb);
  setTimeout(notify, 0);
  return () => listeners.delete(cb);
}

export async function saveProfile(patch) { Object.assign(mine().profile, patch); persist(); notify() }

export async function saveList(list) {
  const c = mine().cats, i = c.findIndex(x => x.id === list.id);
  if (i < 0) c.push(clone(list)); else c[i] = clone(list);
  c.sort((a, b) => a.order - b.order); persist(); notify();
}

export async function deleteList(id) {
  const d = mine();
  d.cats = d.cats.filter(c => c.id !== id);
  d.items = d.items.filter(i => i.cat !== id);
  persist(); notify();
}

export async function saveItems(items) {
  const all = mine().items;
  items.forEach(it => { const i = all.findIndex(x => x.id === it.id); if (i < 0) all.push(clone(it)); else all[i] = clone(it) });
  persist(); notify();
}
export const saveItem = it => saveItems([it]);

export async function deleteItem(it) { mine().items = mine().items.filter(i => i.id !== it.id); persist(); notify() }

// Photos stay as small JPEG data URLs inside the browser's storage.
export async function uploadPhoto(kind, id, dataUrl) { return { url: dataUrl, path: '' } }
export async function deletePhoto() {}

// Sharing needs the online (Firebase) version of the app.
export const newShareToken = () => newId();
export async function startShare() { throw authError('share/unavailable') }
export async function stopShare() {}
export async function syncShare() {}
