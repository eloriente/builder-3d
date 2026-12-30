FROM nginx:alpine
COPY index.html *.css *.js /usr/share/nginx/html/
