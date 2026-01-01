# 🚀 Быстрый деплой на Railway

## Пошаговая инструкция (5 минут)

### 1. Создайте репозиторий на GitHub

```bash
cd "/Users/geosazonov/Downloads/Personal Cursor/NHC/NHC uploader"
git init
git add .
git commit -m "Initial commit"
# Создайте репозиторий на GitHub и выполните:
# git remote add origin <ваш_репозиторий>
# git push -u origin main
```

### 2. Зарегистрируйтесь на Railway

1. Перейдите на https://railway.app/
2. Нажмите "Start a New Project"
3. Войдите через GitHub

### 3. Подключите репозиторий

1. Выберите "Deploy from GitHub repo"
2. Выберите ваш репозиторий
3. Railway автоматически определит проект

### 4. Настройте переменные окружения

В Railway: Settings → Variables → New Variable

Добавьте **4 переменные**:

#### 1. BOT_TOKEN
```
Значение: 8349493659:AAEv_J2Gds_HXy9zfUiGmUFFJfswQ8WR6FE
```

#### 2. GOOGLE_CREDENTIALS
```
Значение: скопируйте весь JSON из файла credentials.json (одной строкой)
```

#### 3. GOOGLE_TOKEN
Откройте файл `token.json` и скопируйте весь JSON одной строкой:
```
Значение: скопируйте содержимое token.json
```

#### 4. GOOGLE_FOLDER_ID
```
Значение: 1KO1rTpr_aC4nI_6LjZ-ouGITvfniT5ef
```

### 5. Деплой

Railway автоматически задеплоит проект. Проверьте логи в разделе "Deployments".

### 6. Проверка

Отправьте `/start` боту в Telegram - он должен ответить!

## ✅ Готово!

Бот теперь работает 24/7 на облачном сервере и будет работать даже когда ноутбук выключен.

## 🔧 Если что-то не работает

1. Проверьте логи в Railway: Deployments → View Logs
2. Убедитесь, что все 4 переменные окружения добавлены
3. Проверьте, что значения скопированы правильно (без лишних пробелов)

