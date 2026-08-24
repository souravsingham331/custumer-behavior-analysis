#!/usr/bin/env bash
# Render Build Script
set -e

echo "=== [1/4] Installing Python ML dependencies ==="
pip install -r ml_service/requirements.txt

echo "=== [2/4] Installing Backend dependencies ==="
cd backend
npm install
cd ..

echo "=== [3/4] Building Frontend Production Assets ==="
cd frontend
npm install
npm run build
cd ..

echo "=== [4/4] Seeding Initial Database ==="
node backend/src/config/seed.js

echo "=== Build Complete! Ready for Production! ==="
