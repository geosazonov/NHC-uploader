# 🚀 Деплой на Railway - Финальный шаг

## ✅ Что уже сделано:
- ✅ Код загружен на GitHub: https://github.com/geosazonov/NHC-uploader.git
- ✅ Все файлы готовы для деплоя

## 📋 Шаги для деплоя на Railway:

### 1. Откройте Railway
https://railway.app/

### 2. Создайте проект
- Нажмите "Start a New Project"
- Выберите "Deploy from GitHub repo"
- Выберите репозиторий `geosazonov/NHC-uploader`

### 3. Добавьте переменные окружения
В Settings → Variables → New Variable добавьте **4 переменные**:

#### Переменная 1: BOT_TOKEN
```
8349493659:AAEv_J2Gds_HXy9zfUiGmUFFJfswQ8WR6FE
```

#### Переменная 2: GOOGLE_CREDENTIALS
```
Скопируйте содержимое файла credentials.json (весь JSON одной строкой)
```

#### Переменная 3: GOOGLE_TOKEN
```
Скопируйте содержимое файла token.json (весь JSON одной строкой)
```

#### Переменная 4: GOOGLE_FOLDER_ID
```
1KO1rTpr_aC4nI_6LjZ-ouGITvfniT5ef
```

### 4. Деплой
Railway автоматически задеплоит проект после добавления переменных.

### 5. Проверка
Отправьте `/start` боту @nhcAI_bot в Telegram - он должен ответить!

## ✅ Готово!
Бот будет работать 24/7 на облачном сервере Railway.

