// What a brand-new account starts with: the four default lists and their subcategories, no items.
export const DEFAULT_LISTS = [
  ['makeup', 'Makeup', ['Face', 'Eyes', 'Lips', 'Brushes & tools']],
  ['skincare', 'Skincare', ['Cleansers', 'Serums', 'Moisturizers', 'Sun care']],
  ['clothes', 'Clothes', ['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories']],
  ['gym', 'Gym stuff', ['Activewear', 'Equipment', 'Supplements', 'Accessories']]
].map(([id, name, subs], order) => ({
  id, name, order, budget: 0,
  subs: subs.map((n, k) => ({ id: id + '-' + (k + 1), name: n }))
}));

export const DEFAULT_PROFILE = {
  name: '', tagline: '', avatar: '', currency: 'USD', theme: 'auto', budgetOn: false, budget: 0, dualOn: false, currency2: ''
};

export const newId = () => {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
};

// Errors carry a Firebase-style code so the app can show one friendly message for both modes.
export const authError = code => Object.assign(new Error(code), { code });
