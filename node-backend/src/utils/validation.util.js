// Utilitaires de validation pour Bitcoin

/**
 * Valide une adresse Bitcoin pour le réseau Regtest
 * Les adresses Regtest commencent par :
 * - m ou n pour les adresses Legacy (P2PKH)
 * - 2 pour les adresses P2SH (Nested SegWit)
 * - bcrt1 pour les adresses Bech32 (Native SegWit)
 *
 * @param {string} address - L'adresse Bitcoin à valider
 * @returns {boolean} - true si l'adresse est valide pour Regtest
 */
function isValidRegtestAddress(address) {
  if (!address || typeof address !== 'string') {
    return false;
  }

  const addressLower = address.toLowerCase();

  // Vérifier les préfixes Regtest
  const regtestPrefixes = ['m', 'n', '2', 'bcrt1'];

  return regtestPrefixes.some(prefix => addressLower.startsWith(prefix));
}

/**
 * Valide une adresse Bitcoin (format général)
 * Cette fonction vérifie uniquement le format de base
 *
 * @param {string} address - L'adresse Bitcoin à valider
 * @returns {boolean} - true si l'adresse a un format valide
 */
function isValidBitcoinAddress(address) {
  if (!address || typeof address !== 'string') {
    return false;
  }

  // Longueur minimale et maximale d'une adresse Bitcoin
  if (address.length < 26 || address.length > 90) {
    return false;
  }

  // Caractères valides pour les adresses Bitcoin (Base58 et Bech32)
  const base58Chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const bech32Chars = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';

  // Vérifier si c'est une adresse Bech32 (commence par bc1 ou bcrt1)
  if (address.toLowerCase().startsWith('bc1') || address.toLowerCase().startsWith('bcrt1')) {
    for (const char of address) {
      if (!bech32Chars.includes(char.toLowerCase())) {
        return false;
      }
    }
    return true;
  }

  // Sinon, vérifier si c'est une adresse Base58
  for (const char of address) {
    if (!base58Chars.includes(char)) {
      return false;
    }
  }

  return true;
}

module.exports = {
  isValidRegtestAddress,
  isValidBitcoinAddress,
};
