# Fiches N'tifafa Beauty — site web

Catalogue de fiches produits pour N'tifafa Beauty (Dakar). Site statique, aucun framework, aucune étape de build.

## Structure

```
index.html          shell HTML (sidebar + zone de contenu)
css/styles.css       tous les styles (identité de marque : couleurs, typographies, motif)
js/app.js            logique de l'app (routage par hash, recherche, rendu des fiches)
data/products.json   les 67 fiches produits (source de données)
images/               photos produits (40 fichiers .jpg)
vercel.json           config Vercel (URLs propres)
```

Le site est une SPA très simple : chaque fiche est accessible via une URL du type
`index.html#/nom-du-produit`. Pas de serveur, pas de base de données — tout est lu depuis
`data/products.json` au chargement de la page.

## Aperçu en local

Comme `app.js` charge `data/products.json` via `fetch()`, il faut un vrai serveur HTTP local
(ouvrir `index.html` directement avec un double-clic, en `file://`, ne fonctionnera pas à cause
des restrictions de sécurité du navigateur sur `fetch`).

Deux options simples, à lancer depuis le dossier `site/` :

```bash
# Option 1 — si Node.js est installé
npx serve .

# Option 2 — si Python est installé
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:3000` (ou `:8000`) dans le navigateur.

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

- **Modifier une fiche** : éditer l'entrée correspondante dans `data/products.json` (nom,
  description, ingrédients INCI, PAO, lot, code-barre EAN, PCB, etc.), puis commit + push —
  Vercel redéploie automatiquement.
- **Ajouter/changer une photo** : déposer le fichier dans `images/`, puis renseigner son chemin
  relatif (ex. `"images/mon-produit.jpg"`) dans le champ `"photo"` du produit correspondant dans
  `data/products.json`.
- **Le champ `"matched"`** indique si la fiche a été complétée à partir d'une étiquette
  officielle réelle (`true`) ou si elle reprend seulement les infos du site en attendant
  l'étiquette (`false`, affichée avec un bandeau "Fiche à compléter" et un point doré • dans le
  menu).
- **Le champ `"note"`** sert à signaler une anomalie visible sur la fiche (ex. incohérence entre
  l'étiquette et le site, code-barre partagé avec un autre produit). Laisser vide (`""` ou
  absent) une fois l'anomalie résolue.

## Note sur les données

Aucune donnée d'ingrédient, de PAO ou de numéro de lot n'a été inventée : tout provient soit de
l'étiquette officielle du produit (fiches `"matched": true`), soit du site actuel en attendant
l'étiquette (fiches `"matched": false`, clairement signalées). Plusieurs incohérences détectées
dans la liste de codes-barres fournie par la marque (même EAN attribué à des produits différents)
sont signalées dans le champ `"note"` des fiches concernées et doivent être vérifiées par la
marque avant toute utilisation en impression ou en caisse.
