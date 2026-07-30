# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json dan install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy sisa source code
COPY . .

# Argument untuk environment variable saat build
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build aplikasi React
RUN npm run build

# Stage 2: Serve dengan Nginx
FROM nginx:alpine

# Copy hasil build ke default public folder nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy konfigurasi Nginx kustom untuk React Router (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
