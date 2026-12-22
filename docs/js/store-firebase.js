// Real mode: Firebase Authentication + Cloud Firestore + Cloud Storage.
// Data model follows FIREBASE-SETUP.md:
//   users/{uid}               profile
//   users/{uid}/lists/{id}    lists with their subcategories
//   users/{uid}/items/{id}    items
//   Photos are small JPEGs (max 800px) saved inside the item / profile document,
//   so the app runs on the free Spark plan without Cloud Storage.
import {
  initializeApp, getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut,
  reauthenticateWithCredential, EmailAuthProvider, verifyBeforeUpdateEmail, updatePassword, deleteUser,
  initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, setDoc, deleteDoc, getDocs, onSnapshot, writeBatch
} from './vendor/firebase.js';
import { DEFAULT_LISTS, DEFAULT_PROFILE, newId, authError } from './defaults.js';

let auth, fs, user = null, signingUp = false;

export const mode = 'firebase';
export { newId };

export function init(config, { emulator = false } = {}) {
  const app = initializeApp(config);
  auth = getAuth(app);
  fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(fs, '127.0.0.1', 8081);
  }
}

const uref = () => doc(fs, 'users', user.uid);
const lists = () => collection(fs, 'users', user.uid, 'lists');
const items = () => collection(fs, 'users', user.uid, 'items');

/* ---------- field mapping: app shape <-> Firestore documents ---------- */
const itemToDoc = it => ({
  name: it.name, price: +it.price || 0, cur: it.cur || '', link: it.link || '',
  listId: it.cat || '', subId: it.sub || '',
  imgUrl: it.img || '', imgPath: it.imgPath || '',
  need: it.need || '', when: it.when || '', where: it.where || '', store: it.store || '',
  recurring: !!it.recurring, bought: !!it.bought, gifted: !!it.gifted, giftFrom: it.giftFrom || '', boughtAt: it.boughtAt || '', rating: +it.rating || 0,
  tags: it.tags || [], notes: it.notes || '', shareId: it.shareId || '',
  createdAt: it.created || Date.now(), updatedAt: Date.now()
});
const docToItem = (id, d) => ({
  id, name: d.name || '', price: +d.price || 0, cur: d.cur || '', link: d.link || '',
  cat: d.listId || '', sub: d.subId || '', img: d.imgUrl || '', imgPath: d.imgPath || '',
  need: d.need || '', when: d.when || '', where: d.where || '', store: d.store || '',
  recurring: !!d.recurring, bought: !!d.bought, gifted: !!d.gifted, giftFrom: d.giftFrom || '', boughtAt: d.boughtAt || '', rating: +d.rating || 0,
  tags: d.tags || [], notes: d.notes || '', shareId: d.shareId || '', created: +d.createdAt || 0
});
const listToDoc = c => ({ name: c.name, order: +c.order || 0, budget: +c.budget || 0, shareId: c.shareId || '', subs: (c.subs || []).map(s => s.shareId ? { id: s.id, name: s.name, shareId: s.shareId } : { id: s.id, name: s.name }) });
const docToList = (id, d) => ({ id, name: d.name || '', order: +d.order || 0, budget: +d.budget || 0, shareId: d.shareId || '', subs: d.subs || [] });
const profToDoc = p => {
  const o = {};
  for (const [k, v] of Object.entries(p)) o[k === 'avatar' ? 'avatarUrl' : k] = v;
  return o;
};
const docToProf = d => ({ ...DEFAULT_PROFILE, ...d, avatar: d.avatarUrl || '' });

/* ---------- auth ---------- */
const pubUser = u => u && { uid: u.uid, email: u.email, displayName: u.displayName || '', metadata: u.metadata };

export function onAuth(cb) {
  onAuthStateChanged(auth, u => { user = u; cb(pubUser(u)) });
}

export async function signIn(email, pw) { await signInWithEmailAndPassword(auth, email.trim(), pw) }

async function ensureUserData(name, email) {
  const b = writeBatch(fs);
  b.set(uref(), { ...DEFAULT_PROFILE, name, email, theme: localStorage.getItem('shoplists.theme') || 'auto', createdAt: Date.now() });
  DEFAULT_LISTS.forEach(c => b.set(doc(lists(), c.id), listToDoc(c)));
  await b.commit();
}

export async function signUp(name, email, pw) {
  signingUp = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
    user = cred.user;
    await updateProfile(cred.user, { displayName: name });
    await ensureUserData(name, cred.user.email);
  } finally { signingUp = false }
}

export async function resetPassword(email) { await sendPasswordResetEmail(auth, email.trim()) }
export async function signOutUser() { await signOut(auth) }

export async function reauth(pw) {
  await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, pw));
}
// Firebase asks for a fresh log-in (about 5 minutes) before deleting an account.
export const needsReauth = () => {
  const t = Date.parse(auth.currentUser?.metadata?.lastSignInTime || 0);
  return !t || Date.now() - t > 4 * 60 * 1000;
};

export async function changeEmail(newEmail, pw) {
  await reauth(pw);
  await verifyBeforeUpdateEmail(auth.currentUser, newEmail.trim());
}

export async function changePassword(cur, next) {
  await reauth(cur);
  await updatePassword(auth.currentUser, next);
}

async function deleteDocs(refs) {
  for (let k = 0; k < refs.length; k += 400) {
    const b = writeBatch(fs);
    refs.slice(k, k + 400).forEach(r => b.delete(r));
    await b.commit();
  }
}

export async function deleteAccount() {
  const u = auth.currentUser;
  const [ls, is] = await Promise.all([getDocs(lists()), getDocs(items())]);
  const toks = [];
  ls.docs.forEach(d => { const x = d.data(); if (x.shareId) toks.push(x.shareId); (x.subs || []).forEach(s => { if (s.shareId) toks.push(s.shareId) }) });
  is.docs.forEach(d => { if (d.data().shareId) toks.push(d.data().shareId) });
  for (const t of toks) await stopShare(t);
  await deleteDocs([...is.docs.map(d => d.ref), ...ls.docs.map(d => d.ref), uref()]);
  await deleteUser(u);
}

/* ---------- live data ---------- */
// Calls cb({profile, cats, items}) once everything has loaded, then on every change
// (including changes made on other devices). Works offline from the local cache.
const warn = e => console.warn('sync:', e.code || e);
export function subscribe(cb) {
  const s = { profile: null, cats: null, items: null };
  let fixing = false;
  const emit = () => { if (s.profile && s.cats && s.items) cb({ profile: s.profile, cats: s.cats, items: s.items }) };
  const offs = [
    onSnapshot(uref(), async snap => {
      if (!snap.exists()) {
        // Account exists but its data doesn't yet (e.g. sign-up was interrupted): create the starting data once.
        if (!snap.metadata.fromCache && !signingUp && !fixing) {
          fixing = true;
          try { await ensureUserData(user.displayName || (user.email || '').split('@')[0], user.email) } finally { fixing = false }
        }
        return;
      }
      s.profile = { ...docToProf(snap.data()), email: user.email };
      emit();
    }, warn),
    onSnapshot(lists(), snap => {
      s.cats = snap.docs.map(d => docToList(d.id, d.data())).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
      emit();
    }, warn),
    onSnapshot(items(), snap => { s.items = snap.docs.map(d => docToItem(d.id, d.data())); emit() }, warn)
  ];
  return () => offs.forEach(f => f());
}

// Writes go to the local cache first (instant, offline-friendly) and sync when online,
// so they are not awaited for the server.
const fire = p => { p.catch(e => console.error(e)); };

export async function saveProfile(patch) { fire(setDoc(uref(), profToDoc(patch), { merge: true })) }
export async function saveList(c) { fire(setDoc(doc(lists(), c.id), listToDoc(c))) }

export async function deleteList(id, itemsInList = []) {
  const b = writeBatch(fs);
  itemsInList.forEach(it => b.delete(doc(items(), it.id)));
  b.delete(doc(lists(), id));
  fire(b.commit());
}

export async function saveItems(arr) {
  const b = writeBatch(fs);
  arr.forEach(it => b.set(doc(items(), it.id), itemToDoc(it)));
  fire(b.commit());
}
export const saveItem = it => saveItems([it]);

export async function deleteItem(it) {
  fire(deleteDoc(doc(items(), it.id)));
}

// Photos are already resized on the device; they are stored as data URLs in the documents.
export async function uploadPhoto(kind, id, dataUrl) { return { url: dataUrl, path: '' } }
export async function deletePhoto() {}

/* ---------- shared lists (view-only link, no account needed) ----------
   shares/{token}              owner, ownerName, scope (list | sub | item), listName, subName, subs, currency, active
   shares/{token}/items/{id}   a copy of each shared item, without private notes
   `view` describes what is shared: { scope, listName, subName, subs }.
   The owner's app keeps the copy up to date whenever the list changes. */
const shareRef = t => doc(fs, 'shares', t);
const shareItems = t => collection(fs, 'shares', t, 'items');
const mirrored = {};
const stable = o => JSON.stringify(o, Object.keys(o).sort());
const publicItem = it => ({
  name: it.name, price: +it.price || 0, currency: it.cur || '', link: it.link || '', subId: it.sub || '', imgUrl: it.img || '',
  need: it.need || '', when: it.when || '', where: it.where || '', store: it.store || '',
  recurring: !!it.recurring, bought: !!it.bought, gifted: !!it.gifted, rating: +it.rating || 0,
  tags: it.tags || [], createdAt: it.created || 0
});
const shareMeta = (view, profile) => ({
  owner: user.uid, ownerName: profile.name || '', scope: view.scope || 'list', listName: view.listName || '', subName: view.subName || '',
  currency: profile.currency || 'USD', subs: (view.subs || []).map(s => ({ id: s.id, name: s.name })), active: true
});

export function newShareToken() {
  const a = new Uint8Array(16); crypto.getRandomValues(a);
  return Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 24);
}

export async function startShare(token, view, profile, listItems) {
  await setDoc(shareRef(token), { ...shareMeta(view, profile), createdAt: Date.now(), updatedAt: Date.now() });
  mirrored[token] = { meta: '', items: {} };
  await syncShare(token, view, profile, listItems);
}

export async function stopShare(token) {
  delete mirrored[token];
  try {
    const snap = await getDocs(shareItems(token));
    await deleteDocs(snap.docs.map(d => d.ref));
  } catch (e) { /* already gone */ }
  await deleteDoc(shareRef(token)).catch(() => {});
}

// Writes only what changed since the last sync. The first sync after opening the app
// also removes copies of items that were deleted or moved out of the list meanwhile.
export async function syncShare(token, view, profile, listItems) {
  let m = mirrored[token];
  if (!m) {
    m = mirrored[token] = { meta: '', items: {} };
    try { (await getDocs(shareItems(token))).docs.forEach(d => { m.items[d.id] = stable(d.data()) }) } catch (e) { return }
  }
  const ops = [];
  const meta = shareMeta(view, profile), mj = JSON.stringify(meta);
  if (mj !== m.meta) ops.push(b => b.set(shareRef(token), { ...meta, updatedAt: Date.now() }, { merge: true }));
  const seen = new Set();
  for (const it of listItems) {
    const d = publicItem(it), j = stable(d); seen.add(it.id);
    if (m.items[it.id] !== j) ops.push(b => b.set(doc(shareItems(token), it.id), d));
  }
  for (const id of Object.keys(m.items)) if (!seen.has(id)) ops.push(b => b.delete(doc(shareItems(token), id)));
  if (!ops.length) return;
  m.meta = mj;
  m.items = {};
  listItems.forEach(it => { m.items[it.id] = stable(publicItem(it)) });
  for (let k = 0; k < ops.length; k += 400) {
    const b = writeBatch(fs);
    ops.slice(k, k + 400).forEach(f => f(b));
    fire(b.commit());
  }
}
