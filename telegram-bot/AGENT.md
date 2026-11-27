# Guide pour les Agents IA - Bot Telegram Bitgram

Ce document contient des informations et directives spécifiques pour les agents IA travaillant sur le bot Telegram Bitgram.

## Principes d'ingénierie

### Architecture du bot

Le bot Telegram est un processus Node.js séparé qui communique avec l'API Express via HTTP. Il ne se connecte pas directement à PostgreSQL ou Bitcoin Core.

**Séparation des responsabilités :**
- Le bot gère uniquement l'interface utilisateur et les interactions Telegram
- L'API backend gère la logique métier, PostgreSQL et Bitcoin Core
- Communication via HTTP avec authentification API key

### Gestion de l'état

Le bot utilise une `Map` en mémoire (`userStates`) pour suivre les états de workflow des utilisateurs lors d'opérations multi-étapes (ex: envoi de Bitcoin).

**Règles :**
- L'état est stocké en mémoire et sera perdu au redémarrage du bot
- Nettoyer l'état après l'achèvement ou l'annulation d'un workflow
- Les options du menu (1-4) sont ignorées lorsqu'un workflow est actif
- Utiliser des clés de state cohérentes (ex: `SEND_BITCOIN_WAITING_ADDRESS`)

### Conflits d'écouteurs

**Problème connu :** Les écouteurs `bot.onText` pour les options de menu (1-4) et l'écouteur générique `bot.on('message')` pour les workflows peuvent entrer en conflit.

**Solution :**
- Vérifier d'abord si l'utilisateur est dans un workflow actif dans `bot.on('message')`
- Si workflow actif, traiter la réponse et ignorer les écouteurs de menu
- Les handlers de menu doivent vérifier si l'utilisateur existe avant de traiter

### Version de node-telegram-bot-api

**Version actuelle :** 0.67.0 (CommonJS)

**Pourquoi pas 2.x :**
- La version 2.x est une réécriture complète en TypeScript avec 123+ breaking changes
- Passage obligatoire à ESM (plus de support pour `require()`)
- Changements de signatures de méthodes
- Nécessiterait une réécriture complète du code

**Vulnérabilités :**
- `npm audit` identifie 9 vulnérabilités dans les dépendances indirectes
- Acceptables pour un projet éducatif en Regtest
- Atténuées par API key, environnement contrôlé, absence de fonds réels

## Dette technique connue

### État en mémoire
- L'état du workflow est perdu au redémarrage
- Pour une production, envisager Redis ou une base de données

### SSL désactivé
- `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'` est utilisé en développement
- À désactiver en production

### Validation des inputs
- Validation d'adresse Bitcoin Regtest implémentée côté API
- Validation côté bot pourrait être ajoutée pour feedback utilisateur plus rapide

## Séquence d'implémentation suggérée

Pour ajouter une nouvelle fonctionnalité au bot :

1. **Créer le handler** dans `src/handlers/`
2. **Enregistrer l'écouteur** dans `index.js`
3. **Ajouter l'option de menu** si applicable dans `menu.handler.js`
4. **Mettre à jour l'aide** dans `help.handler.js`
5. **Tester le workflow** multi-étapes si nécessaire
6. **Mettre à jour la documentation** dans `README.md`

## Accord de travail

### Modifications autorisées
- Ajouter de nouveaux handlers et commandes
- Améliorer les messages utilisateur
- Optimiser la gestion de l'état
- Ajouter de la validation côté bot

### Modifications nécessitant approbation
- Changer la version de `node-telegram-bot-api`
- Modifier l'architecture de communication avec l'API
- Changer le format de stockage de l'état
- Ajouter de nouvelles dépendances majeures

### Interdictions
- Ne jamais copier de secrets (token bot, API key) dans le code ou la documentation
- Ne jamais connecter le bot à un environnement mainnet ou avec de vrais fonds
- Ne pas modifier les endpoints API sans coordination avec le backend
- Ne pas désactiver l'authentification API key

## Historique des décisions

### Choix de Telegram vs WhatsApp
Le projet a initialement commencé avec WhatsApp mais a migré vers Telegram pour :
- API plus simple et mieux documentée
- Pas besoin d'approbation business pour les bots
- Communauté plus active et open-source
- Support webhook et polling natifs

### Choix de menu USSD-like
Le bot utilise un menu de type USSD pour :
- Simplicité d'utilisation sur mobile
- Familiarité pour les utilisateurs de services bancaires par SMS
- Structure claire des workflows multi-étapes
- Facilité de navigation

## Commandes disponibles

- `/start` - Message de présentation du projet
- `/help` - Affiche le menu d'aide
- `/status` - Statut du laboratoire Regtest
- `/myWallet` - Ouvrir ou créer votre wallet et afficher le menu principal

## Menu principal

1. **Voir le solde** - Affiche le solde du wallet de l'utilisateur
2. **Générer une adresse** - Génère une nouvelle adresse de réception
3. **Envoyer des bitcoins** - Workflow multi-étapes pour envoyer des bitcoins
4. **Quitter** - Termine la session et retourne au menu principal

## Structure du projet

```
telegram-bot/
├── index.js                    # Point d'entrée du bot
├── package.json
├── .env                        # Configuration privée (token, API key)
├── .env.example                # Template de configuration
├── src/
│   ├── config/
│   │   └── telegram.js         # Configuration du bot (token, API URL)
│   ├── handlers/
│   │   ├── start.handler.js    # Commande /start
│   │   ├── help.handler.js     # Commande /help
│   │   ├── status.handler.js   # Commande /status
│   │   ├── register.handler.js # Commande /myWallet
│   │   └── menu.handler.js     # Options du menu (1-4)
│   └── services/
│       └── api.service.js      # Communication avec l'API backend
```

## Variables d'environnement

- `TELEGRAM_BOT_TOKEN` - Token du bot Telegram (obtenu via @BotFather)
- `API_BASE_URL` - URL de l'API backend (http://127.0.0.1:3000)
- `API_KEY` - Clé API pour l'authentification avec le backend (doit correspondre à celle du backend)

## Notes importantes

- Le bot communique uniquement avec l'API Express locale
- Toutes les opérations de blockchain sont confinées à Bitcoin Core Regtest
- Aucun fonds réel ou opération sur le mainnet
- Le token du bot doit être gardé privé et jamais commité sur Git
- La vérification du certificat SSL est désactivée en mode développement (pour tests uniquement)
- L'état du workflow est stocké en mémoire et sera perdu si le bot redémarre
