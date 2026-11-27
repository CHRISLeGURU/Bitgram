const { getHealth, getBlockchainInfo } = require('../services/api.service');

// Handle /status command
async function handleStatus(bot, msg) {
  const chatId = msg.chat.id;

  try {
    // Vérifier la santé de l'API
    const health = await getHealth();
    
    if (!health.success) {
      await bot.sendMessage(chatId, '⚠️ L\'API Bitcoin Lab est actuellement indisponible. Veuillez réessayer plus tard.');
      return;
    }

    // Récupérer les infos de la blockchain
    const blockchain = await getBlockchainInfo();
    
    const chain = blockchain.data?.chain || 'inconnu';
    const blocks = blockchain.data?.blocks || 0;
    const headers = blockchain.data?.headers || 0;
    const difficulty = blockchain.data?.difficulty || 0;
    const progress = blockchain.data?.verificationprogress ? (blockchain.data.verificationprogress * 100).toFixed(2) : '0';

    const statusMessage = `
📊 Statut du Laboratoire Bitcoin Lab

🔗 Réseau: ${chain.toUpperCase()}
🧱 Blocs: ${blocks}
📋 En-têtes: ${headers}
⚡ Difficulté: ${difficulty}
✅ Progression: ${progress}%

🟢 API: Opérationnelle
🟢 Blockchain: ${chain.toUpperCase()} (Regtest)

⚠️ Environnement de test uniquement. Aucune opération sur mainnet.
    `;

    await bot.sendMessage(chatId, statusMessage);
  } catch (error) {
    console.error('Erreur dans le handler /status:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue lors de la récupération du statut. Veuillez réessayer.');
  }
}

module.exports = {
  handleStatus,
};
