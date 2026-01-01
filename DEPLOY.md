# 🚀 Развертывание бота на Railway

## Быстрый старт

### Шаг 1: Создайте аккаунт на Railway

1. Перейдите на https://railway.app/
2. Войдите через GitHub (рекомендуется)
3. Нажмите "New Project"

### Шаг 2: Подключите репозиторий

1. Выберите "Deploy from GitHub repo"
2. Выберите репозиторий с ботом (или создайте новый)
3. Railway автоматически определит Node.js проект

### Шаг 3: Настройте переменные окружения

В настройках проекта (Settings → Variables) добавьте:

```
BOT_TOKEN=ваш_токен_бота
```

**Важно:** Токен бота из `bot-token.txt` нужно добавить как переменную окружения `BOT_TOKEN`.

### Шаг 4: Настройте файлы credentials

Нужно добавить содержимое `credentials.json` и `token.json` как переменные окружения:

1. **GOOGLE_CREDENTIALS** - содержимое файла `credentials.json` (весь JSON одной строкой)
2. **GOOGLE_TOKEN** - содержимое файла `token.json` (весь JSON одной строкой)

Или загрузите файлы через Railway CLI:

```bash
railway login
railway link
railway add credentials.json
railway add token.json
```

### Шаг 5: Настройте config.json

Добавьте переменную окружения:

```
GOOGLE_FOLDER_ID=1KO1rTpr_aC4nI_6LjZ-ouGITvfniT5ef
```

### Шаг 6: Деплой

Railway автоматически задеплоит проект. Проверьте логи в разделе "Deployments".

## Альтернатива: Render.com

Если Railway не подходит, можно использовать Render:

1. Создайте аккаунт на https://render.com
2. New → Web Service
3. Подключите GitHub репозиторий
4. Настройки:
   - **Build Command:** `npm install`
   - **Start Command:** `node bot.js`
   - **Environment:** Node
5. Добавьте переменные окружения (как в Railway)

## Проверка работы

После деплоя отправьте `/start` боту в Telegram - он должен ответить.

## Важно

- Бот будет работать 24/7 на облачном сервере
- Все файлы загружаются в указанную папку Google Drive
- Логи доступны в панели Railway/Render

