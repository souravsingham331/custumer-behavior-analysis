@echo off
title NexusAI Database Seeder
echo Seeding database with products, users, transactions, and RFM records...
node backend/src/config/seed.js
pause
