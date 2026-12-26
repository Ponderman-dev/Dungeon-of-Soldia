// Is the SHOP shown? It is not finished (placeholder prices, no real paying), so the store / itch builds (VITE_TESTER=1)
// leave out its button and the looks sold in it, until shop.json `open` is true. Test builds always show it.
import shop from '../data/shop.json';

export const SHOP_OPEN = import.meta.env.VITE_TESTER !== '1' || shop.open === true;
