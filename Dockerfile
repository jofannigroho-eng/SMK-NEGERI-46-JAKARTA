# Multi-Stage Build untuk Frontend React
FROM node:20-alpine AS builder

WORKDIR /app

# Salin manifest dependensi
COPY package*.json ./
RUN npm ci

# Salin kode sumber
COPY . .

# Build SPA untuk produksi
RUN npm run build

# Stage 2: Serve menggunakan Nginx
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
