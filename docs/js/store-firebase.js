// Real mode: Firebase Authentication + Cloud Firestore + Cloud Storage.
// Data model follows FIREBASE-SETUP.md:
//   users/{uid}               profile
//   users/{uid}/lists/{id}    lists with their subcategories
//   users/{uid}/items/{id}    items
//   Storage: users/{uid}/items/{itemId}.jpg and users/{uid}/avatar.jpg
import {
  initializeApp, getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut,
  reauthenticateWithCredential, EmailAuthProvider, verifyBeforeUpdateEmail, updatePassword, deleteUser,
  initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, setDoc, deleteDoc, getDoc, getDocs, onSnapshot, writeBatch,
  getStorage, connectStorageEmulator, ref, uploadBytes, getDownloadURL, deleteObject, listAll
} from './vendor/firebase.js';
import { DEFAULT_LISTS, DEFAULT_PROFILE, newId, authError } from './defaults.js';

let auth, fs, st, user = null, signingUp = false;

export const mode = 'firebase';
export { newId };

export function init(config, { emulator = false } = {}) {
  const app = initializeApp(config);
  auth = getAuth(app);
  fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  st = getStorage(app);
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(fs, '127.0.0.1', 8081);
    connectStorageEmulator(st, '127.0.0.1', 9199);
  }
}

const uref = () => doc(fs, 'users', user.uid);
const lists = () => collection(fs, 'users', user.uid, 'lists');
const items = () => collection(fs, 'users', user.uid, 'items');

/* ---------- field mapping: app shape <-> Firestore documents ---------- */
const itemToDoc = it => ({
  name: it.name, price: +it.price || 0, link: it.link || '',
  listId: it.cat || '', subId: it.sub || '',
  imgUrl: it.img || '', imgPath: it.imgPath || '',
  need: it.need || '', when: it.when || '', where: it.where || '', store: it.store || '',
  recurring: !!it.recurring, bought: !!it.bought, boughtAt: it.boughtAt || '', rating: +it.rating || 0,
  tags: it.tags || [], notes: it.notes || '',
  createdAt: it.created || Date.now(), updatedAt: Date.now()
});
const docToItem = (id, d) => ({
  id, name: d.name || '', price: +d.price || 0, link: d.link || '',
  cat: d.listId || '', sub: d.subId || '', img: d.imgUrl || '', imgPath: d.imgPath || '',
  need: d.need || '', when: d.when || '', where: d.where || '', store: d.store || '',
  recurring: !!d.recurring, bought: !!d.bought, boughtAt: d.boughtAt || '', rating: +d.rating || 0,
  tags: d.tags || [], notes: d.notes || '', created: +d.createdAt || 0
});
const listToDoc = c => ({ name: c.name, order: +c.order || 0, budget: +c.budget || 0, subs: (c.subs || []).map(s => ({ id: s.id, name: s.name })) });
const docToList = (id, d) => ({ id, name: d.name || '', order: +d.order || 0, budget: +d.budget || 0, subs: d.subs || [] });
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

async function wipeStorage(path) {
  try {
    const r = await listAll(ref(st, path));
    await Promise.all(r.items.map(i => deleteObject(i).catch(() => {})));
    await Promise.all(r.prefixes.map(p => wipeStorage(p.fullPath)));
  } catch (e) { /* nothing stored */ }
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
  await deleteDocs([...is.docs.map(d => d.ref), ...ls.docs.map(d => d.ref), uref()]);
  await wipeStorage('users/' + u.uid);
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
  itemsInList.forEach(it => it.imgPath && deleteObject(ref(st, it.imgPath)).catch(() => {}));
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
  if (it.imgPath) deleteObject(ref(st, it.imgPath)).catch(() => {});
  fire(deleteDoc(doc(items(), it.id)));
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(authError('storage/timeout')), ms))]);

// kind: 'item' or 'avatar'. Returns {url, path}.
export async function uploadPhoto(kind, id, dataUrl) {
  const path = kind === 'avatar' ? `users/${user.uid}/avatar.jpg` : `users/${user.uid}/items/${id}.jpg`;
  const blob = await (await fetch(dataUrl)).blob();
  const r = ref(st, path);
  await withTimeout(uploadBytes(r, blob, { contentType: 'image/jpeg' }), 30000);
  // ?v= makes the browser show the new photo when one is replaced at the same path
  return { url: (await getDownloadURL(r)) + '&v=' + Date.now(), path };
}

export async function deletePhoto(path) { if (path) await deleteObject(ref(st, path)).catch(() => {}) }
