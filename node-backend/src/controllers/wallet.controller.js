
const {
  getWallets,
  getWalletBalance,
  generateNewAddress,
  sendBitcoin,
} = require("../services/bitcoin.service");

const {
  isValidRegtestAddress,
} = require("../utils/validation.util");

// Récupérer la liste des wallets
async function listWallets(req, res) {
  try {
    const wallets = await getWallets();

    res.status(200).json({
      success: true,
      data: wallets,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des wallets :", error.message);

    res.status(500).json({
      success: false,
      message: "Impossible de récupérer les wallets.",
    });
  }
}

// Récupérer le solde d'un wallet
async function getWalletBalanceController(req, res) {
  try {
    const { name } = req.params;

    const balance = await getWalletBalance(name);

    res.status(200).json({
      success: true,
      data: {
        wallet: name,
        balance,
        currency: "BTC",
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération du solde :", error.message);

    res.status(500).json({
      success: false,
      message: "Impossible de récupérer le solde du wallet.",
    });
  }
}


async function generateAddressController(req, res) {
  try {
    const { name } = req.params;

    const address = await generateNewAddress(name);

    res.status(200).json({
      success: true,
      data: {
        wallet: name,
        address,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la génération de l'adresse :", error.message);

    res.status(500).json({
      success: false,
      message: "Impossible de générer une nouvelle adresse.",
    });
  }
}

// Envoyer des bitcoins depuis un wallet
async function sendBitcoinController(req, res) {
  try {
    const { wallet, address, amount } = req.body;

    // Vérification des données obligatoires
    if (!wallet || !address || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Le wallet, l'adresse et le montant sont obligatoires.",
      });
    }

    // Vérification du montant
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Le montant doit être un nombre positif.",
      });
    }

    // Vérification du format d'adresse Bitcoin Regtest
    if (!isValidRegtestAddress(address)) {
      return res.status(400).json({
        success: false,
        message: "L'adresse Bitcoin n'est pas valide pour le réseau Regtest. Les adresses Regtest doivent commencer par m, n, 2 ou bcrt1.",
      });
    }

    const txid = await sendBitcoin(wallet, address, amount);

    return res.status(200).json({
      success: true,
      message: "Transaction envoyée avec succès.",
      data: {
        wallet,
        address,
        amount,
        currency: "BTC",
        txid,
      },
    });
  } catch (error) {
    console.error("Erreur lors de l'envoi :", error);

    return res.status(500).json({
      success: false,
      message: "Impossible d'effectuer la transaction.",
    });
  }
}


module.exports = {
  listWallets,
  getWalletBalanceController,
  generateAddressController,
  sendBitcoinController,
};
