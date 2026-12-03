# syntax=docker/dockerfile:1

# ---- deps: install node_modules once, shared by the other stages ----------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---- dev: Vite dev server with hot reload (docker compose --profile dev) --
FROM deps AS dev
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# ---- build: type-check, test and bundle ----------------------------------
FROM deps AS build
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ARG VITE_IMAGE_PROXY_URL
ENV VITE_IMAGE_PROXY_URL=${VITE_IMAGE_PROXY_URL}
COPY . .
RUN npm run test && npm run build

# ---- runtime: static files served by nginx --------------------------------
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
