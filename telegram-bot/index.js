const TelegramBot = require('node-telegram-bot-api');
const { token } = require('./src/config/telegram');
const { handleStart } = require('./src/handlers/start.handler');
const { handleHelp } = require('./src/handlers/help.handler');
const { handleStatus } = require('./src/handlers/status.handler');
const { handleRegister } = require('./src/handlers/register.handler');
const {
  handleBalanceCheck,
  handleGenerateAddress,
  handleSendBitcoin,
  handleSendBitcoinResponse,
  handleQuit,
} = require('./src/handlers/menu.handler');

// Create bot instance with polling
// Disable SSL verification for development (to handle self-signed certificate issues)
const bot = new TelegramBot(token, {
  polling: true,
  request: {
    agentOptions: {
      rejectUnauthorized: false, // Ignore SSL errors (dev only)
    },
  },
});

console.log('Bitcoin Lab Telegram Bot démarré...');

// Handle /start command
bot.onText(/\/start/, (msg) => {
  handleStart(bot, msg);
});

// Handle /help command
bot.onText(/\/help/, (msg) => {
  handleHelp(bot, msg);
});

// Handle /status command
bot.onText(/\/status/, (msg) => {
  handleStatus(bot, msg);
});

// Handle /myWallet command
bot.onText(/\/myWallet/, (msg) => {
  handleRegister(bot, msg);
});

// Handle menu options using onText to avoid conflicts
bot.onText(/^1$/, (msg) => {
  console.log('Option 1 détectée');
  handleBalanceCheck(bot, msg);
});

bot.onText(/^2$/, (msg) => {
  console.log('Option 2 détectée');
  handleGenerateAddress(bot, msg);
});

bot.onText(/^3$/, (msg) => {
  console.log('Option 3 détectée');
  handleSendBitcoin(bot, msg);
});

bot.onText(/^4$/, (msg) => {
  console.log('Option 4 détectée');
  handleQuit(bot, msg);
});

// Handle workflow responses (for multi-step workflows like send bitcoin)
bot.on('message', (msg) => {
  const text = msg.text;

  // Ignore commands
  if (text && text.startsWith('/')) return;

  // Ignore non-text messages
  if (!text) return;

  // Check if user is in send bitcoin workflow
  const { handleSendBitcoinResponse } = require('./src/handlers/menu.handler');
  handleSendBitcoinResponse(bot, msg);
});

// Handle polling errors
bot.on('polling_error', (error) => {
  console.error('Erreur de polling:', error.code, error.message);
});

// Handle other errors
process.on('uncaughtException', (error) => {
  console.error('Exception non capturée:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Rejet non géré à:', promise, 'raison:', reason);
});
