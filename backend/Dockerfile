FROM node:22-alpine

WORKDIR /app/backend

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend ./
COPY frontend /app/frontend
COPY database /app/database

EXPOSE 3000

CMD ["sh", "-c", "node ../database/seed.js && node server.js"]