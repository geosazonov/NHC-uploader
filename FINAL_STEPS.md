# ✅ Почти готово! Осталось 2 шага

## Что уже сделано:
- ✅ Git репозиторий инициализирован
- ✅ Все файлы подготовлены для деплоя
- ✅ Переменные окружения подготовлены (см. railway-variables.txt)

## Шаг 1: Создайте GitHub репозиторий

Выполните в терминале:
```bash
cd "/Users/geosazonov/Downloads/Personal Cursor/NHC/NHC uploader"
gh repo create nhc-uploader-bot --public --source=. --remote=origin --push
```

Или создайте репозиторий вручную на GitHub и выполните:
```bash
git remote add origin https://github.com/ВАШ_USERNAME/nhc-uploader-bot.git
git push -u origin main
```

## Шаг 2: Деплой на Railway

1. Откройте https://railway.app/
2. Нажмите "Start a New Project"
3. Выберите "Deploy from GitHub repo"
4. Выберите репозиторий `nhc-uploader-bot`
5. В Settings → Variables добавьте 4 переменные из файла `railway-variables.txt`

Готово! Бот будет работать 24/7.

