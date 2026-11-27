const pool = require("../config/database");

// =========================================
// LEGACY WhatsApp-specific functions
// Kept for backward compatibility
// =========================================

// Rechercher un utilisateur par son identifiant WhatsApp
async function getUserByWhatsAppId(whatsappId) {
  const query = `
    SELECT id, whatsapp_id, phone_number, created_at
    FROM users
    WHERE whatsapp_id = $1
  `;

  const { rows } = await pool.query(query, [whatsappId]);

  return rows[0] || null;
}

// Créer un utilisateur (legacy WhatsApp-specific)
async function createUser(whatsappId, phoneNumber = null) {
  const query = `
    INSERT INTO users (whatsapp_id, phone_number)
    VALUES ($1, $2)
    ON CONFLICT (whatsapp_id)
    DO UPDATE SET
      phone_number = COALESCE(EXCLUDED.phone_number, users.phone_number)
    RETURNING id, whatsapp_id, phone_number, created_at
  `;

  const { rows } = await pool.query(query, [
    whatsappId,
    phoneNumber,
  ]);

  return rows[0];
}

// =========================================
// Provider-neutral functions
// =========================================

// Rechercher un utilisateur par provider et external_id
async function getUserByExternalId(provider, externalId) {
  const query = `
    SELECT u.id, u.phone_number, u.created_at,
           ei.provider, ei.external_id
    FROM users u
    INNER JOIN external_identities ei ON u.id = ei.user_id
    WHERE ei.provider = $1 AND ei.external_id = $2
  `;

  const { rows } = await pool.query(query, [provider, externalId]);

  if (rows.length === 0) {
    return null;
  }

  const user = rows[0];
  return {
    id: user.id,
    phone_number: user.phone_number,
    created_at: user.created_at,
    provider: user.provider,
    external_id: user.external_id,
  };
}

// Créer un utilisateur avec une identité externe (provider-neutral)
async function createUserWithExternalId(provider, externalId, phoneNumber = null) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert user without whatsapp_id (null)
    const userQuery = `
      INSERT INTO users (phone_number)
      VALUES ($1)
      RETURNING id, phone_number, created_at
    `;
    const userResult = await client.query(userQuery, [phoneNumber]);
    const user = userResult.rows[0];

    // Insert external identity
    const identityQuery = `
      INSERT INTO external_identities (user_id, provider, external_id)
      VALUES ($1, $2, $3)
      RETURNING id, provider, external_id, created_at
    `;
    const identityResult = await client.query(identityQuery, [
      user.id,
      provider,
      externalId,
    ]);
    const identity = identityResult.rows[0];

    await client.query('COMMIT');

    return {
      id: user.id,
      phone_number: user.phone_number,
      created_at: user.created_at,
      provider: identity.provider,
      external_id: identity.external_id,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// Créer ou récupérer un utilisateur par provider et external_id (idempotent)
async function getOrCreateUserByExternalId(provider, externalId, phoneNumber = null) {
  // First try to find existing user
  const existing = await getUserByExternalId(provider, externalId);
  if (existing) {
    return existing;
  }

  // If not found, create new user
  return createUserWithExternalId(provider, externalId, phoneNumber);
}

module.exports = {
  // Legacy functions (backward compatibility)
  getUserByWhatsAppId,
  createUser,
  // New provider-neutral functions
  getUserByExternalId,
  createUserWithExternalId,
  getOrCreateUserByExternalId,
};
