
FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    ffmpeg \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/yt-dlp-venv

RUN /opt/yt-dlp-venv/bin/pip install --no-cache-dir -U yt-dlp

ENV PATH="/opt/yt-dlp-venv/bin:${PATH}"

WORKDIR /app

COPY package.json ./
COPY server ./server
COPY public ./public

ENV NODE_ENV=production

CMD ["npm", "start"]
