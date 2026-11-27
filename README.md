# Bitgram

Bitgram est un projet éducatif d'ingénierie logicielle qui démontre l'intégration de Bitcoin Core avec une interface de messagerie (Telegram) sur le réseau Regtest.

> **⚠️ Avertissement important :** Ce projet est destiné uniquement à l'éducation et au développement local. Toutes les opérations blockchain sont confinées à Bitcoin Core Regtest. Ce n'est pas un wallet de production ou un service financier d'actifs réels. Ne connectez jamais ce projet à Bitcoin Mainnet ou avec de vrais fonds.

## Vue d'ensemble

Bitgram explore comment un backend peut coordonner :
- Les enregistrements d'utilisateurs
- Les wallets de test par utilisateur
- L'interface RPC locale de Bitcoin Core
- Une interface conversationnelle via un bot Telegram

## Architecture

```
Utilisateur Telegram
     |
     v
Bot Telegram (telegram-bot/)
     |
     v
API Express (node-backend/)
     |
     +--------------------+
     |                    |
     v                    v
PostgreSQL           Bitcoin Core RPC
(données application)   (Regtest uniquement)
```

## Composants du projet

### 📦 Backend API (`node-backend/`)

Backend Node.js/Express qui fournit :
- API REST pour la gestion des wallets Bitcoin
- Interface avec Bitcoin Core via RPC
- Base de données PostgreSQL pour les utilisateurs
- Authentification par API key
- Mining worker automatique

**Documentation :** Voir [node-backend/README.md](node-backend/README.md)

### 🤖 Bot Telegram (`telegram-bot/`)

Bot Telegram avec interface de type USSD qui permet :
- Enregistrement d'utilisateurs et création de wallets
- Consultation du solde
- Génération d'adresses de réception
- Envoi de Bitcoin (workflow multi-étapes)
- Menu interactif simple

**Documentation :** Voir [telegram-bot/README.md](telegram-bot/README.md)

## Prérequis

- Node.js (CommonJS)
- PostgreSQL 16
- Bitcoin Core 32.1.0
- Un compte Telegram avec un bot créé via @BotFather

## Installation rapide

### 1. Configuration de Bitcoin Core

1. Installer Bitcoin Core 32.1.0
2. Configurer Bitcoin Core pour fonctionner en mode Regtest
3. Créer un fichier `bitcoin.conf` à la racine du projet avec la configuration suivante :

```ini
# Mode réseau
regtest=1

# Activer le serveur RPC
server=1

# Frais de secours
fallbackfee=0.0002

# Répertoire de données
datadir=/bitcoin-lab/data

# Configuration spécifique au réseau Regtest
[regtest]

# Autoriser uniquement les connexions locales
rpcbind=127.0.0.1
rpcallowip=127.0.0.1

# Port RPC
rpcport=184.43

# Port réseau
port=18444
```

**Note :** Le fichier `bitcoin.conf` est dans `.gitignore` car il contient des chemins spécifiques à votre environnement. Vous devez le créer localement.

### 2. Configuration de PostgreSQL

1. Créer la base de données `bitcoin_lab`
2. Créer le rôle d'application `bitcoin_app`
3. Exécuter le schéma depuis `node-backend/src/database/schema.sql`

### 3. Installation du Backend

```bash
cd node-backend
npm install
cp .env.example .env
# Éditer .env avec vos configurations
npm start
```

L'API sera disponible sur `http://127.0.0.1:3000`

### 4. Installation du Bot Telegram

```bash
cd telegram-bot
npm install
cp .env.example .env
# Éditer .env avec votre token bot et la clé API
npm start
```

## Variables d'environnement

### Backend (`node-backend/.env`)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - Configuration PostgreSQL
- `BITCOIN_RPC_HOST`, `BITCOIN_RPC_PORT`, `BITCOIN_RPC_USER`, `BITCOIN_RPC_PASSWORD` - Configuration Bitcoin Core RPC
- `BITCOIN_DATADIR` - Répertoire de données Bitcoin Core
- `API_KEY` - Clé API pour l'authentification du bot

### Bot (`telegram-bot/.env`)
- `TELEGRAM_BOT_TOKEN` - Token du bot Telegram (obtenu via @BotFather)
- `API_BASE_URL` - URL de l'API backend
- `API_KEY` - Clé API (doit correspondre à celle du backend)

## Sécurité

- L'API backend est protégée par une API key
- Toutes les opérations sont confinées à Regtest
- Les fichiers `.env` contiennent des secrets et ne doivent jamais être commités
- Le cookie Bitcoin Core contient des informations d'authentification sensibles
- Le token du bot Telegram doit être gardé privé

## Stack technologique

| Composant | Choix |
|-----------|-------|
| Runtime | Node.js, CommonJS |
| Framework backend | Express |
| Base de données | PostgreSQL 16 |
| Nœud blockchain | Bitcoin Core 32.1.0 |
| Réseau Bitcoin | Regtest uniquement |
| Interface | Telegram Bot API |

## Documentation pour les agents IA

- **Backend :** [node-backend/AGENT.md](node-backend/AGENT.md)
- **Bot :** [telegram-bot/AGENT.md](telegram-bot/AGENT.md)

Ces fichiers contiennent des directives spécifiques pour les agents IA travaillant sur le projet.

## Notes importantes

- Ce projet est destiné uniquement à l'éducation et au développement local
- Ne connectez jamais ce projet à Bitcoin Mainnet, des fonds réels ou des transferts d'actifs réels
- Tout développement blockchain doit rester confiné à Regtest
- Les données Bitcoin Core dans le dossier `data/` ne doivent pas être commitées

