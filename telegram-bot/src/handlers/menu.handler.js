const { getUserByExternalId, getWalletBalance, generateAddress, sendBitcoin } = require('../services/api.service');
const { showMenu } = require('./register.handler');

// State management for multi-step workflows
const userStates = new Map();

// Handle menu option 1: Check balance
async function handleBalanceCheck(bot, msg) {
  const chatId = msg.chat.id;

  // Check if user is in a workflow
  if (userStates.has(String(chatId))) {
    console.log('Utilisateur dans un workflow, ignoré par handleBalanceCheck');
    return;
  }

  try {
    console.log('Récupération de l\'utilisateur pour chatId:', chatId);
    const userResponse = await getUserByExternalId('telegram', String(chatId));
    console.log('Réponse getUserByExternalId:', JSON.stringify(userResponse, null, 2));
    
    if (!userResponse.success || !userResponse.data) {
      console.log('Utilisateur introuvable ou réponse invalide');
      await bot.sendMessage(chatId, '❌ Utilisateur introuvable. Utilisez /myWallet.');
      return;
    }

    const user = userResponse.data;
    const walletName = `user-${user.id}-wallet`;

    console.log('Récupération du solde pour wallet:', walletName);
    const balanceResponse = await getWalletBalance(walletName);
    console.log('Réponse getWalletBalance:', JSON.stringify(balanceResponse, null, 2));

    if (balanceResponse.success) {
      const balance = balanceResponse.data.balance;
      const balanceMessage = `
💰 Solde de votre wallet: ${balance} BTC
      `;
      await bot.sendMessage(chatId, balanceMessage);
      await showMenu(bot, chatId);
    } else {
      await bot.sendMessage(chatId, '❌ Impossible de récupérer le solde.');
      await showMenu(bot, chatId);
    }
  } catch (error) {
    console.error('Erreur lors de la vérification du solde:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
    await showMenu(bot, chatId);
  }
}

// Handle menu option 2: Generate address
async function handleGenerateAddress(bot, msg) {
  const chatId = msg.chat.id;

  // Check if user is in a workflow
  if (userStates.has(String(chatId))) {
    console.log('Utilisateur dans un workflow, ignoré par handleGenerateAddress');
    return;
  }

  try {
    console.log('Récupération de l\'utilisateur pour chatId:', chatId);
    const userResponse = await getUserByExternalId('telegram', String(chatId));
    console.log('Réponse getUserByExternalId:', JSON.stringify(userResponse, null, 2));
    
    if (!userResponse.success || !userResponse.data) {
      console.log('Utilisateur introuvable ou réponse invalide');
      await bot.sendMessage(chatId, '❌ Utilisateur introuvable. Utilisez /myWallet.');
      return;
    }

    const user = userResponse.data;
    const walletName = `user-${user.id}-wallet`;

    console.log('Génération d\'adresse pour wallet:', walletName);
    const addressResponse = await generateAddress(walletName);
    console.log('Réponse generateAddress:', JSON.stringify(addressResponse, null, 2));

    if (addressResponse.success) {
      const address = addressResponse.data.address;
      const addressMessage = `
📍 Nouvelle adresse générée:

${address}

Vous pouvez utiliser cette adresse pour recevoir des bitcoins.
      `;
      await bot.sendMessage(chatId, addressMessage);
      await showMenu(bot, chatId);
    } else {
      await bot.sendMessage(chatId, '❌ Impossible de générer une nouvelle adresse.');
      await showMenu(bot, chatId);
    }
  } catch (error) {
    console.error('Erreur lors de la génération de l\'adresse:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
    await showMenu(bot, chatId);
  }
}

// Handle menu option 3: Send bitcoin (multi-step workflow)
async function handleSendBitcoin(bot, msg) {
  const chatId = msg.chat.id;

  // Check if user is already in a workflow
  if (userStates.has(String(chatId))) {
    console.log('Utilisateur déjà dans un workflow, ignoré par handleSendBitcoin');
    return;
  }

  try {
    console.log('Récupération de l\'utilisateur pour chatId:', chatId);
    const userResponse = await getUserByExternalId('telegram', String(chatId));
    console.log('Réponse getUserByExternalId:', JSON.stringify(userResponse, null, 2));
    
    if (!userResponse.success || !userResponse.data) {
      console.log('Utilisateur introuvable ou réponse invalide');
      await bot.sendMessage(chatId, '❌ Utilisateur introuvable. Utilisez /myWallet.');
      return;
    }

    const user = userResponse.data;
    const walletName = `user-${user.id}-wallet`;

    // Initialize workflow state
    userStates.set(String(chatId), {
      step: 'waiting_address',
      data: {
        walletName,
        userId: user.id,
      },
    });

    const message = `
📤 ENVOI DE BITCOINS

Entrez l'adresse de destination:
    `;
    await bot.sendMessage(chatId, message);
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de l\'envoi:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
  }
}

// Handle workflow responses for send bitcoin
async function handleSendBitcoinResponse(bot, msg) {
  const chatId = msg.chat.id;
  const text = msg.text;

  const state = userStates.get(String(chatId));
  if (!state) {
    // User not in workflow, ignore
    return;
  }

  try {
    if (state.step === 'waiting_address') {
      // Step 1: User entered address
      if (!text || text.length < 26) {
        await bot.sendMessage(chatId, '❌ Adresse invalide. Veuillez entrer une adresse Bitcoin valide.');
        return;
      }

      state.data.address = text;
      state.step = 'waiting_amount';

      await bot.sendMessage(chatId, 'Entrez le montant en BTC:');
    } else if (state.step === 'waiting_amount') {
      // Step 2: User entered amount
      const amount = parseFloat(text);
      if (isNaN(amount) || amount <= 0) {
        await bot.sendMessage(chatId, '❌ Montant invalide. Veuillez entrer un nombre positif.');
        return;
      }

      state.data.amount = amount;
      state.step = 'waiting_confirmation';

      const confirmMessage = `
Confirmer l'envoi?
Adresse: ${state.data.address}
Montant: ${state.data.amount} BTC

Répondez:
1. Confirmer
2. Annuler
      `;
      await bot.sendMessage(chatId, confirmMessage);
    } else if (state.step === 'waiting_confirmation') {
      // Step 3: User confirmed or cancelled
      if (text === '1') {
        // Confirm and send
        console.log('Envoi de bitcoins:', state.data);
        const sendResponse = await sendBitcoin(state.data.walletName, state.data.address, state.data.amount);
        console.log('Réponse sendBitcoin:', JSON.stringify(sendResponse, null, 2));

        if (sendResponse.success) {
          const txid = sendResponse.data.txid;
          const successMessage = `
✅ Transaction envoyée avec succès!

Adresse: ${state.data.address}
Montant: ${state.data.amount} BTC
TXID: ${txid}
          `;
          await bot.sendMessage(chatId, successMessage);
        } else {
          await bot.sendMessage(chatId, `❌ Erreur: ${sendResponse.message || 'Impossible d\'effectuer la transaction.'}`);
        }
      } else if (text === '2') {
        // Cancel
        await bot.sendMessage(chatId, '❌ Envoi annulé.');
      } else {
        await bot.sendMessage(chatId, 'Option invalide. Répondez 1 ou 2.');
        return;
      }

      // Clean up state
      userStates.delete(String(chatId));
      await showMenu(bot, chatId);
    }
  } catch (error) {
    console.error('Erreur lors du workflow d\'envoi:', error.message);
    await bot.sendMessage(chatId, '❌ Une erreur est survenue. Veuillez réessayer.');
    userStates.delete(String(chatId));
    await showMenu(bot, chatId);
  }
}

// Handle menu option 4: Quit
async function handleQuit(bot, msg) {
  const chatId = msg.chat.id;

  // Check if user is in a workflow
  if (userStates.has(String(chatId))) {
    console.log('Utilisateur dans un workflow, ignoré par handleQuit');
    return;
  }

  await bot.sendMessage(chatId, '👋 Au revoir! Utilisez /myWallet pour revenir.');
}

module.exports = {
  handleBalanceCheck,
  handleGenerateAddress,
  handleSendBitcoin,
  handleSendBitcoinResponse,
  handleQuit,
  userStates,
};
