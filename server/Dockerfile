
FROM node:24-bookworm-slim

ENV NODE_ENV=production
ENV LIBREOFFICE_PATH=/usr/bin/soffice

WORKDIR /app

# Install LibreOffice for document previews
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-impress \
    fonts-liberation \
    fonts-dejavu-core \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /app/uploads \
    && chown -R node:node /app

# Install production dependencies
COPY --chown=node:node package*.json ./

USER node

RUN npm ci --omit=dev

# Copy backend source
COPY --chown=node:node . .

EXPOSE 10000

CMD ["npm", "start"]
