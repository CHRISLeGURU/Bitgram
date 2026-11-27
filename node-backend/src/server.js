
const express = require("express");

const {
  getBlockchainInfo,
} = require("./services/bitcoin.service");

const {
  startMiningWorker,
  stopMiningWorker,
} = require("./workers/mining.worker");

const {
  authenticateApiKey,
} = require("./middleware/auth.middleware");

const walletRoutes = require("./routes/wallet.routes");
const miningRoutes = require("./routes/mining.routes");
const userRoutes = require("./routes/user.routes");

const app = express();
const PORT = 3000;

app.use(express.json());

// Vérifier le fonctionnement de l'API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bitcoin Lab API is running",
  });
});

// Récupérer les informations de la blockchain
app.get("/api/blockchain", async (req, res) => {
  try {
    const blockchainInfo = await getBlockchainInfo();

    res.status(200).json({
      success: true,
      data: blockchainInfo,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de la blockchain :",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Impossible de récupérer les informations de la blockchain.",
    });
  }
});

// Routes de gestion des wallets (protégées par API key)
app.use("/api/wallets", authenticateApiKey, walletRoutes);
app.use("/api/mining", authenticateApiKey, miningRoutes);
app.use("/api/users", authenticateApiKey, userRoutes);

// Démarrer le serveur
const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`API disponible sur http://127.0.0.1:${PORT}`);

  // Démarrer le Mining Worker
  startMiningWorker();
});

// Arrêt propre du serveur et du worker
function shutdown(signal) {
  console.log(`Signal ${signal} reçu. Arrêt en cours...`);

  stopMiningWorker();

  server.close(() => {
    console.log("Serveur Express arrêté.");
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

