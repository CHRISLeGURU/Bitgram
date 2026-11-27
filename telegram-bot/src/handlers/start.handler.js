// Handle /start command
async function handleStart(bot, msg) {
  const chatId = msg.chat.id;

  try {
    const welcomeMessage = `
👋 Bienvenue sur Bitgram!

Bitgram est un projet qui démontre l'utilisation de Bitcoin Core et de la blockchain Bitcoin sur le réseau Regtest au sein d'une application de messagerie.

🎯 Ce projet permet d'explorer:
• Les interactions avec un nœud Bitcoin
• Le fonctionnement de la blockchain en environnement de test
• L'intégration blockchain dans une application de messagerie

⚠️ Important:
C'est un environnement de test uniquement. Aucune opération sur mainnet ou avec de vrais fonds.

🔧 Commandes disponibles:
/start - Ce message de présentation
/help - Menu d'aide
/status - Statut du laboratoire Regtest
/myWallet - Ouvrir ou créer votre wallet

Utilisez /help pour voir toutes les commandes disponibles.
    `;

    await bot.sendMessage(chatId, welcomeMessage);
  } catch (error) {
    console.error('Erreur dans le handler /start:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
  }
}

module.exports = {
  handleStart,
};
