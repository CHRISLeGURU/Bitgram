// Middleware d'authentification API Key
// Vérifie que la requête contient une API key valide dans le header X-API-Key

function authenticateApiKey(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  const validApiKey = process.env.API_KEY;

  // Si API_KEY n'est pas configuré en développement, autoriser les requêtes
  // (pour faciliter le développement local)
  if (!validApiKey) {
    console.warn('⚠️  API_KEY non configurée. Authentification désactivée (mode développement).');
    return next();
  }

  // Vérifier que la clé est présente
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      message: 'API key manquante. Header X-API-Key requis.',
    });
  }

  // Vérifier que la clé correspond
  if (apiKey !== validApiKey) {
    return res.status(401).json({
      success: false,
      message: 'API key invalide.',
    });
  }

  // Clé valide, continuer
  next();
}

module.exports = {
  authenticateApiKey,
};
