const express = require("express");

const {
  mineBlockController,
} = require("../controllers/mining.controller");

const router = express.Router();

// Déclencher le minage de blocs
router.post("/mine", mineBlockController);

module.exports = router;
