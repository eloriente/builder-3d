// El PC montado en la pestaña PC, para usarlo en las demás vistas.
import { C, DEFAULT } from './data/pc.js';
import { read } from './store.js';
import { TOWERS } from './data/products.js';

// qué torre corresponde a cada caja del catálogo, en el mismo orden
const CASE_SIZE = [0, 1, 2, 2, 3, 0];

export function builtPC() {
  const saved = read('hl3d-pc') ?? {};
  const index = { ...DEFAULT, ...saved.sel };
  const sel = Object.fromEntries(Object.keys(C).map(key => [key, C[key][1][index[key]] ?? C[key][1][0]]));
  const price = key => saved.price?.[key + index[key]] ?? sel[key].p;
  return { sel, price, dim: TOWERS[CASE_SIZE[index.case] ?? 1][1], led: saved.view?.led ?? '#8b5cf6' };
}
