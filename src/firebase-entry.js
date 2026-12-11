// Everything the app uses from Firebase, bundled into one file (docs/js/vendor/firebase.js)
// so the site has no build step and works offline. Rebuild with: npm run build
export { initializeApp } from 'firebase/app';
export {
  getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut,
  reauthenticateWithCredential, EmailAuthProvider, verifyBeforeUpdateEmail,
  updatePassword, deleteUser, setPersistence, browserLocalPersistence, indexedDBLocalPersistence
} from 'firebase/auth';
export {
  initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, setDoc, updateDoc, deleteDoc, getDoc, getDocs, onSnapshot, writeBatch, serverTimestamp, deleteField
} from 'firebase/firestore';
export {
  getStorage, connectStorageEmulator, ref, uploadBytes, getDownloadURL, deleteObject, listAll
} from 'firebase/storage';
