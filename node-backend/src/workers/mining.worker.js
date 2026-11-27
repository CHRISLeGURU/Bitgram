
const {
  getMempoolInfo,
  getWallets,
  loadWallet,
  mineBlock,
} = require("../services/bitcoin.service");

const MINING_INTERVAL = 60 * 1000;
const MINING_WALLET = "lab-wallet";

let miningInProgress = false;
let workerTimer = null;
let workerRunning = false;
let workerStarting = false;

// Vérifier que le wallet de minage est chargé
async function ensureMiningWalletLoaded() {
  const wallets = await getWallets();

  if (wallets.includes(MINING_WALLET)) {
    console.log(`Wallet ${MINING_WALLET} déjà chargé.`);
    return;
  }

  console.log(`Chargement du wallet ${MINING_WALLET}...`);

  await loadWallet(MINING_WALLET);

  console.log(`Wallet ${MINING_WALLET} chargé avec succès.`);
}

// Exécuter un cycle de vérification et de minage
async function runMiningCycle() {
  if (miningInProgress || !workerRunning) {
    return;
  }

  miningInProgress = true;

  try {
    const mempool = await getMempoolInfo();

    if (mempool.size === 0) {
      console.log("Mempool vide. Aucun minage nécessaire.");
      return;
    }

    console.log(
      `${mempool.size} transaction(s) en attente. Minage en cours...`
    );

    const blockHashes = await mineBlock(MINING_WALLET, 1);

    console.log("Bloc généré :", blockHashes[0]);

  } catch (error) {
    console.error("Erreur du Mining Worker :", error.message);

  } finally {
    miningInProgress = false;
  }
}

// Programmer le prochain cycle après la fin du précédent
async function scheduleNextCycle() {
  if (!workerRunning) {
    return;
  }

  await runMiningCycle();

  if (workerRunning) {
    workerTimer = setTimeout(scheduleNextCycle, MINING_INTERVAL);
  }
}

// Démarrer le worker
async function startMiningWorker() {
  if (workerRunning || workerStarting) {
    return;
  }

  workerStarting = true;

  try {
    await ensureMiningWalletLoaded();

    workerRunning = true;

    console.log("Mining Worker démarré.");

    workerTimer = setTimeout(scheduleNextCycle, MINING_INTERVAL);

  } catch (error) {
    console.error(
      "Impossible de démarrer le Mining Worker :",
      error.message
    );

  } finally {
    workerStarting = false;
  }
}

// Arrêter le worker
function stopMiningWorker() {
  workerRunning = false;

  if (workerTimer) {
    clearTimeout(workerTimer);
    workerTimer = null;
  }

  console.log("Mining Worker arrêté.");
}

module.exports = {
  startMiningWorker,
  stopMiningWorker,
};

