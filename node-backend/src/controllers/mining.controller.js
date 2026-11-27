
const {
  mineBlock,
  getWallets,
} = require("../services/bitcoin.service");

async function mineBlockController(req, res) {
  try {
    const { wallet, blocks = 1 } = req.body;

    // Vérifier les paramètres
    if (!wallet || typeof wallet !== "string") {
      return res.status(400).json({
        success: false,
        message: "Le nom du wallet est obligatoire.",
      });
    }

    if (!Number.isInteger(blocks) || blocks < 1 || blocks > 10) {
      return res.status(400).json({
        success: false,
        message: "Le nombre de blocs doit être compris entre 1 et 10.",
      });
    }

    // Vérifier l'existence du wallet
    const wallets = await getWallets();

    if (!wallets.includes(wallet)) {
      return res.status(404).json({
        success: false,
        message: "Wallet introuvable.",
      });
    }

    // Déclencher le minage
    const blockHashes = await mineBlock(wallet, blocks);

    return res.status(200).json({
      success: true,
      message: "Minage effectué avec succès.",
      data: {
        wallet,
        blocksMined: blockHashes.length,
        blockHashes,
      },
    });

  } catch (error) {
    console.error("Erreur lors du minage :", error.message);

    return res.status(500).json({
      success: false,
      message: "Impossible de miner les blocs.",
    });
  }
}

module.exports = {
  mineBlockController,
};
