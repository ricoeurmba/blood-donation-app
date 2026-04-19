# BloodLink

Application Laravel de gestion de dons de sang avec trois profils:

- `donneur`
- `demandeur`
- `admin`

## Stack

- Laravel 13
- React + Inertia
- MySQL / WampServer

## Installation

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Configurez ensuite MySQL dans `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=blood_donation_app
DB_USERNAME=root
DB_PASSWORD=
```

## Donnees de demo

Une fois MySQL lance dans Wamp et la base `blood_donation_app` creee dans phpMyAdmin, executez:

```bash
php artisan migrate
php artisan db:seed
```

Comptes initiaux:

- `admin@bloodlink.test` / `password`
- `donneur@bloodlink.test` / `password`
- `demandeur@bloodlink.test` / `password`

## Lancer le projet

```bash
composer run dev
```

## Deploiement

### Option recommandee

Laravel Cloud:

- relier le repository Git
- creer une base MySQL
- definir les variables `.env`
- lancer les commandes de build et de deploiement:

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
npm ci
npm run build
```

### Variables minimales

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
