require("dotenv").config({
  path: require("node:path").resolve(__dirname, "../../.env"),
});

const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,

  // Paramètres de gestion des connexions
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

console.log("Type du mot de passe dans Pool :", typeof pool.options.password);
console.log("Mot de passe présent dans Pool :", Boolean(pool.options.password));

// Gérer les erreurs inattendues du pool
pool.on("error", (error) => {
  console.error(
    "Erreur inattendue dans le pool PostgreSQL :",
    error.message
  );
});

module.exports = pool;
