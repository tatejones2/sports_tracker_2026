FROM node:18-alpine

WORKDIR /app

COPY server/package*.json ./
RUN npm install --production

COPY server/ ./

EXPOSE 3001

ENV NODE_ENV=production

CMD ["node", "index.js"]
