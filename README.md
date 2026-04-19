# 🩸 BloodLink

**BloodLink** est une application web développée avec Laravel permettant de faciliter la gestion des dons de sang en connectant efficacement donneurs et demandeurs.

---

## 👥 Profils utilisateurs

* 🧑‍⚕️ **Admin** : gestion globale de la plateforme
* ❤️ **Donneur** : proposer un don de sang
* 🆘 **Demandeur** : créer des demandes urgentes

---

## ⚙️ Stack technique

* Laravel 13
* React + Inertia.js
* MySQL (WampServer)

---

## 🚀 Installation

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

### 🔧 Configuration de la base de données

Dans le fichier `.env` :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=blood_donation_app
DB_USERNAME=root
DB_PASSWORD=
```

---

## 🗄️ Initialisation des données

Assurez-vous que :

* WampServer est lancé
* La base `blood_donation_app` existe

Puis exécutez :

```bash
php artisan migrate
php artisan db:seed
```

### 🔑 Comptes de test

| Rôle      | Email                                                       | Mot de passe |
| --------- | ----------------------------------------------------------- | ------------ |
| Admin     | [admin@bloodlink.test](mailto:admin@bloodlink.test)         | password     |
| Donneur   | [donneur@bloodlink.test](mailto:donneur@bloodlink.test)     | password     |
| Demandeur | [demandeur@bloodlink.test](mailto:demandeur@bloodlink.test) | password     |

---

## ▶️ Lancer le projet

```bash
composer run dev
```

---

## ☁️ Déploiement

### Option recommandée : Laravel Cloud

1. Connecter le repository GitHub
2. Créer une base de données MySQL
3. Configurer les variables d’environnement
4. Exécuter :

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
npm ci
npm run build
```

---

## 🔐 Variables d’environnement minimales

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://votre-domaine.com

DB_CONNECTION=mysql
DB_HOST=...
DB_PORT=3306
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...
```

---

## 💡 Objectif

Faciliter et accélérer la mise en relation entre donneurs de sang et patients, afin de **sauver des vies plus efficacement**.

---
