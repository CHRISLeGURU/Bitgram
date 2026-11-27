const fs = require("node:fs");

const RPC_URL = "http://127.0.0.1:18443";
const COOKIE_PATH =
  "/home/chris/bitcoin-lab/data/regtest/.cookie";

// Fonction RPC réutilisable

// Fonction RPC réutilisable
async function rpc(method, params = [], wallet = null) {
  const cookie = fs.readFileSync(COOKIE_PATH, "utf8").trim();
  const auth = Buffer.from(cookie).toString("base64");

  const endpoint = wallet
    ? `${RPC_URL}/wallet/${encodeURIComponent(wallet)}`
    : RPC_URL;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      jsonrpc: "1.0",
      id: "bitcoin-lab-api",
      method,
      params,
    }),
  });

  // Lire le corps de la réponse, même en cas d'erreur HTTP
  const responseText = await response.text();

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Bitcoin Core HTTP error: ${response.status}. Réponse non JSON: ${responseText}`
    );
  }

  // Récupérer la véritable erreur RPC
  if (data.error) {
    const error = new Error(
      `Bitcoin Core RPC error ${data.error.code}: ${data.error.message}`
    );

    error.rpcCode = data.error.code;
    error.httpStatus = response.status;

    throw error;
  }

  // Vérifier les autres erreurs HTTP
  if (!response.ok) {
    throw new Error(`Bitcoin Core HTTP error: ${response.status}`);
  }

  return data.result;
}


// Récupérer les informations de la blockchain
async function getBlockchainInfo() {
  return rpc("getblockchaininfo");
}

// Récupérer les wallets chargés
async function getWallets() {
  return rpc("listwallets");
}

// Récupérer les wallets présents sur le disque
async function listWalletDir() {
  return rpc("listwalletdir");
}

// Créer un nouveau wallet Bitcoin Core
async function createWallet(walletName) {
  return rpc("createwallet", [walletName]);
}

// Charger un wallet Bitcoin Core existant
async function loadWallet(walletName) {
  return rpc("loadwallet", [walletName]);
}

// Récupérer le solde d'un wallet
async function getWalletBalance(walletName) {
  return rpc("getbalance", [], walletName);
}

// Générer une nouvelle adresse Bitcoin
async function generateNewAddress(walletName) {
  return rpc("getnewaddress", [], walletName);
}

// Envoyer des bitcoins
async function sendBitcoin(walletName, address, amount) {
  return rpc(
    "sendtoaddress",
    [address, amount, "", "", false, null, null, "unset", null, 1],
    walletName
  );
}

// Miner des blocs (Regtest uniquement)
async function mineBlock(walletName, blocks = 1) {
  const blockchain = await getBlockchainInfo();

  if (blockchain.chain !== "regtest") {
    throw new Error(
      "Le minage est autorisé uniquement sur Regtest."
    );
  }

  const address = await generateNewAddress(walletName);

  return rpc("generatetoaddress", [blocks, address]);
}

// Récupérer les informations de la mempool
async function getMempoolInfo() {
  return rpc("getmempoolinfo");
}



module.exports = {
  rpc,
  getBlockchainInfo,
  getWallets,
  listWalletDir,
  createWallet,
  loadWallet,
  getWalletBalance,
  generateNewAddress,
  sendBitcoin,
  mineBlock,
  getMempoolInfo,
};
