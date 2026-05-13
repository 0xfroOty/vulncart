FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# Create required directories
RUN mkdir -p database uploads/avatars backups

# Seed database on first run
RUN node database/seed.js

EXPOSE 5000

CMD ["node", "server.js"]
