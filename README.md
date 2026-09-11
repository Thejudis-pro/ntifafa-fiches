# Fiches N'tifafa Beauty — site web

Catalogue de fiches produits pour N'tifafa Beauty (Dakar), conçu mobile-first. Les fiches sont
stockées dans une base Postgres et éditables depuis un espace admin protégé par mot de passe
(`/admin`).

## Structure

```
index.html            shell HTML du catalogue public (sidebar + zone de contenu)
admin.html             espace admin (login + édition des fiches)
css/styles.css         styles du catalogue public (identité de marque)
css/admin.css          styles de l'espace admin
js/app.js              logique du catalogue public (routage par hash, recherche, rendu)
js/admin.js            logique de l'espace admin (login, liste, formulaire d'édition)
api/products.js        API — GET liste des produits (public), PUT mise à jour (admin)
api/login.js           API — connexion admin (vérifie le mot de passe, pose un cookie de session)
api/logout.js          API — déconnexion
api/me.js               API — sait si la session courante est authentifiée
lib/db.js               connexion Postgres (@vercel/postgres)
lib/auth.js             signature/vérification des cookies de session (JWT)
scripts/migrate.js      importe data/products.json dans la table Postgres `products`
scripts/hash-password.js  génère un hash bcrypt pour le mot de passe admin
data/products.json      les fiches produits d'origine (utilisées uniquement par le script de migration)
images/                  photos produits
vercel.json              config Vercel (URLs propres)
```

Le catalogue public est une SPA : chaque fiche est accessible via une URL du type
`index.html#/nom-du-produit`. Les données ne sont plus lues depuis `data/products.json` au
chargement — elles viennent de l'API `/api/products`, elle-même connectée à Postgres.

## Mise en place de la base de données et de l'admin (à faire une fois)

1. **Créer la base Postgres sur Vercel** : dans le dashboard du projet Vercel → onglet
   **Storage** → **Create Database** → **Postgres** (offert par Neon, gratuit pour ce volume de
   données). Une fois connectée au projet, Vercel ajoute automatiquement les variables
   d'environnement `POSTGRES_URL` etc.
2. **Définir les secrets admin**, dans Project Settings → Environment Variables :
   - `ADMIN_USERNAME` — l'identifiant de connexion admin (ex. `ntifafa`)
   - `ADMIN_PASSWORD_HASH` — un hash bcrypt du mot de passe (généré avec la commande ci-dessous,
     jamais le mot de passe en clair)
   - `SESSION_SECRET` — une chaîne aléatoire longue (ex. `openssl rand -hex 32`), utilisée pour
     signer les cookies de session

   ```bash
   node scripts/hash-password.js "le-mot-de-passe-choisi"
   ```

3. **Récupérer les variables en local et migrer les données** :

   ```bash
   npm install
   vercel env pull .env.local
   node --env-file=.env.local scripts/migrate.js
   ```

   Ce script crée la table `products` si besoin et y importe les 67 fiches de
   `data/products.json`. Il peut être relancé sans risque (upsert par slug).
4. Redéployer (`git push`, ou `vercel deploy --prod`) pour que les nouvelles variables
   d'environnement soient prises en compte par les fonctions API.
5. Se connecter sur `https://<votre-site>/admin` avec `ADMIN_USERNAME` / le mot de passe choisi.

## Aperçu en local

Le site dépend maintenant de fonctions serverless (`/api/*`) et d'une base Postgres, donc un
simple serveur statique (`npx serve .`) ne suffit plus pour l'admin ni pour charger les fiches.
Utiliser le CLI Vercel, qui simule aussi les fonctions API :

```bash
npm install
vercel dev
```

Puis ouvrir l'URL locale affichée (en général `http://localhost:3000`).

## Mettre en ligne sur GitHub

```bash
cd site
git init
git add .
git commit -m "Site fiches produits N'tifafa Beauty"
```

Puis créer un nouveau dépôt vide sur [github.com/new](https://github.com/new) (sans README,
sans .gitignore — ils existent déjà ici), et suivre les instructions "…or push an existing
repository from the command line" affichées par GitHub, du type :

```bash
git remote add origin https://github.com/<votre-compte>/ntifafa-fiches.git
git branch -M main
git push -u origin main
```

## Déployer sur Vercel

1. Aller sur [vercel.com/new](https://vercel.com/new) et se connecter avec le compte GitHub.
2. Sélectionner le dépôt qui vient d'être poussé.
3. Dans les réglages du projet :
   - **Framework Preset** : `Other` (site statique, aucun framework détecté)
   - **Build Command** : laisser vide
   - **Output Directory** : `.` (racine du projet)
4. Cliquer sur **Deploy**.

Vercel donne une URL du type `ntifafa-fiches.vercel.app`, qui se met à jour automatiquement à
chaque `git push` sur la branche `main`. Un nom de domaine personnalisé peut être ajouté ensuite
dans Project Settings → Domains.

## Mettre à jour le contenu plus tard

- **Modifier une fiche** (nom, description, ingrédients INCI, PAO, lot, code-barre EAN, PCB,
  etc.) : se connecter sur `/admin`, choisir le produit et enregistrer — c'est immédiat, aucun
  commit ni redéploiement nécessaire. `data/products.json` n'est plus lu en production ; il ne
  sert qu'à réimporter les données de départ via `scripts/migrate.js` si la base est recréée.
- **Ajouter/changer une photo** : déposer le fichier dans `images/`, commit + push (Vercel
  redéploie les fichiers statiques), puis renseigner son chemin relatif (ex.
  `images/mon-produit.jpg`) dans le champ **Photo** de la fiche depuis `/admin`.
- **Le champ « Fiche complétée à partir de l'étiquette officielle »** indique si la fiche reprend
  une étiquette officielle réelle (coché) ou seulement les infos du site en attendant l'étiquette
  (décoché, affiché avec un bandeau "Fiche à compléter" et un point doré • dans le menu).
- **Le champ « Note / anomalie »** sert à signaler une anomalie visible sur la fiche (ex.
  incohérence entre l'étiquette et le site, code-barre partagé avec un autre produit). Le vider
  une fois l'anomalie résolue.

## Note sur les données

Aucune donnée d'ingrédient, de PAO ou de numéro de lot n'a été inventée : tout provient soit de
l'étiquette officielle du produit (fiches `"matched": true`), soit du site actuel en attendant
l'étiquette (fiches `"matched": false`, clairement signalées). Plusieurs incohérences détectées
dans la liste de codes-barres fournie par la marque (même EAN attribué à des produits différents)
sont signalées dans le champ `"note"` des fiches concernées et doivent être vérifiées par la
marque avant toute utilisation en impression ou en caisse.
