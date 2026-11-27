
const {
  createUser,
  getUserByWhatsAppId,
  getOrCreateUserByExternalId,
  getUserByExternalId,
} = require("../services/user.service");

const {
  getOrCreateUserWallet,
} = require("../services/wallet.service");

// =========================================
// LEGACY WhatsApp-specific controller
// Kept for backward compatibility
// =========================================

// Enregistrer ou mettre à jour un utilisateur (WhatsApp)
async function registerUser(req, res) {
  try {
    const { whatsappId, phoneNumber = null } = req.body;

    if (
      !whatsappId ||
      typeof whatsappId !== "string" ||
      !whatsappId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Un identifiant WhatsApp valide est obligatoire.",
      });
    }

    if (
      phoneNumber !== null &&
      typeof phoneNumber !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Le numéro de téléphone doit être une chaîne de caractères.",
      });
    }

    // 1. Créer ou retrouver l'utilisateur
    const user = await createUser(
      whatsappId.trim(),
      phoneNumber
    );

    // 2. Créer ou retrouver son wallet
    const wallet = await getOrCreateUserWallet(user.id);

    // 3. Retourner les informations de l'utilisateur et du wallet
    return res.status(200).json({
      success: true,
      message: "Utilisateur et wallet enregistrés avec succès.",
      data: {
        user,
        wallet,
      },
    });
  } catch (error) {
    console.error(
      "Erreur lors de l'enregistrement :",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Impossible d'enregistrer l'utilisateur.",
    });
  }
}

// Récupérer un utilisateur (WhatsApp)
async function getUser(req, res) {
  try {
    const { whatsappId } = req.params;

    if (!whatsappId || !whatsappId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Identifiant WhatsApp manquant.",
      });
    }

    const user = await getUserByWhatsAppId(whatsappId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération :",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Impossible de récupérer l'utilisateur.",
    });
  }
}

// =========================================
// Provider-neutral controller
// =========================================

// Enregistrer ou mettre à jour un utilisateur (provider-neutral)
async function registerUserWithProvider(req, res) {
  try {
    const { provider, externalId, phoneNumber = null } = req.body;

    // Validate provider
    if (
      !provider ||
      typeof provider !== "string" ||
      !['whatsapp', 'telegram'].includes(provider.toLowerCase())
    ) {
      return res.status(400).json({
        success: false,
        message: "Un provider valide (whatsapp ou telegram) est obligatoire.",
      });
    }

    // Validate externalId
    if (
      !externalId ||
      typeof externalId !== "string" ||
      !externalId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Un identifiant externe valide est obligatoire.",
      });
    }

    // Validate phoneNumber
    if (
      phoneNumber !== null &&
      typeof phoneNumber !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Le numéro de téléphone doit être une chaîne de caractères.",
      });
    }

    // 1. Créer ou retrouver l'utilisateur
    const user = await getOrCreateUserByExternalId(
      provider.toLowerCase(),
      externalId.trim(),
      phoneNumber
    );

    // 2. Créer ou retrouver son wallet
    const wallet = await getOrCreateUserWallet(user.id);

    // 3. Retourner les informations de l'utilisateur et du wallet
    return res.status(200).json({
      success: true,
      message: "Utilisateur et wallet enregistrés avec succès.",
      data: {
        user,
        wallet,
      },
    });
  } catch (error) {
    console.error(
      "Erreur lors de l'enregistrement :",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Impossible d'enregistrer l'utilisateur.",
    });
  }
}

// Récupérer un utilisateur par provider et external_id (provider-neutral)
async function getUserByProvider(req, res) {
  try {
    const { provider, externalId } = req.params;

    if (!provider || !externalId) {
      return res.status(400).json({
        success: false,
        message: "Provider et external_id sont obligatoires.",
      });
    }

    const user = await getUserByExternalId(provider, externalId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération :",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Impossible de récupérer l'utilisateur.",
    });
  }
}

module.exports = {
  // Legacy functions (backward compatibility)
  registerUser,
  getUser,
  // New provider-neutral functions
  registerUserWithProvider,
  getUserByProvider,
};

