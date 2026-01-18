const { Telegraf } = require('telegraf');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { uploadFile, authorize } = require('./upload');

// Загружаем конфигурацию
const CONFIG_FILE = path.join(__dirname, 'config.json');
let config;
try {
  config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
} catch (err) {
  // Если файла нет, используем переменные окружения (для облачного деплоя)
  config = {
    folderId: process.env.GOOGLE_FOLDER_ID || '1KO1rTpr_aC4nI_6LjZ-ouGITvfniT5ef'
  };
}

// Загружаем токен бота из переменной окружения или файла
const BOT_TOKEN = process.env.BOT_TOKEN || (() => {
  try {
    return fs.readFileSync(path.join(__dirname, 'bot-token.txt'), 'utf8').trim();
  } catch (err) {
    console.error('❌ Не найден токен бота!');
    console.log('💡 Установите переменную окружения BOT_TOKEN или создайте файл bot-token.txt');
    if (process.env.RAILWAY_ENVIRONMENT) {
      console.log('⚠️  Вы работаете на Railway - обязательно установите BOT_TOKEN в настройках проекта!');
    }
    process.exit(1);
  }
})();

const bot = new Telegraf(BOT_TOKEN);

// Хранилище для последних текстовых сообщений от пользователей
const lastTextMessages = new Map();

// Обработчик текстовых сообщений - сохраняем их для использования как названия файлов
bot.on('text', (ctx) => {
  const userId = ctx.from.id;
  const text = ctx.message.text.trim();
  
  // Сохраняем последнее текстовое сообщение от пользователя
  // Игнорируем команды
  if (!text.startsWith('/')) {
    lastTextMessages.set(userId, {
      text: text,
      timestamp: Date.now()
    });
    
    // Удаляем старое сообщение через 5 минут
    setTimeout(() => {
      lastTextMessages.delete(userId);
    }, 5 * 60 * 1000);
  }
});

// Обработчик загрузки файлов
bot.on(['photo', 'document', 'video', 'audio', 'voice'], async (ctx) => {
  try {
    // Отправляем сообщение о начале загрузки
    const message = await ctx.reply('📤 Загружаю файл на Google Drive...');

    let fileId, fileName;

    const userId = ctx.from.id;
    
    // Проверяем, есть ли сохраненное текстовое сообщение от этого пользователя (не старше 5 минут)
    let savedText = null;
    const savedMessage = lastTextMessages.get(userId);
    if (savedMessage && (Date.now() - savedMessage.timestamp) < 5 * 60 * 1000) {
      savedText = savedMessage.text;
      // Удаляем использованное сообщение
      lastTextMessages.delete(userId);
    }

    // Определяем тип файла и получаем его
    if (ctx.message.photo) {
      // Фото - берем самое большое
      const photo = ctx.message.photo[ctx.message.photo.length - 1];
      fileId = photo.file_id;
      // Приоритет: сохраненный текст > подпись > имя по умолчанию
      fileName = savedText || ctx.message.caption || `photo_${Date.now()}.jpg`;
    } else if (ctx.message.document) {
      fileId = ctx.message.document.file_id;
      const originalName = ctx.message.document.file_name || `file_${Date.now()}`;
      // Приоритет: сохраненный текст > подпись > оригинальное имя
      fileName = savedText || ctx.message.caption || originalName;
    } else if (ctx.message.video) {
      fileId = ctx.message.video.file_id;
      const originalName = ctx.message.video.file_name || `video_${Date.now()}.mp4`;
      fileName = savedText || ctx.message.caption || originalName;
    } else if (ctx.message.audio) {
      fileId = ctx.message.audio.file_id;
      const originalName = ctx.message.audio.file_name || `audio_${Date.now()}.mp3`;
      fileName = savedText || ctx.message.caption || originalName;
    } else if (ctx.message.voice) {
      fileId = ctx.message.voice.file_id;
      fileName = savedText || ctx.message.caption || `voice_${Date.now()}.ogg`;
    } else {
      throw new Error('Неподдерживаемый тип файла');
    }

    // Получаем информацию о файле
    let file, fileUrl;
    try {
      file = await ctx.telegram.getFile(fileId);
      fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${file.file_path}`;
    } catch (error) {
      // Если файл слишком большой, Telegram не даст его скачать напрямую
      if (error.description && error.description.includes('too big')) {
        throw new Error('Файл слишком большой для загрузки через бота. Telegram ограничивает размер файлов до ~20 МБ для скачивания. Попробуйте загрузить файл меньшего размера или используйте прямой скрипт upload.js');
      }
      throw error;
    }

    // Сохраняем файл во временную папку
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const tempFilePath = path.join(tempDir, `temp_${Date.now()}_${path.basename(fileName)}`);

    // Скачиваем файл с обработкой ошибок
    await new Promise((resolve, reject) => {
      const fileStream = fs.createWriteStream(tempFilePath);
      
      https.get(fileUrl, (response) => {
        // Проверяем статус ответа
        if (response.statusCode !== 200) {
          fs.unlinkSync(tempFilePath);
          reject(new Error(`Ошибка при скачивании файла: ${response.statusCode} ${response.statusMessage}`));
          return;
        }
        
        response.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          resolve();
        });
      }).on('error', (err) => {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
        reject(err);
      });
    });

    // Загружаем на Google Drive
    const auth = await authorize();
    const result = await uploadFile(auth, tempFilePath, fileName, config.folderId);

    // Удаляем временный файл
    fs.unlinkSync(tempFilePath);

    // Формируем ссылку на папку
    const folderLink = `https://drive.google.com/drive/folders/${config.folderId}`;
    
    // Отправляем ссылку
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      message.message_id,
      null,
      `✅ Файл загружен на Google Drive!\n\n📎 Ссылка на файл: ${result.link}\n\n📁 Ссылка на папку: ${folderLink}`,
      { parse_mode: 'HTML' }
    );

  } catch (error) {
    console.error('Ошибка при загрузке файла:', error);
    
    // Более понятные сообщения об ошибках
    let errorMessage = error.message;
    
    if (error.description) {
      errorMessage = error.description;
    }
    
    if (errorMessage.includes('too big')) {
      errorMessage = '❌ Файл слишком большой (больше ~20 МБ).\n\n' +
        'Telegram ограничивает размер файлов для скачивания через бота.\n\n' +
        '💡 Решения:\n' +
        '• Сожмите файл или разделите на части\n' +
        '• Используйте скрипт upload.js напрямую для больших файлов';
    }
    
    await ctx.reply(`❌ Ошибка: ${errorMessage}`);
  }
});

// Обработчик текстовых сообщений с командой /start
bot.start(async (ctx) => {
  await ctx.reply(
    '👋 Привет! Я бот для загрузки файлов на Google Drive.\n\n' +
    '📤 Отправь мне файл (фото, документ, видео, аудио, голосовое сообщение), и я загружу его на Google Drive.\n\n' +
    '💡 Как использовать:\n' +
    '• Отправь текстовое сообщение с названием файла\n' +
    '• Затем отправь файл - он загрузится с этим названием\n' +
    '• Или добавь подпись к файлу - она станет названием\n\n' +
    '⚠️ Ограничение: файлы до ~20 МБ'
  );
});

// Обработчик команды /help
bot.help((ctx) => {
  ctx.reply(
    '📤 Отправь мне любой файл:\n' +
    '• Фото\n' +
    '• Документ (PDF, DOC, и т.д.)\n' +
    '• Видео\n' +
    '• Аудио\n' +
    '• Голосовое сообщение\n\n' +
    '💡 Добавь подпись к файлу - она станет названием на Google Drive.'
  );
});

// Запуск бота
bot.launch().then(() => {
  console.log('🤖 Бот запущен!');
  console.log(`📱 Бот: @nhc_uploader_bot`);
}).catch((error) => {
  console.error('❌ Ошибка при запуске бота:', error);
  process.exit(1);
});

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

