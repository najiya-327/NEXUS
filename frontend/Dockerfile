# Build React application
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Serve using unprivileged Nginx
FROM nginxinc/nginx-unprivileged:alpine

# Temporarily use root to upgrade Alpine packages
USER root

RUN apk upgrade --no-cache

# Copy React build files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Return to non-root user
USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]