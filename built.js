// El PC montado en la pestaña PC, para usarlo en las demás vistas.
import { C, DEFAULT } from './data/pc.js';
import { read } from './store.js';

export function builtPC() {
  const saved = read('hl3d-pc') ?? {};
  const index = { ...DEFAULT, ...saved.sel };
  const sel = Object.fromEntries(Object.keys(C).map(key => [key, C[key][1][index[key]] ?? C[key][1][0]]));
  const price = key => saved.price?.[key + index[key]] ?? sel[key].p;
  return { sel, price, led: saved.view?.led ?? '#8b5cf6' };
}
