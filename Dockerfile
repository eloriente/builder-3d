# Etapa 1: descarga las librerías para que la app funcione sin internet
FROM node:22-alpine AS vendor
WORKDIR /v
RUN npm install --no-save three@0.161.0 gifenc@1.0.3

# Etapa 2: servidor estático
FROM nginx:alpine
COPY index.html *.css *.js /usr/share/nginx/html/
COPY data /usr/share/nginx/html/data
COPY studio /usr/share/nginx/html/studio
COPY --from=vendor /v/node_modules/three/build/three.module.js /usr/share/nginx/html/vendor/three/build/
COPY --from=vendor /v/node_modules/three/examples/jsm /usr/share/nginx/html/vendor/three/examples/jsm
COPY --from=vendor /v/node_modules/gifenc/dist/gifenc.esm.js /usr/share/nginx/html/vendor/
RUN sed -i \
  -e 's|https://cdn.jsdelivr.net/npm/three@0.161.0/|./vendor/three/|g' \
  -e 's|https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/|./vendor/|g' \
  /usr/share/nginx/html/index.html
