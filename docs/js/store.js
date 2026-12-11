// Picks where data lives: Firebase (when firebase-config.js is filled in) or demo mode (this browser only).
import { firebaseConfig } from './firebase-config.js';

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const emulator = local && new URLSearchParams(location.search).has('emulator');
const demo = local && new URLSearchParams(location.search).has('demo'); // tests: never touch the real project
let store;
if (emulator || (!demo && firebaseConfig && firebaseConfig.apiKey)) {
  store = await import('./store-firebase.js');
  store.init(emulator ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-shopping', storageBucket: 'demo-shopping.appspot.com', appId: 'demo-app' } : firebaseConfig, { emulator });
} else {
  store = await import('./store-local.js');
}
export default store;
