FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
EXPOSE 3000
# Vite dev server also serves api/analyze.ts (see vite.config.ts), so one process runs app + API.
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "3000", "--strictPort"]
