const { registerUser } = require('../services/api.service');

// Show menu
async function showMenu(bot, chatId) {
  const menuMessage = `
MENU PRINCIPAL
1. Vérifier mon solde
2. Recevoir des bitcoins
3. Envoyer des bitcoins
4. Quitter

Répondez avec le chiffre de votre choix (1-4)
  `;
  await bot.sendMessage(chatId, menuMessage);
}

// Handle /myWallet command
async function handleRegister(bot, msg) {
  const chatId = msg.chat.id;

  try {
    console.log('Tentative d\'enregistrement pour chatId:', chatId);
    const response = await registerUser('telegram', String(chatId), null);
    console.log('Réponse de l\'API:', JSON.stringify(response, null, 2));

    if (response.success) {
      const successMessage = `
✅ Wallet enregistré avec succès!
      `;

      await bot.sendMessage(chatId, successMessage);
      await showMenu(bot, chatId);
    } else {
      console.error('Échec de l\'enregistrement:', response.message);
      await bot.sendMessage(chatId, `❌ Erreur: ${response.message || 'Une erreur est survenue'}`);
    }
  } catch (error) {
    console.error('Erreur dans le handler /myWallet:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
  }
}

module.exports = {
  handleRegister,
  showMenu,
};
