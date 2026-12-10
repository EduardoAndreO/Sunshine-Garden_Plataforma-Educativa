# Imagen básica del sitio (ADR-004). Producción sigue en Vercel; esta imagen sirve para correr el mismo build
# en cualquier máquina con Docker y para que el CI pruebe que el sitio arranca y responde.
# Etapa 1: compila con Node 22 (la misma versión de Vercel y del CI).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
# Variables públicas del navegador (VITE_*): se hornean en el bundle al compilar. Sin ellas el login
# muestra "no configurado" y el portal queda cerrado (falla segura).
ARG VITE_SUPABASE_URL=""
ARG VITE_SUPABASE_ANON_KEY=""
ARG SITIO_URL="http://localhost:8080"
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY \
    SITIO_URL=$SITIO_URL
RUN npm run build

# Etapa 2: solo los archivos estáticos sobre nginx, sin Node ni node_modules (imagen chica, menos superficie).
# Variante sin root (usuario 101): si alguien rompe nginx, no es root dentro del contenedor (S6471).
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/cabeceras.conf /etc/nginx/cabeceras.conf
COPY docker/cabeceras-presentacion.conf /etc/nginx/cabeceras-presentacion.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1
