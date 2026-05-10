FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY server ./server
COPY dist ./dist

EXPOSE 4000

CMD ["npx", "tsx", "server/src/index.ts"]
