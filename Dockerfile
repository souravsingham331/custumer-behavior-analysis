FROM python:3.11-slim-bookworm

# Install Node.js 20 & build utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    gnupg \
    build-essential \
    && mkdir -p /etc/apt/keyrings \
    && curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg \
    && echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" | tee /etc/apt/sources.list.d/nodesource.list \
    && apt-get update \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy project files
COPY . /app

# Install Python requirements
RUN pip install --no-cache-dir -r ml_service/requirements.txt

# Install backend dependencies
WORKDIR /app/backend
RUN npm install

# Install frontend dependencies and build production assets
WORKDIR /app/frontend
RUN npm install && npm run build

# Seed initial database
WORKDIR /app
RUN node backend/src/config/seed.js

ENV PORT=5000
ENV NODE_ENV=production
ENV ML_SERVICE_URL=http://127.0.0.1:8001

EXPOSE 5000

CMD ["python", "start_production.py"]
