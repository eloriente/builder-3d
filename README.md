# Builder 3D

Constructor y simulador en 3D, en el navegador.

- **Rack** de 10″ y 19″: equipos editables, red, temperatura, apagón y coste eléctrico.
- **PC**: componentes, comprobación de compatibilidad y vista explotada.
- **Setup**: mesa con monitores, periféricos y decoración.
- **Ambiente**: habitación isométrica configurable, con mascotas; exporta PNG y GIF.

## Uso

No hay build ni dependencias que instalar. Usa módulos ES, así que necesita un servidor local:

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000. En local, Three.js y gifenc se cargan desde jsDelivr. La imagen de Docker los lleva dentro y funciona sin internet (solo se necesita al construirla).

## Docker

```bash
docker compose up -d --build
```

Abre http://localhost:3500.

## Copia de seguridad

El botón **Copia** exporta e importa todos tus diseños como un archivo JSON.

## Mapa de red

La pestaña **Red** parte de una red de ejemplo editable: nodos, IPs, VLANs, conexiones, Tailscale, Cloudflare Tunnel y puertos abiertos. Los tipos de nodo y el ejemplo están en `data/net.js`.

## Rack

Además de los equipos genéricos hay **productos reales** (`data/products.js`) con buscador. A las torres se les puede dar tamaño (presets o medidas propias, de pie o tumbadas) y el rack calcula las U que ocupan.

## Proxmox

Ejecuta `python3 proxmox-scan.py` como root en tu nodo y trae el `proxmox.json` a la pestaña **Proxmox**: verás en 3D las VMs, los LXC, sus contenedores Docker y el almacenamiento. En un cluster basta con ejecutarlo en un nodo (a los demás entra por SSH), y da igual dónde esté desplegado Builder 3D: el archivo se sube desde el navegador. El script solo lee (`pvesh`, `docker ps`, `ip addr`); las VMs necesitan `qemu-guest-agent`. El archivo contiene nombres e IPs internas: no lo publiques.

### Actualización automática (Docker)

En un nodo Proxmox, como root:

```
curl -fsSLO https://raw.githubusercontent.com/eloriente/builder-3d/main/auto-proxmox.sh
bash auto-proxmox.sh usuario@IP_DE_BUILDER /ruta/a/builder-3d
```

El nodo escanea cada 5 minutos y deja el resultado en `live/proxmox.json` por SSH; la web lo recarga sola. Ese archivo lo puede leer quien acceda a Builder: no expongas el puerto a internet sin autenticación.

## Más herramientas

- **Deshacer y rehacer** (↶ ↷, Ctrl+Z / Ctrl+Y).
- **Lista de compra** (☰) con lo pendiente, y descarga de la documentación del homelab en Markdown.
- **Diseños guardados** (⇅) para comparar versiones.
- **Vistas conectadas:** tu PC puede ir al rack y al setup, y los equipos del rack al mapa de red.
- **Imagen y GIF** en Rack, Ambiente y Red.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html`, `style.css` | Estructura y estilos |
| `data/` | Catálogos: `rack.js`, `pc.js`, `studio.js` (setup y ambiente), `net.js` (red) |
| `rack.js` | Vista Rack |
| `pc.js` | Modelos 3D y compatibilidad del PC |
| `studio.js` | Entrada de PC, Setup y Ambiente: eventos y animación |
| `studio/` | Estado, escena 3D, setup, ambiente, colocación, paneles y exportación |
| `fold.js` | Acordeones de los paneles |
| `store.js`, `history.js`, `backup.js` | Datos guardados, deshacer/rehacer, copias y diseños |
| `summary.js`, `built.js` | Lista de compra y el PC montado |
| `capture.js`, `download.js` | Imagen/GIF y descarga de archivos |

## Añadir cosas

- **Equipo de rack:** una entrada en `T` y su clave en `GROUPS` (`data/rack.js`).
- **Componente de PC:** una entrada al final de su lista (`data/pc.js`).
- **Objeto de Setup o mueble:** nombre en `data/studio.js` y su modelo 3D en `studio/setup.js` o `studio/ambient.js`.
