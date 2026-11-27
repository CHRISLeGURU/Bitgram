const { apiBaseUrl, apiKey } = require('../config/telegram');

// Health check
async function getHealth() {
  try {
    const response = await fetch(`${apiBaseUrl}/api/health`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API health check failed:', error.message);
    throw new Error('Unable to connect to the API');
  }
}

// Get blockchain info
async function getBlockchainInfo() {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/blockchain`, {
      headers,
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch blockchain info:', error.message);
    throw new Error('Unable to fetch blockchain information');
  }
}

// Register or retrieve user
async function registerUser(provider, externalId, phoneNumber = null) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/users/register`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        provider,
        externalId,
        phoneNumber,
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to register user:', error.message);
    throw new Error('Unable to register user');
  }
}

async function getUserByExternalId(provider, externalId) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/users/provider/${provider}/${externalId}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to get user:', error.message);
    throw new Error('Unable to get user');
  }
}

async function getWalletBalance(walletName) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/wallets/${walletName}/balance`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to get wallet balance:', error.message);
    throw new Error('Unable to get wallet balance');
  }
}

async function generateAddress(walletName) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/wallets/${walletName}/addresses`, {
      method: 'POST',
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to generate address:', error.message);
    throw new Error('Unable to generate address');
  }
}

async function sendBitcoin(walletName, address, amount) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }
    const response = await fetch(`${apiBaseUrl}/api/wallets/transactions/send`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        wallet: walletName,
        address,
        amount,
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to send bitcoin:', error.message);
    throw new Error('Unable to send bitcoin');
  }
}

module.exports = {
  getHealth,
  getBlockchainInfo,
  registerUser,
  getUserByExternalId,
  getWalletBalance,
  generateAddress,
  sendBitcoin,
};
