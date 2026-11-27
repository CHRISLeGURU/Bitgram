# Bitgram --- API Backend

Backend Node.js/Express pour le projet éducatif Bitgram avec support de Bitcoin Core en mode Regtest.

> **Statut du projet :** laboratoire de développement local. Tout développement
> et test liés à Bitcoin doit rester sur **Bitcoin Core Regtest**, avec des
> données de test/simulées uniquement. Ce dépôt n'est pas un wallet de production
> ou un service financier d'actifs réels.

------------------------------------------------------------------------

## Vue d'ensemble

Bitgram est un projet éducatif d'ingénierie logicielle construit autour
d'un nœud Bitcoin Core local en `regtest`, d'un backend Node.js/Express
et d'une base de données PostgreSQL.

Le projet explore comment un backend peut coordonner les enregistrements
d'utilisateurs, les enregistrements de wallets de test par utilisateur,
l'interface RPC locale de Bitcoin Core, et une interface conversationnelle
via un bot Telegram.

## Architecture

``` text
Utilisateur Telegram
     |
     v
Bot Telegram (implémenté)
     |
     v
Handlers de conversation / services bot (implémentés)
     |
     v
API Express (existante)
     |
     +--------------------+
     |                    |
     v                    v
PostgreSQL           Bitcoin Core RPC
(données application)   (Regtest uniquement)
```

Le bot Telegram est un processus Node.js séparé et un répertoire
d'application distinct. Il communique avec l'API Express via HTTP.
Il ne se connecte pas directement à PostgreSQL ou Bitcoin Core.

Cette séparation permet à l'API d'être testée indépendamment et laisse
de la place pour une autre interface à l'avenir sans réécrire les services
backend.

## Stack technologique

  Composant            Choix actuel
  -------------------- ------------------------------------------
  Système d'exploitation Ubuntu 24.04
  Runtime              Node.js, CommonJS
  Framework backend    Express
  Base de données      PostgreSQL 16
  Nœud blockchain      Bitcoin Core 32.1.0
  Réseau Bitcoin       `regtest` uniquement
  Interface Telegram   Implémentée avec menu USSD-like

## Installation et configuration

### Prérequis

- Node.js (CommonJS)
- PostgreSQL 16
- Bitcoin Core 32.1.0

### Configuration de Bitcoin Core

1. Installer Bitcoin Core 32.1.0
2. Configurer Bitcoin Core pour fonctionner en mode Regtest
3. Définir le répertoire de données : `/bitcoin-lab/data`
4. Activer le RPC sur `http://127.0.0.1:18443`
5. Le cookie Regtest sera disponible à : `/bitcoin-lab/data/regtest/.cookie`

### Configuration de PostgreSQL

1. Créer la base de données `bitcoin_lab`
2. Créer le rôle d'application `bitcoin_app`
3. Exécuter le schéma depuis `src/database/schema.sql`

### Configuration du backend

1. Cloner le dépôt
2. Naviguer vers `node-backend`
3. Installer les dépendances :
```bash
npm install
```

4. Créer un fichier `.env` :
```bash
cp .env.example .env
```

5. Éditer `.env` et ajouter vos configurations :
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bitcoin_lab
DB_USER=bitcoin_app
DB_PASSWORD=votre_mot_de_passe
BITCOIN_RPC_HOST=127.0.0.1
BITCOIN_RPC_PORT=18443
BITCOIN_RPC_USER=votre_utilisateur_rpc
BITCOIN_RPC_PASSWORD=votre_mot_de_passe_rpc
BITCOIN_DATADIR=bitcoin-lab/data
API_KEY=votre_cle_api_secrete_ici
```

**Note :** Pour générer une clé API sécurisée, vous pouvez utiliser :
```bash
openssl rand -base64 32
```

6. Démarrer le serveur :
```bash
npm start
```

L'API sera disponible sur `http://127.0.0.1:3000`

## Structure du dépôt

``` text
node-backend/
├── index.js
├── package.json
├── package-lock.json
├── .env                  # privé ; ne pas commit
├── .gitignore
├── node_modules/
└── src/
    ├── config/
    │   └── database.js
    ├── controllers/
    │   ├── wallet.controller.js
    │   ├── mining.controller.js
    │   └── user.controller.js
    ├── database/
    │   └── schema.sql
    ├── middleware/
    ├── routes/
    │   ├── wallet.routes.js
    │   ├── mining.routes.js
    │   └── user.routes.js
    ├── server.js
    ├── services/
    │   ├── bitcoin.service.js
    │   ├── user.service.js
    │   └── wallet.service.js
    └── workers/
        └── mining.worker.js
```

## Endpoints API

  -----------------------------------------------------------------------
  Endpoint                            Objectif
  ----------------------------------- -----------------------------------
  `GET /api/health`                   Vérification de santé de l'API

  `GET /api/blockchain`               Informations de la blockchain

  `GET /api/wallets`                  Lister tous les wallets chargés

  `GET /api/wallets/:name/balance`    Obtenir le solde d'un wallet spécifique

  `POST /api/wallets/:name/addresses` Générer une nouvelle adresse pour un wallet

  `POST /api/wallets/transactions/send` Envoyer des bitcoins depuis un wallet

  `POST /api/mining/mine`             Opération de minage Regtest

  `POST /api/users`                   Enregistrer ou récupérer un utilisateur et
                                      assurer une association wallet de test
                                      (hérité spécifique WhatsApp)

  `GET /api/users/:whatsappId`        Récupérer un utilisateur utilisant le
                                      paramètre de route d'ID externe existant
                                      (hérité spécifique WhatsApp)

  `POST /api/users/register`         Enregistrer ou récupérer un utilisateur avec
                                      identité neutre par provider
                                      (supporte 'whatsapp' et 'telegram')

  `GET /api/users/provider/:provider/:externalId` Récupérer un utilisateur par
                                      provider et ID externe (identité neutre)
  -----------------------------------------------------------------------

## Schéma de base de données

La base de données est nommée `bitcoin_lab`. Le rôle application est
`bitcoin_app`.

### Tables

**users**
- `id` (integer, primary key)
- `whatsapp_id` (varchar, unique, nullable) - hérité pour compatibilité
- `phone_number` (varchar)
- `created_at` (timestamp)

**external_identities**
- `id` (integer, primary key)
- `user_id` (integer, foreign key vers users)
- `provider` (varchar) - ex: 'whatsapp', 'telegram'
- `external_id` (varchar) - ID externe du provider
- `created_at` (timestamp)

**wallets**
- `id` (integer, primary key)
- `user_id` (integer, foreign key unique vers users)
- `wallet_name` (varchar, unique)
- `created_at` (timestamp)

**transactions**
- `id` (integer, primary key)
- `wallet_id` (integer, foreign key vers wallets)
- `txid` (varchar, unique)
- `destination_address` (varchar)
- `amount` (NUMERIC(20,8))
- `status` (varchar) - `pending`, `confirmed`, `failed`
- `created_at` (timestamp)

## Services backend

### Service Bitcoin

`src/services/bitcoin.service.js` communique avec Bitcoin Core via
son interface RPC locale en utilisant l'authentification par cookie.

Fonctionnalités :
- Lire les informations de la blockchain
- Lister les wallets chargés et les répertoires de wallets
- Créer et charger des wallets
- Lire le solde d'un wallet
- Générer une nouvelle adresse
- Envoyer une transaction dans l'environnement de test local
- Miner des blocs en Regtest
- Lire les informations de la mempool

Un garde de sécurité dans la méthode de minage refuse de miner hors de Regtest.

### Service utilisateur

`src/services/user.service.js` fournit :
- `getUserByWhatsAppId` - hérité
- `createUser`
- `getOrCreateUserByExternalId` - identité neutre par provider
- `getUserByExternalId` - identité neutre par provider

### Service wallet

`src/services/wallet.service.js` fournit :
- `getOrCreateUserWallet(userId)`

Il utilise un nom de wallet de test déterministe sous la forme
`user-${userId}-wallet`.

### Mining worker

`src/workers/mining.worker.js` s'exécute périodiquement (toutes les 60 secondes)
et vérifie si la mempool contient des transactions avant de demander le minage
au wallet de test `lab-wallet`.

Le worker inclut une fonction `ensureMiningWalletLoaded()` qui vérifie
automatiquement si `lab-wallet` est chargé dans Bitcoin Core et le charge si
nécessaire avant de démarrer le processus de surveillance.

## Bot Telegram

Le bot Telegram est un composant séparé situé dans le répertoire `telegram-bot/`.
Il communique avec l'API Express via HTTP et ne se connecte pas directement
à PostgreSQL ou Bitcoin Core.

Pour plus d'informations sur le bot Telegram, consultez le README dans le répertoire
`telegram-bot/`.

## Notes importantes

- Ce projet est destiné uniquement à l'éducation et au développement local
- Ne connectez jamais ce projet à Bitcoin Mainnet, des fonds réels ou des transferts d'actifs réels
- Les fichiers `.env` contiennent des secrets et ne doivent jamais être commités
- Le cookie Bitcoin Core contient des informations d'authentification sensibles
- Le token du bot Telegram doit être gardé privé
- Tout développement blockchain doit rester confiné à Regtest

## Pour les agents IA

Pour les instructions spécifiques aux agents IA travaillant sur ce projet,
consultez le fichier `AGENT.md` dans ce répertoire.

