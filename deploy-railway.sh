#!/bin/bash

echo "🚀 Начинаю деплой на Railway..."

# Проверяем Railway CLI
if ! command -v railway &> /dev/null; then
    echo "📦 Устанавливаю Railway CLI..."
    curl -fsSL https://railway.app/install.sh | sh
fi

# Логинимся в Railway
echo "🔐 Авторизация в Railway..."
railway login

# Создаем проект
echo "📁 Создаю проект на Railway..."
railway init

# Получаем данные для переменных
echo "📋 Подготавливаю переменные окружения..."
node prepare-deploy.js > /tmp/railway-vars.txt

# Читаем значения
BOT_TOKEN=$(grep -A 1 "1️⃣" /tmp/railway-vars.txt | tail -1 | xargs)
GOOGLE_CREDENTIALS=$(grep -A 1 "2️⃣" /tmp/railway-vars.txt | tail -1 | xargs)
GOOGLE_TOKEN=$(grep -A 1 "3️⃣" /tmp/railway-vars.txt | tail -1 | xargs)
GOOGLE_FOLDER_ID=$(grep -A 1 "4️⃣" /tmp/railway-vars.txt | tail -1 | xargs)

# Устанавливаем переменные
echo "⚙️  Устанавливаю переменные окружения..."
railway variables set BOT_TOKEN="$BOT_TOKEN"
railway variables set GOOGLE_CREDENTIALS="$GOOGLE_CREDENTIALS"
railway variables set GOOGLE_TOKEN="$GOOGLE_TOKEN"
railway variables set GOOGLE_FOLDER_ID="$GOOGLE_FOLDER_ID"

# Деплоим
echo "🚀 Запускаю деплой..."
railway up

echo "✅ Готово! Бот развернут на Railway."

