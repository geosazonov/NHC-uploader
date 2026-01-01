#!/bin/bash

cd "/Users/geosazonov/Downloads/Personal Cursor/NHC/NHC uploader"

echo "📤 Загружаю код на GitHub..."

# Пробуем push
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ Код успешно загружен на GitHub!"
    echo "🔗 Репозиторий: https://github.com/geosazonov/NHC-uploader"
else
    echo "⚠️  Нужна авторизация GitHub"
    echo ""
    echo "Выполните вручную:"
    echo "  cd \"/Users/geosazonov/Downloads/Personal Cursor/NHC/NHC uploader\""
    echo "  git push -u origin main"
    echo ""
    echo "Или используйте GitHub Desktop / VS Code для push"
fi

