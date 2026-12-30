// Deshacer y rehacer: guarda una foto de los datos después de cada acción.
import { snapshot, apply } from './store.js';

const MAX = 60;
const past = [], future = [];
let current = null;

// la selección y el modo de vista no cuentan como cambios
const signature = data => JSON.stringify(data, function (key, value) {
  if (key === 'sel' && (this === data['hl3d'] || this === data['hl3d-setup'] || this === data['hl3d-net'])) return undefined;
  if (key === 'mode' && this === data['hl3d']) return undefined;
  return value;
});

document.getElementById('theme').insertAdjacentHTML('beforebegin',
  '<button id="undo" title="Deshacer (Ctrl+Z)" aria-label="Deshacer" disabled>↶</button><button id="redo" title="Rehacer (Ctrl+Y)" aria-label="Rehacer" disabled>↷</button>');
const undoButton = document.getElementById('undo'), redoButton = document.getElementById('redo');
const paint = () => { undoButton.disabled = !past.length; redoButton.disabled = !future.length; };

const baseline = () => { current ??= snapshot(); };
function record() {
  if (!current) return baseline();
  const next = snapshot();
  if (signature(next) !== signature(current)) {
    past.push(current);
    if (past.length > MAX) past.shift();
    future.length = 0;
  }
  current = next;
  paint();
}

function step(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  apply(from.pop());
  current = snapshot();
  paint();
}

addEventListener('pointerdown', baseline, true);
addEventListener('keydown', baseline, true);
for (const type of ['pointerup', 'click', 'change']) {
  addEventListener(type, event => { if (event.target.id !== 'undo' && event.target.id !== 'redo') setTimeout(record); }, true);
}
undoButton.onclick = () => step(past, future);
redoButton.onclick = () => step(future, past);
addEventListener('keydown', event => {
  if (!(event.ctrlKey || event.metaKey) || event.target.matches('input:not([type=checkbox]):not([type=range]):not([type=color]), textarea')) return;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) { event.preventDefault(); step(past, future); }
  else if (key === 'y' || key === 'z') { event.preventDefault(); step(future, past); }
});
