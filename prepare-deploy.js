const fs = require('fs');
const path = require('path');

console.log('📋 Подготовка данных для деплоя на Railway\n');

// Читаем файлы
const credentialsPath = path.join(__dirname, 'credentials.json');
const tokenPath = path.join(__dirname, 'token.json');
const configPath = path.join(__dirname, 'config.json');
const botTokenPath = path.join(__dirname, 'bot-token.txt');

try {
  // BOT_TOKEN
  const botToken = fs.readFileSync(botTokenPath, 'utf8').trim();
  console.log('1️⃣  BOT_TOKEN:');
  console.log(botToken);
  console.log('\n---\n');

  // GOOGLE_CREDENTIALS
  const credentials = fs.readFileSync(credentialsPath, 'utf8');
  console.log('2️⃣  GOOGLE_CREDENTIALS:');
  console.log(credentials.replace(/\n/g, ''));
  console.log('\n---\n');

  // GOOGLE_TOKEN
  const token = fs.readFileSync(tokenPath, 'utf8');
  console.log('3️⃣  GOOGLE_TOKEN:');
  console.log(token.replace(/\n/g, ''));
  console.log('\n---\n');

  // GOOGLE_FOLDER_ID
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  console.log('4️⃣  GOOGLE_FOLDER_ID:');
  console.log(config.folderId);
  console.log('\n---\n');

  console.log('✅ Все данные готовы!');
  console.log('\n📝 Инструкция:');
  console.log('1. Зарегистрируйтесь на https://railway.app/');
  console.log('2. Создайте новый проект и подключите GitHub репозиторий');
  console.log('3. В Settings → Variables добавьте все 4 переменные выше');
  console.log('4. Railway автоматически задеплоит проект');

} catch (error) {
  console.error('❌ Ошибка:', error.message);
  process.exit(1);
}

