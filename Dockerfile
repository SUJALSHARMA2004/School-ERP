FROM node:20-alpine

WORKDIR /app

# Install root dependencies and build Vite frontend
COPY package*.json ./
COPY server/package*.json ./server/
RUN npm ci && npm --prefix server ci --omit=dev

# Copy full application source
COPY . .

# Build frontend into /app/dist
RUN npm run build

ENV NODE_ENV=production
ENV PORT=5002

EXPOSE 5002

CMD ["npm", "start"]
