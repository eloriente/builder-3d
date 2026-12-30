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

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura de la página |
| `style.css` | Estilos y temas claro/oscuro |
| `rack.js` | Constructor de rack |
| `pc.js` | Catálogo y modelos del PC |
| `studio.js` | PC (panel), Setup y Ambiente |
| `fold.js` | Acordeones de los paneles |
| `backup.js` | Exportar e importar la configuración |
| `download.js` | Descarga de archivos |

Precios, consumos, temperaturas y medidas son orientativos. Los datos se guardan en el navegador (`localStorage`).
