# Site FCB Charpentes

Site vitrine de FCB Charpentes (charpente en lamellé-collé certifié, Auchel).

Site statique : HTML, CSS et JavaScript, sans étape de compilation, publié avec GitHub Pages. Même base technique que le site FCB Constructions, avec une charte bois. Pages : accueil, une page par savoir-faire (`metier-*.html`), une page par réalisation (`realisation-*.html`), l'entreprise, mentions légales, politique de confidentialité et page 404. L'animation de l'accueil est une scène 3D (`hero3d.js`, avec la bibliothèque three.js copiée dans `vendor/`) : elle montre le montage d'une charpente en lamellé-collé dans l'ordre réel (portiques assemblés à plat puis redressés à la grue, haubans provisoires, contreventement, pannes, couverture des deux versants). Sans WebGL, ou si le visiteur demande moins d'animations, l'image `illustrations/charpente-montee.png` ou l'état final s'affiche à la place. Ajouter `?t=5` à l'adresse de l'accueil fige l'animation à 5 secondes, pratique pour vérifier une étape.

Pour le voir en local, lancez un petit serveur (par exemple `python3 -m http.server`) puis ouvrez `http://localhost:8000` : la scène 3D ne se charge pas en ouvrant directement le fichier.

Le mode d'emploi complet (modifier un texte, ajouter une réalisation, brancher le domaine) est dans [GUIDE.md](GUIDE.md).

## À vérifier avant la mise en ligne
- **Accord de FCB Charpentes** : le site parle au nom de l'entreprise ; à faire valider par sa direction avant toute mise en ligne publique.
- **E-mail** : le site affiche `fenestre@fcbcharpentes.fr`, trouvé sur la fiche Bois de France. Le remplacer par une adresse générique (par exemple `contact@fcbcharpentes.fr`) si elle existe.
- **Téléphone** : 03 21 26 81 74 (fiche Bois de France).
- **Mentions légales** : directeur de la publication indiqué : Arnaud Fenestre, directeur général. À confirmer, ainsi que le capital (1 295 550 €).
- **Réalisations** : deux références trouvées en ligne (Lillers 2017, essais peuplier 2019). À relire et à compléter avec d'autres chantiers.
- Formulaire de devis : remplacer `VOTRE_ID_FORMSPREE` dans `index.html` (GUIDE.md, 1a).
- Google Analytics : remplacer `G-XXXXXXXXXX` en haut de `main.js` (GUIDE.md, 1b).
- Domaine fcbcharpentes.fr : zone DNS puis réglage GitHub Pages (GUIDE.md, 1c).
- Photos : les pages savoir-faire, les essences et les réalisations utilisent des photos d'illustration Unsplash (licence Unsplash, crédit dans les mentions légales). Elles ne montrent pas les chantiers de FCB Charpentes : à remplacer par de vraies photos de l'usine et des chantiers dès que possible (GUIDE.md, partie 4). Les adresses des photos sont dans les pages HTML (`images.unsplash.com/...`).
