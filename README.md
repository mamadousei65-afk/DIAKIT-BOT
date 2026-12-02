# DIAKIT-BOT

Bot WhatsApp Node.js basé sur Baileys.

## Prérequis
- Node.js 20 ou supérieur
- npm
- Un numéro WhatsApp à associer comme appareil lié

## Installation
```bash
npm install
cp .env.example .env
```

Renseigner `BOT_NUMBER` dans l'environnement, au format international sans `+` (ex. `223XXXXXXXX`). Ne publiez jamais le fichier `.env`.

## Démarrage
```bash
npm start
```

Le code d'association apparaît dans les journaux. Dans WhatsApp, ouvrir **Appareils connectés > Connecter un appareil > Connecter avec un numéro de téléphone** et saisir le code.

## Hébergement
Le bot doit tourner comme un **processus permanent / worker**, pas comme une fonction serverless. Le dossier `sessionData/` doit être conservé sur un disque persistant ou un volume persistant. Sans cela, le bot demandera régulièrement une nouvelle association.

Une VM Linux gratuite (par exemple une offre cloud Always Free si disponible) est la meilleure option pour un fonctionnement continu. Sur un serveur Ubuntu :
```bash
sudo apt update && sudo apt install -y git nodejs npm
# Cloner le dépôt, puis dans son dossier :
npm install --omit=dev
BOT_NUMBER=223XXXXXXXX npm start
```

Pour un fonctionnement durable, lancer avec un gestionnaire de processus comme `pm2` ou un service systemd. Garder `sessionData/` et `config.json` sur le disque persistant.

## Variables d'environnement
- `BOT_NUMBER` : numéro international sans `+`, utilisé uniquement pour afficher le code d'association.
- `SESSION_DIR` : dossier de session (défaut `./sessionData`).
- `CONFIG_PATH` : chemin du fichier de configuration (défaut `./config.json`).
- `PREMIUM_PATH` : chemin du fichier premium (défaut `./db.json`).
- `LOG_LEVEL` : niveau Pino (défaut `warn`).

## Commandes incluses dans cette archive
`.menu`, `.ping`, `.uptime`, `.img`, `.url`, `.save`, `.vv`, `.setpp`, `.getpp`, `.tag`, `.tagall`, `.tagadmin`, `.kick`, `.kickall`, `.kickall2`, `.promote`, `.demote`, `.gclink`, `.antilink`, `.join`.

Certaines commandes présentes dans l'ancien gestionnaire ont été retirées de la liste car leurs fichiers source n'étaient pas inclus dans l'archive reçue. Elles ne peuvent pas être restaurées sans leurs fichiers originaux.

## Sécurité
- Ne commitez jamais `sessionData/`, `.env` ou des identifiants.
- Si une session WhatsApp a déjà été publiée dans un dépôt, déconnectez cet appareil depuis WhatsApp et recréez une session privée.
- Baileys est une bibliothèque non officielle : l'utilisation d'un client automatisé peut être soumise aux conditions de WhatsApp et comporte un risque de restriction du compte.
