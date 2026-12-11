export const WINTER_COLLECTIONS = [
  { id: 'all', label: 'Все праздничные новинки' },
  { id: 'winter-solstice', label: 'Winter Solstice' },
  { id: 'midnight-frost', label: 'Midnight Frost' },
  { id: 'gilded-eve', label: 'Gilded Eve' },
  { id: 'crystal-bell', label: 'Crystal Bell' }
];

export const DANCING_COLLECTIONS = [
  { id: 'all', label: 'Все изделия с подвижным камнем' },
  { id: 'kinetic-light', label: 'Kinetic Light' },
  { id: 'floating-halo', label: 'Floating Halo' },
  { id: 'stellar-drop', label: 'Stellar Drop' }
];

export const FALLBACK_NEW_COLLECTION = [];

export const DANCING_STONES_PRODUCTS = [];

export const ALL_NEW_COLLECTION_PRODUCTS = [
  ...FALLBACK_NEW_COLLECTION,
  ...DANCING_STONES_PRODUCTS
];