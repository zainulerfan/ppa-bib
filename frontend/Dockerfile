# Stage 1: Build React Application
FROM node:18-alpine AS builder

WORKDIR /app

# Salin package dependencies
COPY package.json package-lock.json* ./

# Install dependensi
RUN npm install

# Salin seluruh source code frontend
COPY . .

# Build aset produksi (output ke /app/dist)
RUN npm run build

# Stage 2: Serve dengan Nginx Production
FROM nginx:alpine

# Salin konfigurasi kustom Nginx (mendukung SPA React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Salin aset hasil build dari stage builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port HTTP standar
EXPOSE 80

# Jalankan Nginx di foreground
CMD ["nginx", "-g", "daemon off;"]

