# Firebase setup — how the prototype maps to the real app

## 1. Authentication (Email/Password provider)

| Prototype screen | Firebase call |
|---|---|
| Log in | `signInWithEmailAndPassword(auth, email, password)` |
| Create account (name, email, password ≥ 6) | `createUserWithEmailAndPassword` → `updateProfile(user, {displayName: name})` → create the user's profile doc + default lists |
| Forgot password / "Email me a reset link" | `sendPasswordResetEmail(auth, email)` |
| Sign out | `signOut(auth)` |
| Change email (new email + current password) | `reauthenticateWithCredential(user, EmailAuthProvider.credential(email, password))` → `verifyBeforeUpdateEmail(user, newEmail)` (the change happens when the user opens the link) |
| Change password (current, new, confirm) | reauthenticate → `updatePassword(user, newPassword)` |
| Delete account | reauthenticate if needed → delete the user's Firestore data and Storage files → `deleteUser(user)` |

- Show the app only after `onAuthStateChanged` reports a user; otherwise show the log-in screen.
- Map Firebase error codes to short, friendly messages shown inline in maroon (wrong password, email already in use, weak password, too many attempts, network).
- Add the GitHub Pages domain under Authentication → Settings → Authorized domains.

## 2. Firestore data model

```
users/{uid}                      ← profile document
  name, tagline, email, avatarUrl,
  currency: "DOP",               // ISO code; never converts prices
  theme: "auto" | "light" | "dark",
  budgetOn: false, budget: 0,    // monthly, optional
  createdAt

users/{uid}/lists/{listId}
  name, order,                   // order = position in "Your lists"
  budget: 0,                     // optional per-list monthly budget
  subs: [ { id, name } ]         // subcategories, in order

users/{uid}/items/{itemId}
  name (required), price (number), link,
  listId, subId,
  imgUrl, imgPath,               // Storage download URL + path
  need: "need" | "want" | "",
  when: "now" | "soon" | "later" | "",
  where: "store" | "online" | "",
  store,
  recurring: bool,
  bought: bool, boughtAt: "YYYY-MM-DD",   // local date of purchase
  rating: 0–5,                   // only after bought
  tags: [ "gift-idea", ... ],    // lowercase, no "#"
  notes,
  createdAt, updatedAt
```

- **Recurring purchases** is not stored anywhere — it's a query: `where("recurring", "==", true)`.
- **Top rated** is a query: `bought == true`, sorted by rating.
- Deleting a list deletes its items (the UI warns "deletes N items too"). Removing a subcategory sets `subId` to "" on its items.
- Budget "spent this month" = sum of `price` for items with `bought == true` and `boughtAt` in the current month (local time).
- Use Firestore offline persistence so the app works without signal and syncs later.

## 3. Photos (Cloud Storage)
- Path: `users/{uid}/items/{itemId}.jpg` and `users/{uid}/avatar.jpg`.
- Resize on the device before upload (the prototype already does: longest side 800px for items, 400px for avatar, JPEG quality 0.8).
- Save the download URL on the item. Delete the file when the photo or item is removed.

## 4. Security rules
See `firebase/firestore.rules` and `firebase/storage.rules`: a signed-in user can only read and write under their own `users/{uid}`. Storage uploads are limited to images under 5 MB.

## 5. Login sessions (only if the owner keeps this screen)
Firebase doesn't list devices or sign out other devices on its own:
- **Device list:** on each log-in, write `users/{uid}/sessions/{sessionId}` with browser, OS, approximate location (optional), lastActive; update lastActive while the app is open; delete it on sign out.
- **Log out of one / all other devices:** needs a Cloud Function using the Admin SDK (`revokeRefreshTokens(uid)`) and each device checking its session doc. Cloud Functions require the **Blaze (pay-as-you-go)** plan.

## 6. Plan / cost
Everything above except section 5 works on the free **Spark** plan for personal use.
