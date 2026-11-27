require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const apiBaseUrl = process.env.API_BASE_URL || 'http://127.0.0.1:3000';
const apiKey = process.env.API_KEY;

if (!token) {
  throw new Error('TELEGRAM_BOT_TOKEN is not set in environment variables');
}

if (!apiBaseUrl) {
  throw new Error('API_BASE_URL is not set in environment variables');
}

module.exports = {
  token,
  apiBaseUrl,
  apiKey,
};
