# Portfolio — Leslie Plasseraud (V3)

Site en HTML, CSS et JavaScript, sans framework ni étape de compilation.

## Structure

```
index.html        la page (Accueil, À propos, Projets, Compétences, Parcours, Veille, Contact)
css/style.css     tous les styles
js/main.js        animations : chargement, menu, défilement, cartes
assets/grunge.jpg texture du texte de l'À propos
scripts/veille.py récupère les derniers articles des deux veilles (flux RSS)
.github/workflows/veille.yml lance ce script chaque jour sur GitHub
data/veille.json  articles affichés dans les veilles (créé automatiquement)
```

## Veilles mises à jour automatiquement

Chaque jour vers 6 h, GitHub Actions lance `scripts/veille.py`, qui lit les flux RSS des sources
et enregistre les 4 articles les plus récents de chaque veille dans `data/veille.json`.
Le site lit ce fichier ; s'il est absent, les articles écrits dans `index.html` restent affichés.

- Lancer une mise à jour à la main : onglet **Actions** du dépôt → « Mise à jour des veilles » → **Run workflow**.
- Changer les sources : modifie la liste `VEILLES` en haut de `scripts/veille.py`.

## Tester en local

Ouvre `index.html` dans ton navigateur, ou lance un petit serveur depuis le dossier :

```
python3 -m http.server 8000
```

puis va sur http://localhost:8000.

## Mettre en ligne (GitHub Pages)

1. Crée un dépôt GitHub et envoie-y le contenu de ce dossier.
2. Dans le dépôt : Settings → Pages → Source : branche `main`, dossier `/ (root)`.
3. Le site est en ligne sur https://lesliedesiree.github.io.

## À compléter

- Veille : vérifie le sujet (l’IA générative au service des développeurs) et les 4 articles, et adapte-les si besoin.
- Contact : ajoute les liens LinkedIn, GitHub et CV.
