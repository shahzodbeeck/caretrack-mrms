# ---------- build stage ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Same-origin API path; nginx proxies /api/ to the backend container
ARG REACT_APP_API_URL=/api/
ARG REACT_APP_API_URL_DOC=
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_API_URL_DOC=$REACT_APP_API_URL_DOC
ENV CI=false
RUN npm run build

# ---------- serve stage ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
