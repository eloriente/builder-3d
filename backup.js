// Copia de seguridad: exporta e importa todo lo montado como un archivo JSON.
import { downloader } from './download.js';
import { KEYS, read, write, snapshot, apply } from './store.js';
import { T } from './data/rack.js';

const $ = id => document.getElementById(id);

$('theme').insertAdjacentHTML('beforebegin', '<button id="backup" aria-label="Copia de seguridad">⇅<span class="lbl"> Copia</span></button>');
document.body.insertAdjacentHTML('beforeend', `<dialog id="bk">
  <h2>Copia de seguridad</h2>
  <p class="note">Tus diseños se guardan solo en este navegador. Exporta un archivo para no perderlos o llevarlos a otro equipo.</p>
  <div class="row"><button id="bk-out">Exportar</button><label class="file">Importar<input id="bk-in" type="file" accept=".json,application/json" hidden></label><button id="bk-close">Cerrar</button></div>
  <p id="bk-msg" role="status"></p>
  <h2>Diseños guardados</h2><p class="note">Guarda una versión con nombre para compararla o volver a ella. Cargar un diseño se puede deshacer.</p>
  <div class="row"><input id="ds-name" maxlength="30" placeholder="Mi homelab actual" aria-label="Nombre del diseño"><button id="ds-save">Guardar</button></div><div id="ds-list"></div></dialog>`);

const say = text => { $('bk-msg').textContent = text; };
// los textos importados acaban en el HTML de los paneles: fuera los caracteres que podrían romperlo
const clean = (key, value) => typeof value === 'string' ? value.replace(/[<>"`]/g, '') : value;

const pack = () => ({ app: 'builder-3d', version: 1, data: snapshot(), designs: read('hl3d-designs') ?? [] });

// diseños con nombre
const designs = () => read('hl3d-designs') ?? [];
const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function figures(data) {
  const rack = data.hl3d, items = (rack?.items ?? []).filter(i => T[i.t]);
  const watts = items.reduce((sum, i) => { const lo = i.lo ?? T[i.t].lo, hi = i.hi ?? T[i.t].hi; return sum + lo + (hi - lo) * (rack.load ?? 30) / 100; }, 0);
  return `${items.length} equipos · ${watts.toFixed(0)} W · ${(watts * .73 * (rack?.price ?? .15)).toFixed(2)} €/mes`;
}
function paintDesigns() {
  $('ds-list').innerHTML = designs().map((d, k) => `<div class="buy"><span>${escape(d.name)}<small>${figures(d.data)}</small></span><button data-load="${k}">Cargar</button><button data-drop="${k}" aria-label="Borrar ${escape(d.name)}">✕</button></div>`).join('')
    || '<p class="note">Todavía no hay ninguno.</p>';
}
$('ds-save').onclick = () => {
  const name = $('ds-name').value.trim() || 'Diseño ' + (designs().length + 1);
  write('hl3d-designs', [...designs().filter(d => d.name !== name), { name, data: snapshot() }]); // mismo nombre = actualizar
  $('ds-name').value = '';
  paintDesigns();
};
$('ds-list').onclick = event => {
  const { load, drop } = event.target.dataset;
  if (load !== undefined) { apply(designs()[load].data); $('bk').close(); }
  if (drop !== undefined) { write('hl3d-designs', designs().filter((_, k) => k !== +drop)); paintDesigns(); }
};

$('backup').onclick = () => { say(''); paintDesigns(); $('bk').showModal(); };
$('bk-close').onclick = () => $('bk').close();

$('bk-out').onclick = async () => {
  try {
    const downloads = await downloader;
    if (!downloads) return say('Aquí no se puede descargar.');
    const blob = new Blob([JSON.stringify(pack(), null, 2)], { type: 'application/json' });
    await downloads.save({ filename: 'builder-3d.json', data: blob });
    say('Copia exportada.');
  } catch (e) {
    say('No se ha podido exportar: ' + (e?.message || 'cancelado'));
  }
};

$('bk-in').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let previous;
  try {
    const parsed = JSON.parse(await file.text(), clean);
    if (parsed?.app !== 'builder-3d' || !KEYS.some(key => parsed.data?.[key])) throw new Error('no es una copia de Builder 3D');
    previous = snapshot();
    apply({ 'hl3d-net': previous['hl3d-net'], 'hl3d-buy': previous['hl3d-buy'], 'hl3d-srv': previous['hl3d-srv'], ...parsed.data }); // las copias antiguas no lo traen todo
    if (Array.isArray(parsed.designs) && parsed.designs.length) {
      const imported = parsed.designs.filter(d => d?.name && d.data), names = new Set(imported.map(d => d.name));
      write('hl3d-designs', [...designs().filter(d => !names.has(d.name)), ...imported]);
      paintDesigns();
    }
    say('Copia importada.');
  } catch (err) {
    if (previous) apply(previous);
    say('No se ha podido importar: ' + err.message);
  }
};
