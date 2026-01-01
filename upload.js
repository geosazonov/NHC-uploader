#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const readline = require('readline');

// Конфигурация
const CONFIG_FILE = path.join(__dirname, 'config.json');
const CREDENTIALS_FILE = process.env.GOOGLE_CREDENTIALS_FILE || path.join(__dirname, 'credentials.json');
const TOKEN_FILE = process.env.GOOGLE_TOKEN_FILE || path.join(__dirname, 'token.json');

// Права доступа (SCOPES) для Google Drive API
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

/**
 * Загружает и возвращает авторизованный клиент (Service Account или OAuth)
 */
async function authorize() {
  let credentials;
  
  // Проверяем, есть ли credentials в переменной окружения (для облачного деплоя)
  if (process.env.GOOGLE_CREDENTIALS) {
    credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
  } else {
  const content = await fs.promises.readFile(CREDENTIALS_FILE);
    credentials = JSON.parse(content);
  }

  // Проверяем тип: Service Account или OAuth
  if (credentials.type === 'service_account') {
    // Service Account - работает без интерактивной авторизации
    const auth = new google.auth.GoogleAuth({
      keyFile: CREDENTIALS_FILE,
      scopes: SCOPES,
    });
    return await auth.getClient();
  } else {
    // OAuth - используем старую логику
    return await authenticateOAuth(credentials);
  }
}

/**
 * Авторизация через OAuth (для обратной совместимости)
 */
async function authenticateOAuth(credentials) {
  const { client_secret, client_id, redirect_uris } = credentials.installed || credentials.web;
  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  // Проверяем, есть ли токен в переменной окружения (для облачного деплоя)
  if (process.env.GOOGLE_TOKEN) {
    oAuth2Client.setCredentials(JSON.parse(process.env.GOOGLE_TOKEN));
    return oAuth2Client;
  }

  // Проверяем, есть ли сохраненный токен в файле
  try {
    const token = await fs.promises.readFile(TOKEN_FILE);
    oAuth2Client.setCredentials(JSON.parse(token));
    return oAuth2Client;
  } catch (err) {
    // Нет токена - нужно авторизоваться
    return getNewToken(oAuth2Client);
  }
}

/**
 * Получает новый токен после предоставления кода авторизации
 */
function getNewToken(oAuth2Client) {
  return new Promise((resolve, reject) => {
    const authUrl = oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
    });
    console.log('Авторизуйтесь по этой ссылке:', authUrl);
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question('Введите код с этой страницы: ', (code) => {
      rl.close();
      oAuth2Client.getToken(code, (err, token) => {
        if (err) return reject('Ошибка при получении токена', err);
        oAuth2Client.setCredentials(token);
        fs.writeFileSync(TOKEN_FILE, JSON.stringify(token));
        console.log('Токен сохранен в', TOKEN_FILE);
        resolve(oAuth2Client);
      });
    });
  });
}

/**
 * Получает ID папки по имени или создает новую
 */
async function getOrCreateFolder(drive, folderName) {
  try {
    // Ищем папку по имени
    const response = await drive.files.list({
      q: `mimeType='application/vnd.google-apps.folder' and name='${folderName}' and trashed=false`,
      fields: 'files(id, name)',
    });

    if (response.data.files.length > 0) {
      return response.data.files[0].id;
    }

    // Если папка не найдена, создаем новую
    const folderResponse = await drive.files.create({
      requestBody: {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      },
      fields: 'id',
    });

    console.log(`Папка "${folderName}" создана на Google Drive`);
    return folderResponse.data.id;
  } catch (error) {
    console.error('Ошибка при работе с папкой:', error);
    throw error;
  }
}

/**
 * Загружает файл на Google Drive
 */
async function uploadFile(auth, filePath, fileName, folderId) {
  const drive = google.drive({ version: 'v3', auth });

  const fileMetadata = {
    name: fileName,
  };

  if (folderId) {
    fileMetadata.parents = [folderId];
  }

  const media = {
    mimeType: getMimeType(filePath),
    body: fs.createReadStream(filePath),
  };

  try {
    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink, webContentLink',
    });

    // Делаем файл доступным для всех (опционально)
    await drive.permissions.create({
      fileId: response.data.id,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });

    // Получаем прямую ссылку на файл
    const fileLink = `https://drive.google.com/file/d/${response.data.id}/view`;

    return {
      fileId: response.data.id,
      link: fileLink,
      webViewLink: response.data.webViewLink,
    };
  } catch (error) {
    console.error('Ошибка при загрузке файла:', error);
    throw error;
  }
}

/**
 * Определяет MIME тип файла по расширению
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.pdf': 'application/pdf',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.txt': 'text/plain',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.zip': 'application/zip',
    '.mp4': 'video/mp4',
    '.mp3': 'audio/mpeg',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Основная функция
 */
async function main() {
  // Проверяем наличие файла конфигурации
  if (!fs.existsSync(CONFIG_FILE)) {
    console.error('❌ Файл config.json не найден!');
    console.log('💡 Создайте файл config.json с настройками (см. README.md)');
    process.exit(1);
  }

  // Проверяем наличие credentials.json
  if (!fs.existsSync(CREDENTIALS_FILE)) {
    console.error('❌ Файл credentials.json не найден!');
    console.log('💡 Скачайте credentials.json из Google Cloud Console (см. README.md)');
    process.exit(1);
  }

  // Проверяем, что Service Account имеет доступ к папке
  try {
    const credsContent = await fs.promises.readFile(CREDENTIALS_FILE);
    const creds = JSON.parse(credsContent);
    if (creds.type === 'service_account') {
      console.log('ℹ️  Используется Service Account. Убедитесь, что email сервисного аккаунта добавлен в папку Google Drive с правами редактора.');
      console.log(`   Email: ${creds.client_email}`);
    }
  } catch (err) {
    // Игнорируем ошибки проверки
  }

  // Читаем конфигурацию
  const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));

  // Проверяем наличие folderId в конфигурации
  if (!config.folderId) {
    console.error('❌ В config.json не указан folderId!');
    console.log('💡 Укажите folderId в config.json (ID папки из ссылки Google Drive)');
    process.exit(1);
  }

  // Получаем аргументы командной строки
  const args = process.argv.slice(2);
  
  let filePath, fileName;

  // Интерактивный режим, если аргументы не указаны
  if (args.length === 0) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    filePath = await new Promise((resolve) => {
      rl.question('📁 Перетащите файл сюда или введите путь к файлу: ', (answer) => {
        resolve(answer.trim().replace(/^['"]|['"]$/g, '')); // Убираем кавычки если есть
      });
    });

    fileName = await new Promise((resolve) => {
      rl.question('✏️  Введите название файла (или нажмите Enter для имени оригинала): ', (answer) => {
        resolve(answer.trim() || path.basename(filePath));
      });
    });

    rl.close();
  } else if (args.length < 2) {
    console.log('Использование: node upload.js [путь_к_файлу] [имя_файла]');
    console.log('Пример: node upload.js ./document.pdf "Мой документ.pdf"');
    console.log('Или просто: node upload.js (интерактивный режим)');
    process.exit(1);
  } else {
    filePath = args[0];
    fileName = args[1];
  }

  // Проверяем существование файла
  if (!filePath) {
    console.error('❌ Не указан путь к файлу!');
    console.log('Использование: node upload.js <путь_к_файлу> <имя_файла>');
    process.exit(1);
  }

  // Разрешаем путь (поддержка ~ и относительных путей)
  const resolvedPath = filePath.startsWith('~') 
    ? filePath.replace('~', process.env.HOME)
    : path.isAbsolute(filePath) 
      ? filePath 
      : path.resolve(process.cwd(), filePath);

  if (!fs.existsSync(resolvedPath)) {
    console.error(`❌ Файл не найден: ${resolvedPath}`);
    console.error(`   Проверьте правильность пути к файлу`);
    process.exit(1);
  }

  // Проверяем, что это файл, а не папка
  const stats = fs.statSync(resolvedPath);
  if (!stats.isFile()) {
    console.error(`❌ Указанный путь ведет к папке, а не к файлу: ${resolvedPath}`);
    process.exit(1);
  }

  try {
    console.log('🔐 Авторизация в Google Drive...');
    const auth = await authorize();

    console.log('📁 Использование папки назначения...');
    const folderId = config.folderId;

    console.log('📤 Загрузка файла...');
    const result = await uploadFile(auth, resolvedPath, fileName, folderId);

    console.log('\n✅ Файл успешно загружен!');
    console.log(`📎 Ссылка: ${result.link}`);
    console.log(`🆔 ID файла: ${result.fileId}`);
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

// Запуск скрипта
if (require.main === module) {
  main();
}

module.exports = { uploadFile, authorize, getOrCreateFolder };

