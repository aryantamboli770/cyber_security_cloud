FROM node:18-alpine

WORKDIR /app

# Install dependencies first for better Docker layer caching
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy application source
COPY . .

# Create non-root user for security
RUN addgroup -S olms && adduser -S olms -G olms
USER olms

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/books || exit 1

CMD ["node", "server.js"]
