// Inventario y lista de compra de todo lo montado, con exportación a Markdown.
import { T } from './data/rack.js';
import { NODES } from './data/net.js';
import { builtPC } from './built.js';
import { downloader } from './download.js';
import { read, write } from './store.js';

const PC_PARTS = { case: 'Caja', board: 'Placa base', cpu: 'Procesador', cool: 'Refrigeración', ram: 'Memoria', gpu: 'Gráfica', disk: 'Disco principal', disk2: 'Disco secundario', psu: 'Fuente', fans: 'Ventiladores' };
const $ = id => document.getElementById(id);
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cell = text => String(text ?? '').replace(/\|/g, '/').replace(/[\r\n]+/g, ' ') || '—';

// líneas de la lista: equipos del rack (precio a mano) y componentes del PC (precio de su pestaña)
function lines() {
  const buy = read('hl3d-buy') ?? {};
  const rack = (read('hl3d')?.items ?? []).filter(i => T[i.t] && i.name !== 'Mi PC').map(i => ({
    key: 'rack-' + i.id, group: 'Rack', name: i.name ?? T[i.t].n, price: buy['rack-' + i.id]?.price ?? 0, fixed: false }));
  const pc = builtPC();
  const parts = Object.entries(PC_PARTS).filter(([key]) => pc.price(key) > 0).map(([key, label]) => ({
    key: 'pc-' + key, group: 'PC', name: `${label}: ${pc.sel[key].n}`, price: pc.price(key), fixed: true }));
  return [...rack, ...parts].map(line => ({ ...line, have: !!buy[line.key]?.have }));
}

const totals = list => ({
  all: list.reduce((sum, l) => sum + l.price, 0),
  pending: list.filter(l => !l.have).reduce((sum, l) => sum + l.price, 0),
});

export function markdown() {
  const list = lines(), { all, pending } = totals(list), net = read('hl3d-net'), rack = read('hl3d');
  const out = ['# Mi homelab', ''];
  if (rack?.items?.length) {
    out.push(`## Rack ${rack.width ?? 19}″ de ${rack.size}U`, '', '| U | Equipo | Servicios |', '|---|---|---|');
    for (const i of [...rack.items].sort((a, b) => b.u - a.u)) if (T[i.t]) out.push(`| ${i.u + 1} | ${cell(i.name ?? T[i.t].n)} | ${cell((i.svc ?? []).join(', '))} |`);
    out.push('');
  }
  if (net?.nodes?.length) {
    const vlan = id => net.vlans.find(v => v.id === id)?.name, parent = id => net.nodes.find(n => n.id === id)?.name;
    out.push('## Red', '', '| Nombre | Tipo | IP | VLAN | Conectado a | Servicios | Acceso externo |', '|---|---|---|---|---|---|---|');
    for (const n of net.nodes) if (n.t !== 'internet') {
      const access = [n.ts && 'Tailscale', n.tun && 'Cloudflare Tunnel', n.port && 'Puerto abierto'].filter(Boolean).join(', ');
      out.push(`| ${cell(n.name)} | ${cell(NODES[n.t])} | ${cell(n.ip)} | ${cell(vlan(n.vlan))} | ${cell(parent(n.up))} | ${cell(n.svc)} | ${cell(access)} |`);
    }
    out.push('', '### VLANs', '');
    for (const v of net.vlans) {
      const reach = net.vlans.filter(o => net.rules?.[`${v.id}>${o.id}`]).map(o => o.name);
      out.push(`- **${cell(v.name)}** (${v.id}): ${reach.length ? 'accede a ' + reach.map(cell).join(', ') : 'sin acceso a otras VLANs'}`);
    }
    out.push('');
  }
  const srv = window.liveScan ?? read('hl3d-srv');
  if (srv?.guests?.length) {
    out.push('## Proxmox', '', '| ID | Nombre | Tipo | Estado | IP | Contenedores |', '|---|---|---|---|---|---|');
    for (const g of srv.guests) out.push(`| ${g.id} | ${cell(g.name)} | ${g.type === 'vm' ? 'VM' : 'LXC'} | ${cell(g.status)} | ${cell(g.ips.join(', '))} | ${cell(g.docker.map(d => d.name).join(', '))} |`);
    out.push('');
  }
  out.push('## Lista de compra', '', '| | Grupo | Elemento | Precio |', '|---|---|---|---|');
  for (const l of list) out.push(`| ${l.have ? '✅' : '⬜'} | ${l.group} | ${cell(l.name)} | ${l.price} € |`);
  out.push('', `**Total:** ${all} € · **Pendiente:** ${pending} €`, '', '_Precios orientativos._', '');
  return out.join('\n');
}

$('theme').insertAdjacentHTML('beforebegin', '<button id="list" aria-label="Lista de compra">☰<span class="lbl"> Lista</span></button>');
document.body.insertAdjacentHTML('beforeend', `<dialog id="sum">
  <h2>Lista de compra</h2><p class="note">Marca lo que ya tienes y pon precio a los equipos del rack.</p>
  <div id="sum-lines"></div><p id="sum-total"></p>
  <div class="row"><button id="sum-md">Descargar Markdown</button><button id="sum-close">Cerrar</button></div><p id="sum-msg" role="status"></p></dialog>`);

function paintTotal() {
  const { all, pending } = totals(lines());
  $('sum-total').innerHTML = `Total <b>${all} €</b> · Pendiente <b>${pending} €</b>`;
}
function paint() {
  const list = lines();
  $('sum-lines').innerHTML = list.map(l => `<div class="buy"><label class="chk"><input type="checkbox" data-buy="${l.key}" ${l.have ? 'checked' : ''}><span>${esc(l.name)}<small>${l.group}</small></span></label>${l.fixed ? `<b>${l.price} €</b>` : `<input type="number" min="0" data-price="${l.key}" value="${l.price}" aria-label="Precio de ${esc(l.name)}">`}</div>`).join('') || '<p class="note">Aún no hay nada montado.</p>';
  paintTotal();
}

$('list').onclick = () => { paint(); $('sum-msg').textContent = ''; $('sum').showModal(); };
$('sum-close').onclick = () => $('sum').close();
$('sum-lines').onchange = event => {
  const { buy: haveKey, price: priceKey } = event.target.dataset, buy = read('hl3d-buy') ?? {};
  if (haveKey) buy[haveKey] = { ...buy[haveKey], have: event.target.checked };
  if (priceKey) buy[priceKey] = { ...buy[priceKey], price: Math.max(0, +event.target.value || 0) };
  write('hl3d-buy', buy);
  paintTotal();
};
$('sum-md').onclick = async () => {
  try {
    const downloads = await downloader;
    if (!downloads) return ($('sum-msg').textContent = 'Aquí no se puede descargar.');
    await downloads.save({ filename: 'mi-homelab.md', data: new Blob([markdown()], { type: 'text/markdown' }) });
    $('sum-msg').textContent = 'Descargado.';
  } catch (error) {
    $('sum-msg').textContent = 'No se ha podido descargar: ' + (error?.message || 'cancelado');
  }
};
