FROM node:24-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends default-mysql-client \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node . .
RUN mkdir -p /app/backups && chown node:node /app/backups && chmod 700 /app/backups
USER node

EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate && npm start"]
