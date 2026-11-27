
const express = require("express");

const {
  listWallets,
  getWalletBalanceController,
  generateAddressController,
  sendBitcoinController,
} = require("../controllers/wallet.controller");

const router = express.Router();

// GET /api/wallets
router.get("/", listWallets);

// GET /api/wallets/:name/balance
router.get("/:name/balance", getWalletBalanceController);

// POST /api/wallets/:name/addresses
router.post("/:name/addresses", generateAddressController);

// POST /api/transactions/send
router.post("/transactions/send", sendBitcoinController);

module.exports = router;
