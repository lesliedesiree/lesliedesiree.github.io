# Portfolio — Leslie Plasseraud (V3)

Site en HTML, CSS et JavaScript, sans framework ni étape de compilation.

## Structure

```
index.html        la page (Accueil, À propos, Projets, Compétences, Parcours, Veille, Contact)
css/style.css     tous les styles
js/main.js        animations : chargement, menu, défilement, cartes
assets/grunge.jpg texture du texte de l'À propos
```

## Activer la police Heading (Adobe Fonts)

1. Sur fonts.adobe.com, ajoute **Heading** à un **projet web**.
2. Dans ce projet, ajoute l'adresse où ton site sera publié (ex. `tonpseudo.github.io`) et `localhost` pour tester.
3. Dans `index.html`, remplace `XXXXXXX` dans `https://use.typekit.net/XXXXXXX.css` par l'identifiant de ton projet.
4. Dans `css/style.css`, remplace `"heading-now"` dans `--font-display` par le nom CSS qu'Adobe affiche pour Heading.

Tant que ce n'est pas fait, le site utilise **Anton** à la place.

## Tester en local

Ouvre `index.html` dans ton navigateur, ou lance un petit serveur depuis le dossier :

```
python3 -m http.server 8000
```

puis va sur http://localhost:8000.

## Mettre en ligne (GitHub Pages)

1. Crée un dépôt GitHub et envoie-y le contenu de ce dossier.
2. Dans le dépôt : Settings → Pages → Source : branche `main`, dossier `/ (root)`.
3. Ajoute l'adresse obtenue à ton projet web Adobe Fonts (étape 2 ci-dessus).

## À compléter

- Veille : vérifie le sujet (l’IA générative au service des développeurs) et les 4 articles, et adapte-les si besoin.
- Contact : ajoute les liens LinkedIn, GitHub et CV.
