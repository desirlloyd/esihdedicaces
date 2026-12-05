# ESIH Dedikas — Guide du logo

> « Pa kite pawòl yo rete nan kè w. »

## L'idée
**Kè ki pale.** Un cœur dessiné d'un seul trait, entouré de deux lignes parallèles qui s'en échappent vers le haut.
Ces lignes représentent les mots qu'on ne garde plus pour soi. Ensemble, elles forment aussi un ✓, comme un mot « envoyé ».

## Les versions

| Fichier | Quand l'utiliser |
|---|---|
| `master/esih-dedikas-horizontal.svg` | Version principale : en-tête du site, bannières, documents |
| `master/esih-dedikas-stacked.svg` | Formats carrés ou verticaux : affiches, réseaux sociaux, t-shirts |
| `master/esih-dedikas-symbol.svg` | Symbole seul, à partir de 40 px |
| `master/esih-dedikas-symbol-small.svg` | Version simplifiée pour 32 px et moins (favicon, petites icônes) |
| `master/esih-dedikas-wordmark.svg` | Nom seul, quand le symbole est déjà présent ailleurs |
| `*-white.svg` / `*-reversed.svg` | Sur fond bordeaux, foncé ou sur photo |
| `*-black.svg` | Impression en noir, gravure, tampon |
| `web/` | Favicon, icônes d'appli et manifeste (voir `head-snippet.html`) |

## Couleurs

| Nom | HEX | RGB | CMJN (approx.) | Pantone (le plus proche) |
|---|---|---|---|---|
| **Bordeaux Kè** (symbole, « ESIH ») | `#9f1239` | 159 18 57 | 0 89 64 38 | ≈ 7427 C |
| **Encre** (« Dedikas ») | `#4c0519` | 76 5 25 | 0 93 67 70 | ≈ 7421 C |
| **Papier** (fond) | `#fefcf8` | 254 252 248 | 0 1 2 0 | — |

Contraste : bordeaux sur blanc **8,0:1** ; encre sur papier **15,3:1** ; blanc sur bordeaux **8,0:1** (tous AA et AAA).
Les valeurs CMJN et Pantone sont approximatives. Faites-les valider par l'imprimeur avec une épreuve.

## Typographie
- Le nom se lit de haut en bas : **« ESIH »** en petit, très espacé et en bordeaux, au-dessus de **« Dedikas »** en grand, couleur encre.
- Les deux mots sont écrits en **Fraunces** (SIL Open Font License), réglée en graisse 620, opsz 72, SOFT 50, WONK 0.
  Le texte est vectorisé dans les fichiers : il ne faut **pas** le retaper.
- Sur le site, utiliser Fraunces pour les titres et Plus Jakarta Sans pour le texte courant, comme aujourd'hui.

## Zone de protection
Laisser autour du logo une marge vide au moins égale à **la hauteur du « D »** de « Dedikas ».
Pour le symbole seul : **¼ de sa hauteur** de chaque côté.

## Tailles minimales
- Logo horizontal : **120 px** de large à l'écran, **30 mm** à l'impression.
- Logo empilé : **80 px** / **22 mm** de large.
- Symbole : **40 px** / **10 mm**. En dessous, utiliser `symbol-small`, lisible jusqu'à 16 px.

## Fonds autorisés
- Blanc, papier `#fefcf8` et rose très clair : version couleur.
- Bordeaux `#9f1239`, encre `#4c0519` ou photo sombre : version blanche.
- Photo claire et chargée : poser le logo sur une pastille blanche.

## À ne pas faire
- Changer l'écart entre les lignes, ou ajouter ou retirer des lignes (sauf la version `symbol-small` prévue).
- Remplir le cœur, ajouter une ombre, un dégradé ou un contour.
- Tourner, incliner ou déformer le logo.
- Retaper le nom avec une autre police.
- Mettre la version bordeaux sur un fond rouge, rose vif ou à motifs.
- Changer la taille du symbole par rapport au nom dans les versions avec nom.

## Notes de livraison
- Les maîtres sont dessinés avec des **traits** (stroke) aux bouts arrondis. Pour la broderie, la découpe vinyle ou certains imprimeurs,
  vectorisez les contours (Inkscape : *Chemin → Objet en chemin*).
- Les formes sont générées par `../gen_concepts.py`, `../gen_kit.py` et `../gen_lockups.py`. On peut les régénérer à l'identique.
- **Marque déposée** : aucune vérification d'antériorité n'a été faite. Faites une recherche (INPI, EUIPO, recherche d'image inversée)
  avant toute protection officielle.
- Licence de la police : `fonts/OFL.txt`.
