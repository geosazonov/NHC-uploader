# NHC Uploader Bot

Telegram бот для автоматической загрузки файлов на Google Drive.

## 🚀 Быстрый старт

### Локальный запуск
```bash
npm install
npm run bot
```

### Деплой на Railway
См. `RAILWAY_SETUP.md`

## 📋 Функции

- Загрузка файлов (фото, документы, видео, аудио) на Google Drive
- Автоматическое переименование файлов по текстовому сообщению
- Работа 24/7 на облачном сервере

## 🔧 Настройка

Все настройки в файлах:
- `config.json` - ID папки Google Drive
- `bot-token.txt` - токен Telegram бота
- `credentials.json` - OAuth credentials для Google Drive
- `token.json` - сохраненный токен авторизации

## 📚 Документация

- `RAILWAY_SETUP.md` - инструкция по деплою на Railway
- `DEPLOY_SIMPLE.md` - краткая инструкция
- `QUICK_DEPLOY.md` - подробная инструкция
