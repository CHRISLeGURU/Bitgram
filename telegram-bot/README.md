# Bot Telegram Bitgram

Interface de bot Telegram pour le projet éducatif Bitgram avec menu de gestion de wallet de type USSD.

## Configuration

1. Installer les dépendances :
```bash
npm install
```

2. Créer un fichier `.env` :
```bash
cp .env.example .env
```

3. Éditer `.env` et ajouter votre token de bot Telegram et la clé API :
```
TELEGRAM_BOT_TOKEN=votre_token_ici
API_BASE_URL=http://127.0.0.1:3000
API_KEY=votre_cle_api_secrete_ici
```

**Important :** La clé API doit être identique à celle configurée dans le backend. Pour générer une clé sécurisée :
```bash
openssl rand -base64 32
```

## Lancement du bot

```bash
npm start
```

## Notes de sécurité

### Version de node-telegram-bot-api

Ce projet utilise délibérément la version `0.67.0` de `node-telegram-bot-api` au lieu de la version `2.4.1` (la plus récente).

**Raison :**
La version 2.x est une réécriture complète en TypeScript avec plus de 123 breaking changes majeurs, notamment :
- Passage obligatoire à ESM (plus de support pour `require()`)
- Changements de signatures de méthodes
- Restructuration des types

Ces changements nécessiteraient une réécriture complète du code du bot. Pour un projet éducatif en environnement Regtest (pas de production, pas de vrais fonds), les vulnérabilités de sécurité dans les dépendances indirectes de la version 0.67.0 sont considérées comme acceptables.

Les vulnérabilités identifiées par `npm audit` sont dans des dépendances indirectes (`request`, `form-data`, `qs`, `tough-cookie`) et sont principalement des risques DoS et injection, atténués par :
- L'utilisation d'une API key pour l'authentification
- L'environnement contrôlé (Regtest uniquement)
- L'absence de données sensibles ou de fonds réels

Une migration vers la version 2.x pourra être envisagée à l'avenir si nécessaire.



Le bot est un processus Node.js séparé qui communique avec l'API Express via HTTP. Il ne se connecte pas directement à PostgreSQL ou Bitcoin Core.

### Structure

```
telegram-bot/
├── index.js                    # Point d'entrée du bot
├── package.json
├── .env                        # Configuration privée
├── .env.example
└── src/
    ├── config/
    │   └── telegram.js         # Configuration du bot
    ├── handlers/
    │   ├── start.handler.js    # Commande /start
    │   ├── help.handler.js     # Commande /help
    │   ├── status.handler.js   # Commande /status
    │   ├── register.handler.js # Commande /myWallet et affichage du menu
    │   └── menu.handler.js     # Handlers des options du menu USSD-like
    └── services/
        └── api.service.js      # Client HTTP pour l'API Express
```

## Commandes disponibles

- `/start` - Message de bienvenue et statut de la blockchain
- `/help` - Afficher le message d'aide
- `/status` - Afficher les informations de la blockchain
- `/myWallet` - Ouvrir ou créer votre wallet et afficher le menu principal

## Système de menu de type USSD

Après un enregistrement réussi via `/myWallet`, les utilisateurs se voient présenter un menu d'options :

```
MENU PRINCIPAL
1. Vérifier mon solde
2. Générer une nouvelle adresse
3. Envoyer des bitcoins
4. Quitter

Répondez avec le chiffre de votre choix (1-4)
```

### Options du menu

**Option 1 - Vérifier le solde**
- Affiche le solde BTC actuel de votre wallet
- Retourne au menu principal après avoir affiché le solde

**Option 2 - Générer une nouvelle adresse**
- Génère une nouvelle adresse Bitcoin pour recevoir des fonds
- Affiche l'adresse dans un format clair
- Retourne au menu principal après la génération

**Option 3 - Envoyer des bitcoins (Workflow multi-étapes)**
- Étape 1 : Entrer l'adresse de destination Bitcoin
- Étape 2 : Entrer le montant en BTC
- Étape 3 : Confirmer la transaction (1 = Confirmer, 2 = Annuler)
- Après confirmation, la transaction est envoyée et le TXID est affiché
- Retourne au menu principal après achèvement ou annulation

**Option 4 - Quitter**
- Quitte le système de menu
- Utilisez `/myWallet` pour revenir au menu

## Gestion de l'état du workflow

Le bot utilise une Map en mémoire pour suivre les états de workflow des utilisateurs pour les opérations multi-étapes comme l'envoi de Bitcoin. Cela garantit que :
- Les options du menu (1-4) sont ignorées lorsqu'un utilisateur est dans un workflow actif
- Les réponses du workflow sont correctement acheminées au handler approprié
- L'état est automatiquement nettoyé après l'achèvement ou l'annulation du workflow

## Notes importantes

- Ce bot communique uniquement avec l'API Express locale
- Toutes les opérations de blockchain sont confinées à Bitcoin Core Regtest
- Aucun fonds réel ou opération sur le mainnet
- Le token du bot doit être gardé privé et jamais commité sur Git
- La vérification du certificat SSL est désactivée en mode développement (pour tests uniquement)
- L'état du workflow est stocké en mémoire et sera perdu si le bot redémarre
