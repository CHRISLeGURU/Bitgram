# Bitgram --- Guide pour Agents IA

> **Objectif du document :** fournir des instructions spécifiques aux agents IA
> travaillant sur ce projet via Cursor ou Windsurf.
>
> **Statut du projet :** laboratoire de développement local. Tout développement
> et test liés à Bitcoin doit rester sur **Bitcoin Core Regtest**, avec des
> données de test/simulées uniquement.

------------------------------------------------------------------------

## Principes d'ingénierie et contraintes

Tous les agents IA contribuant au projet doivent suivre ces principes :

1.  **Inspecter avant d'éditer.** Lisez l'implémentation existante et
    l'état Git actuel avant de proposer des changements.
2.  **Ne supposez pas que le dépôt correspond exactement à ce document.** Ce
    README enregistre le dernier état connu du projet ; vérifiez les fichiers et les tests.
3.  **Préservez les fonctionnalités existantes.** Évitez de réécrire les services
    qui fonctionnent juste pour les adapter à une nouvelle structure de dossiers.
4.  **Gardez les couches séparées.** Les handlers Telegram appellent les services bot ;
    les services bot appellent l'API Express ; le backend possède la logique métier.
5.  **Évitez les changements de base de données destructifs.** Proposez des migrations et
    expliquez la compatibilité avant de changer le schéma.
6.  **Gardez les secrets privés.** N'imprimez jamais, ne demandezz jamais, ne committez jamais
    ou ne placez jamais des tokens, mots de passe, contenus de cookie RPC ou valeurs `.env`
    dans la documentation.
7.  **Appliquez le comportement Regtest uniquement.** N'ajoutez pas de support Mainnet ou
    d'opérations d'actifs réels.
8.  **Préférez des changements petits et révisables.** Expliquez le but et l'impact
    de chaque changement.
9.  **Ajoutez des tests pour les nouveaux comportements.** Utilisez des réponses API simulées
    ou des fixtures Regtest locales si possible.
10. **N'inventez pas de travail terminé.** Étiquetez clairement les fonctionnalités comme
    implémentées, testées, proposées ou en attente.
11. **Gardez les détails spécifiques à Telegram hors du modèle de domaine backend.**
    Utilisez une abstraction d'identité externe/provider générique si le projet
    a besoin de plus d'une interface à l'avenir.
12. **Validez les termes de Mini App et bot Telegram avant d'ajouter
    des fonctionnalités dépendantes de la plateforme.**

## Dette technique connue et questions à résoudre

Ces éléments doivent être révisés plutôt que "corrigés" silencieusement :

-   Les routes legacy WhatsApp (`POST /api/users`, `GET /api/users/:whatsappId`) sont conservées
    pour compatibilité arrière mais ne sont plus utilisées par le bot Telegram actuel.
-   Les routes provider-neutral (`POST /api/users/register`, `GET /api/users/provider/:provider/:externalId`)
    sont implémentées et utilisées par le bot Telegram.
-   L'authentification API key est implémentée via `auth.middleware.js` et appliquée sur
    les routes sensibles (`/api/wallets`, `/api/mining`, `/api/users`).
-   La validation d'adresses Bitcoin Regtest est implémentée dans `validation.util.js`
    et appliquée dans `sendBitcoinController`.
-   Le bot Telegram est implémenté avec un menu USSD-like complet et communique
    avec l'API backend via HTTP avec authentification API key.
-   Les routes wallet et transaction existantes doivent être inspectées pour
    établir leur comportement exact et la couverture de tests.
-   Le suivi de confirmation de transaction a été précédemment identifié comme
    une fonctionnalité à reporter.
-   Le cycle de vie actuel, le comportement d'arrêt et la gestion d'erreur du
    mining worker doivent être vérifiés.

## Séquence d'intégration et d'implémentation suggérée

### Phase A --- Reconnaissance du dépôt

-   Inspectez l'arborescence du dépôt et `package.json`.
-   Lisez les routes API, contrôleurs et services existants.
-   Inspectez `schema.sql` et l'état actuel des migrations de base de données.
-   Exécutez les tests existants et les vérifications de santé si disponibles.
-   Confirmez que Bitcoin Core fonctionne en Regtest.
-   Signalez les divergences entre le dépôt et ce document avant d'éditer.

### Phase B --- Conception de l'identité

-   Décidez comment représenter un utilisateur d'application indépendamment de
    WhatsApp ou Telegram.
-   Considérez une table d'identités externes ou une équivalence de mapping neutre par provider.
-   Définissez les règles d'unicité et de liaison.
-   Préparez un plan de migration non destructif.
-   Ne migrez pas tant que le plan n'est pas révisé.

### Phase C --- Fondation du bot Telegram (✓ TERMINÉ)

-   ✓ Application Node.js `telegram-bot` séparée créée
-   ✓ Configuration de token basée sur l'environnement sans exposer le token
-   ✓ Handlers `/start`, `/help`, `/status`, `/myWallet` implémentés
-   ✓ Polling local configuré
-   À faire : Ajouter des tests pour la gestion des commandes et les cas d'erreur

### Phase D --- Intégration API (✓ TERMINÉ)

-   ✓ Client HTTP implémenté dans `api.service.js`
-   ✓ Communication avec l'API Express locale uniquement
-   ✓ Gestion des timeouts API et réponses invalides
-   ✓ Séparation des responses orientées utilisateur de la logique HTTP
-   ✓ Authentification API key implémentée

### Phase E --- Workflows de bac à sable (✓ TERMINÉ)

-   ✓ Interactions de profil (solde, génération d'adresse)
-   ✓ Workflow d'envoi de Bitcoin multi-étapes
-   ✓ Toutes les opérations blockchain confinées à Regtest
-   ✓ Validation d'adresse Regtest implémentée
-   À faire : Tests automatisés des flux

## Accord de travail pour les agents d'ingénierie IA

Avant de faire des changements, chaque agent doit fournir :

1.  Un court résumé de ce qu'il a inspecté.
2.  Les fichiers exacts qu'il compte modifier.
3.  La raison de chaque changement.
4.  Toute implication de compatibilité de schéma/API.
5.  Les tests qu'il va exécuter.

Après avoir fait des changements, il doit rapporter :

-   Fichiers créés ou modifiés.
-   Comportement implémenté.
-   Tests exécutés et leurs résultats réels.
-   Limitations connues ou travail de suivi.

Les agents ne doivent pas faire de changements architecturaux larges, renommer des colonnes
de base de données, ajouter de nouvelles dépendances ou modifier la configuration Bitcoin Core
sans expliquer le besoin et obtenir l'approbation du propriétaire du projet.

------------------------------------------------------------------------

## Historique de la décision WhatsApp vers Telegram

### Pourquoi WhatsApp a été exploré

La première option d'interface conversationnelle était l'API Cloud Business WhatsApp.
Une application Meta a été créée pour les tests, et un message de template
`hello_world` de base a été tenté en utilisant le numéro de test.

### Ce qui s'est passé

Le statut du webhook a rapporté :

-   Code d'erreur : `131031`
-   Titre : `Business Account locked`
-   Détails : `Business account has been locked`

Le compte de test a été verrouillé. Le projet n'a pas établi la raison précise.

### Pourquoi le projet a mis WhatsApp de côté

Le blocage immédiat était le compte Business de test verrouillé, qui
empêchait les progrès sur le prototype d'interface. Plutôt que de rendre
le projet dépendant de la résolution de ce problème de compte, le projet a choisi
d'investiguer Telegram.

C'est une décision de direction de projet, pas une preuve que WhatsApp
prohibe catégoriquement toute application liée à la blockchain.

### Contraintes de politique Telegram

Telegram n'est pas une plateforme sans politique. Ses termes officiels pour
les développeurs de bots incluent des règles pour les applications tierces
et les intégrations blockchain.

En particulier, les règles de Mini Apps de Telegram imposent des exigences
spécifiques à TON pour les Mini Apps qui implémentent des fonctionnalités
de cryptomonnaie, y compris les connexions de wallet et certaines fonctionnalités
liées aux crypto. Cela crée une contrainte significative pour une Mini App
orientée Bitcoin.

Un bot de chat classique et une Mini App Telegram ne sont pas la même chose.
Le projet implemente un **bot Telegram classique **, pas une Mini App.
L'applicabilité précise des règles de plateforme à un cas d'utilisation de bot
particulier doit être revue contre les termes officiels actuels avant toute
publication publique. Les termes placent également des responsabilités de sécurité
sur les développeurs gérant des actifs financiers et permettent à Telegram de
restreindre l'accès à la plateforme.

Références officielles :

-   API Bot Telegram : https://core.telegram.org/bots/api
-   Mini Apps Telegram : https://core.telegram.org/bots/webapps
-   Termes des développeurs de bots Telegram :
    https://telegram.org/tos/bot-developers

