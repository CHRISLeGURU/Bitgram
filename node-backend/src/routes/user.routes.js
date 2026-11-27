const express = require("express");

const {
  registerUser,
  getUser,
  registerUserWithProvider,
  getUserByProvider,
} = require("../controllers/user.controller");

const router = express.Router();

// =========================================
// Provider-neutral routes
// =========================================

// Enregistrer un utilisateur avec provider et external_id
router.post("/register", registerUserWithProvider);

// Récupérer un utilisateur par provider et external_id
router.get("/provider/:provider/:externalId", getUserByProvider);

// =========================================
// LEGACY WhatsApp-specific routes
// Kept for backward compatibility
// =========================================

// Enregistrer un utilisateur (WhatsApp)
router.post("/", registerUser);

// Récupérer un utilisateur par son identifiant WhatsApp
router.get("/:whatsappId", getUser);

module.exports = router;
