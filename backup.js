// Copia de seguridad: exporta e importa todo lo montado como un archivo JSON.
import { downloader } from './download.js';

const KEYS = ['hl3d', 'hl3d-pc', 'hl3d-setup', 'hl3d-amb', 'hl3d-net'];
const $ = id => document.getElementById(id);

$('theme').insertAdjacentHTML('beforebegin', '<button id="backup">⇅ Copia</button>');
document.body.insertAdjacentHTML('beforeend', `<dialog id="bk">
  <h2>Copia de seguridad</h2>
  <p class="note">Tus diseños se guardan solo en este navegador. Exporta un archivo para no perderlos o llevarlos a otro equipo.</p>
  <div class="row"><button id="bk-out">Exportar</button><label class="file">Importar<input id="bk-in" type="file" accept=".json,application/json" hidden></label><button id="bk-close">Cerrar</button></div>
  <p id="bk-msg" role="status"></p></dialog>`);

const say = text => { $('bk-msg').textContent = text; };
// los textos importados acaban en el HTML de los paneles: fuera los caracteres que podrían romperlo
const clean = (key, value) => typeof value === 'string' ? value.replace(/[<>"`]/g, '') : value;

function snapshot() {
  const data = {};
  for (const key of KEYS) {
    const raw = localStorage.getItem(key);
    if (raw) data[key] = JSON.parse(raw);
  }
  return { app: 'builder-3d', version: 1, data };
}

function apply(data) {
  for (const key of KEYS) {
    if (data[key]) localStorage.setItem(key, JSON.stringify(data[key]));
    else localStorage.removeItem(key);
  }
  dispatchEvent(new Event('restore'));
}

$('backup').onclick = () => { say(''); $('bk').showModal(); };
$('bk-close').onclick = () => $('bk').close();

$('bk-out').onclick = async () => {
  try {
    const downloads = await downloader;
    if (!downloads) return say('Aquí no se puede descargar.');
    const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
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
    previous = snapshot().data;
    apply({ 'hl3d-net': previous['hl3d-net'], ...parsed.data }); // las copias antiguas no traen mapa de red
    say('Copia importada.');
  } catch (err) {
    if (previous) apply(previous);
    say('No se ha podido importar: ' + err.message);
  }
};
