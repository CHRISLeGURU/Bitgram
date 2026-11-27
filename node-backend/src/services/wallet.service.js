const pool = require("../config/database");

const {
  createWallet,
  loadWallet,
  getWallets,
  listWalletDir,
} = require("./bitcoin.service");

// Générer un nom déterministe pour chaque utilisateur
function generateWalletName(userId) {
  return `user-${userId}-wallet`;
}

// Trouver ou créer le wallet d'un utilisateur
async function getOrCreateUserWallet(userId) {
  // 1. Vérifier si l'utilisateur possède déjà un wallet dans PostgreSQL
  const existingQuery = `
    SELECT id, user_id, wallet_name, created_at
    FROM wallets
    WHERE user_id = $1
  `;

  const { rows } = await pool.query(existingQuery, [userId]);

  if (rows.length > 0) {
    const wallet = rows[0];
    const loadedWallets = await getWallets();

    if (!loadedWallets.includes(wallet.wallet_name)) {
      await loadWallet(wallet.wallet_name);
    }

    return wallet;
  }

  // 2. Générer le nom déterministe du wallet
  const walletName = generateWalletName(userId);

  // 3. Vérifier les wallets actuellement chargés
  const loadedWallets = await getWallets();

  if (loadedWallets.includes(walletName)) {
    // Le wallet existe déjà et est chargé.
  } else {
    // 4. Vérifier les wallets présents sur le disque
    const directory = await listWalletDir();

    const walletExistsOnDisk = directory.wallets.some(
      (wallet) => wallet.name === walletName
    );

    if (walletExistsOnDisk) {
      // Le wallet existe sur le disque, mais n'est pas chargé.
      await loadWallet(walletName);
    } else {
      // Le wallet n'existe pas : nous pouvons le créer.
      await createWallet(walletName);
    }
  }

  // 5. Enregistrer l'association dans PostgreSQL
  const insertQuery = `
    INSERT INTO wallets (user_id, wallet_name)
    VALUES ($1, $2)
    RETURNING id, user_id, wallet_name, created_at
  `;

  const { rows: insertedRows } = await pool.query(
    insertQuery,
    [userId, walletName]
  );

  return insertedRows[0];
}

module.exports = {
  getOrCreateUserWallet,
};
