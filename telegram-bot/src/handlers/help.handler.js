// Handle /help command
async function handleHelp(bot, msg) {
  const chatId = msg.chat.id;

  try {
    const helpMessage = `
📚 Aide Bitgram Bot

Commandes disponibles:
/start - Message de présentation du projet
/help - Affiche ce menu d'aide
/status - Statut du laboratoire Regtest
/myWallet - Ouvrir ou créer votre wallet

À propos de Bitgram:
Projet démontrant l'utilisation de Bitcoin Core et de la blockchain
sur le réseau Regtest dans une application de messagerie.

Environnement:
• Bitcoin Core: Regtest uniquement (blockchain de test)
• Aucun vrai fonds ou opération sur mainnet
• À des fins de développement et test uniquement

Pour plus d'informations, consultez le dépôt du projet.
    `;

    await bot.sendMessage(chatId, helpMessage);
  } catch (error) {
    console.error('Erreur dans le handler /help:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
  }
}

module.exports = {
  handleHelp,
};
