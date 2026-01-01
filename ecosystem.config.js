module.exports = {
  apps: [{
    name: 'nhc-bot',
    script: './bot.js',
    cwd: '/Users/geosazonov/Downloads/Personal Cursor/NHC/NHC uploader',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/bot-error.log',
    out_file: './logs/bot-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true
  }]
};

