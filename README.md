# M Wishlist

Lists for makeup, skincare, clothes and more. Check things off, then rate what you loved.

A web app that installs like a regular app on iPhone, iPad, Android and desktop.
Hosted free on **GitHub Pages**, data in **Firebase** (log-in, lists, photos).

## Folders
| Path | What it is |
|---|---|
| `docs/` | The app itself (this is what GitHub Pages publishes) |
| `docs/js/firebase-config.js` | Paste the Firebase config here. Empty = demo mode (saved in the browser only) |
| `firebase/` | Security rules: each person can only see their own data |
| `tests/` | Automatic tests (phone, tablet, desktop sizes + Firebase emulators) |
| `prototype/`, `DESIGN-SPEC.md`, `FIREBASE-SETUP.md` | The original design handoff |

## Publishing (GitHub Pages)
Settings → Pages → Source: **Deploy from a branch** → Branch **main**, folder **/docs** → Save.
The app appears at `https://<github-user>.github.io/<repo>/`.

## Installing on devices
- **iPhone / iPad:** open the link in Safari → Share → **Add to Home Screen**.
- **Android:** open in Chrome → menu ⋮ → **Install app** (or Add to Home screen).
- **Desktop (Windows / Mac):** open in Chrome or Edge → install icon in the address bar → **Install**.

## Connecting Firebase
1. Firebase console → create project → add a **Web app** → copy its config into `docs/js/firebase-config.js`.
2. Authentication → Sign-in method → enable **Email/Password**.
3. Authentication → Settings → Authorized domains → add `<github-user>.github.io`.
4. Create **Cloud Firestore** and paste the rules from `firebase/firestore.rules` (update them there whenever this file changes; shared lists need the `shares` part). Photos are saved inside Firestore (resized on the device), so no Cloud Storage or paid plan is needed.

## For developers
```
npm install
npm run serve          # http://localhost:8080 (demo mode)
npm test               # all device sizes, demo mode
npm run emulators      # in another terminal, then: npx playwright test --project=firebase-emulator
npm run build          # rebuild docs/js/vendor/firebase.js after changing src/firebase-entry.js
```
Decisions made for v1: new accounts start with the four default lists and no items; the Login sessions screen shows only this device (no paid Firebase plan needed).

## Invite kit and installers
- **Invite page:** `https://emmymc.github.io/WishList/invite/` shows the right steps for the visitor's device (iPhone/iPad, Android, Mac, Windows), in English or Spanish.
- **Invite images:** `docs/invite/card.png` (English), `docs/invite/card-es.png` (Spanish), `docs/invite/preview.jpg` (link preview). Remake them with `node scripts/make-invite-images.mjs`.
- **Installers:** `desktop/` (Mac and Windows, Electron) and `android/` (APK). The **Apps** workflow in GitHub Actions builds them for free and publishes them under Releases. They open the published web app, so they update themselves.
