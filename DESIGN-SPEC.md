# Shopping lists app — design spec & decisions

Reference prototype: `prototype/index.html` (also live at https://claude.ai/artifact/Wyd9GHjPVYefzG7KQDXxHs — owner's link).
Target stack: static web app on GitHub Pages + Firebase (Auth: email/password; Firestore; Storage).

## Design
- Modern, CLEAN, minimalist, cute — let the eyes breathe. Fewer borders, fewer labels, no counts or headings that don't earn their space. Keep areas compact; don't let the header get tall. Don't label fields "(optional)" — optional fields just start empty.
- Font: Manrope only (no serif, no script). Mix weights in titles (light + bold, e.g. "Hello, **Mereysa**"), big numbers weight 300.
- Palette: Earthy Green Tones — #EAF3DE, #D1E0BC, #B8C89D, #9AAB7F, #899770, #6F8058; ink #1E2919; forest #33452A; accent deep maroon #6B1D2A (active underline, add actions, stars, warnings); dusty rose #B76E7C used once on the welcome art. Dark-mode values for every color are in the prototype's `:root`.
- Corners: the UI area is soft and rounded (header panel 32px, card 30px, list tiles 22px, panels 20px, pills and inputs). Item photos and photo tiles stay square with straight corners (the welcome squares too).
- Photo grid: square tiles with 2px gaps, edge to edge on mobile. Name and price sit on a gradient caption over the photo.
- Tile markers: maroon dot = Need, green check = Bought (photo desaturates), loop icon = Recurring.
- Confirmation messages appear at the top of the screen.
- Motion: one easing everywhere — cubic-bezier(.65,0,.35,1) (slow start, slow end, no bounce), ~0.5–0.7s. All animation is turned off when the device asks for reduced motion.
- Currency: searchable picker with every currency (Common first: DOP, USD, EUR, MXN, COP, PEN, CLP, ARS, BRL, GBP, CAD). Custom symbols, e.g. DOP → RD$. Changing currency never converts prices.
- Appearance: Auto / Light / Dark (default Auto = follows the device). Icons: screen (Auto), sun (Light), moon (Dark). Controls: the header theme switch, Profile → Appearance, and the Menu — all kept in sync. Choice is saved per user.

## Header theme switch (Home) — "wheel" behavior
- Closed: one round button (same size as search/menu) showing the current theme icon.
- Tap → a pill always opens to the LEFT (over the greeting), never touching search/menu. The round button's spot never moves.
- A soft sage circle sits FIXED at the right end of the pill (where the round button is) and fades in on open; the current icon is already inside it.
- Tap another icon → the ROW OF ICONS slides (like a wheel, wrapping around so there's never a gap) until that icon lands in the circle. The circle never moves. Theme colors fade at the same time.
- Closing (after a pick, tap outside, or Esc): the side icons slide right and tuck BEHIND the selected icon while the pill's edge follows them in — one motion, same duration/easing (~0.5s); the outline fades only at the very end. Taps are ignored mid-animation.
- Build note: the track holds 15 icons (5 × Auto/Light/Dark); after each slide it silently re-centers to the middle copy.

## Welcome / log-in screen (shown when signed out)
Email + password only. No Apple/Google buttons.
- Background: slowly drifting blurred blobs (sage greens + a faint blush/maroon); darker forest/wine versions in dark mode.
- Top: 5 floating, slightly rotated straight-corner squares (Top rated · Bought · Restock · Wishlist · Lists) with small line icons; gentle bobbing.
- App icon (rounded, 56px) above the copy.
- Copy (left aligned): "Everything you want, **beautifully kept.**" + "Lists for makeup, skincare, clothes and more. Check things off, then rate what you loved."
- The form sits on the page (no pop-up), frosted pill inputs:
  - **Log in** (default): Email · Password (eye button to show/hide) · "Forgot password?" · forest "Log in" button · "New here? **Create an account**".
  - **Create account**: Your name · Email · Create a password ("At least 6 characters") · "Create account" · "Already have an account? **Log in**".
  - **Forgot password**: short explanation · Email · "Send reset link" · "Back to log in".
- Remove the prototype's "Preview" note in the real app.

## Account & security (Profile → "Account & security" card → bottom sheet)
- **Email** → Change email: current (read-only) · New email · Your password · "Send confirmation link".
- **Change password** → Current · New (min 6) · Confirm · "Update password"; inline maroon errors (don't match / same as current); "Forgot your current password? Email me a reset link".
- **Login sessions** (see open decision) → devices with icon, "Chrome on Mac", location · last active; "This device · Active now"; "Log out" per device; "Log out of all other devices" (tap twice). In the prototype only the current device is real.
- **Sign out** (tap twice) → log-in screen.
- **Danger zone: Delete account** (tap twice) → erases everything, returns to Create account.
- Sub-screens have a "‹ Account & security" back link.

## Navigation principles
- No separate category page and no hidden back button. Browsing happens on Home: picking a list filters the same page in place.
- Where a separate page or sub-sheet is needed (Recurring purchases, account screens), the back link is labeled in words ("‹ Lists", "‹ Account & security").
- Add actions are labeled in words ("New list", "+ Subcategory"). The only bare "+" buttons add an item (tab bar, Recurring page header).
- Search is a button in the header; the field appears only when tapped.
- Two-step confirmation (tap again) for anything destructive: delete item, delete list, sign out, delete account, log out all devices.

## Home layout (top to bottom)
1. Header panel — ONE compact row: avatar (→ Profile), "Hello, **name**" with the tagline under it, then theme switch · search · menu on the right (40px buttons on phones so the name fits). Search open: field ("Search items or #tags") + a row of the user's #tags.
2. Deep green card: "**Wishlist** to buy" (or "**{List}** to buy") + amount + caption; progress ring (% bought); glowing bar (budget if on, else value bought vs total); quick-filter chips: N to buy / • N needed now / N bought.
3. "Your lists" (right: "Edit lists"): scrolling rounded tiles — All items, each list, dashed "New list". Recurring is NOT here.
4. Subcategory text tabs (when a list is selected) with maroon underline + "+ Subcategory".
5. To buy / Bought / All toggle + filter icon (badge = active filters).
6. Photo grid.
- Filter & sort sheet: Status, Need or want, When, Where, Sort.
- Menu sheet: Lists · Appearance · More (Recurring purchases, Top rated, Manage categories, Profile & settings).

## Lists tab
- Top: featured card "Recurring purchases · N items · **N to restock**" → Recurring page.
- Below: lists as big photo tiles (→ Home with that list selected) + "New list" + "Edit lists & subcategories".

## Recurring purchases — AUTOMATIC list
- Collects every item with "Recurring purchase" on, from all lists; items stay in their own lists too. Fills itself.
- Page: "‹ Lists", loop badge, "**Recurring** purchases", counts, maroon "+" (form opens with Recurring on).
- **To restock** (not bought) · **In stock** (bought, oldest first, "3 days ago", white **Restock** pill).

## Top rated tab
- Header "**Top** rated" + "N rated · X.X average"; list tiles with "N rated"; groups ★★★★★ Loved · ★★★★ Really good · ★★★ It was okay (1–3); "Waiting for your rating". Full-color photos, captions "★ 5".

## Item detail
- Photo, list · subcategory, name, price, labels that are set (Need/Want, When, Where · Store, Recurring, Bought), notes, #tag pills.
- Mark as bought / not bought; when bought: 1–5 stars + bought date; recurring + bought → "Add back to list".
- Open link (or "Add link"), Edit, Delete (tap twice).

## Item form — follows how you think about an item
1. Photo · Item name + Price.
2. List · Subcategory ("+ New subcategory…" reveals a name field; created on save).
3. Status panel: Already bought · Recurring purchase.
4. Plan: Need or want · When — hidden while Already bought is on (values kept).
5. Where to buy: In store / Online · Store + Link (accepts "sephora.com"; https:// is added) · past stores as suggestions.
6. Tags · Notes.
- Only the name is required; Need/want, When, Where start unselected and clear on a second tap. New items saved as bought open with stars ready.

## Tags
- Not on the grid. Enter/comma adds; spaces join words ("Gift Idea" → #gift-idea); stored lowercase without "#"; Backspace removes the last; suggestions from existing tags. Detail pills search the tag across all lists. "#tag" search matches tags by prefix; plain words match name, subcategory, notes, store, tags.

## Lists & subcategories
- New list → edit panel opens to add subcategories. Edit panel: rename, subcategories, list budget, delete (tap twice; deletes its items). Duplicate subcategory names blocked.

## Budgeting — OPTIONAL, off by default
- Profile → Budgeting: overall + per-list monthly budgets. Card bar becomes budget bar; buying shows what's left (maroon if over). Spent = bought this calendar month.

## Profile
- Photo (tap to change), name, tagline, currency, appearance, budgeting, Account & security card, stats (items, bought, average rating).

## Views
Log-in → Home · Lists (→ Recurring) · Add (+) · Top rated · Profile.
