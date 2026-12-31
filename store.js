// Lo que se guarda en el navegador: leerlo entero y volver a aplicarlo.
export const KEYS = ['hl3d', 'hl3d-pc', 'hl3d-setup', 'hl3d-amb', 'hl3d-net', 'hl3d-buy', 'hl3d-srv'];

export const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
export const write = (key, value) => { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* sin almacenamiento */ } };
export const snapshot = () => Object.fromEntries(KEYS.map(key => [key, read(key)]).filter(([, value]) => value));

// escribe los datos y avisa a las vistas para que se recarguen
export function apply(data) {
  for (const key of KEYS) write(key, data[key]);
  dispatchEvent(new Event('restore'));
}
