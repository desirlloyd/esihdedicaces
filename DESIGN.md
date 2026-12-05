---
name: Kaye Dedikas ESIH
description: Un cahier d'écolier secret où la communauté ESIH écrit ses dédicaces de Saint-Valentin et d'amitié.
colors:
  ink-burgundy: "#4c0519"
  ink-rose: "#be123c"
  ink-muted: "#881337"
  accent-rose: "#f43f5e"
  accent-rose-hover: "#e11d48"
  accent-gold: "#d97706"
  accent-gold-light: "#fbbf24"
  amber-ink: "#78350f"
  ink-navy: "#1e293b"
  ink-slate: "#475569"
  ink-subtle: "#5b6b82"
  ink-faint: "#94a3b8"
  paper-bg: "#fefcf8"
  paper-edge: "#f5eedf"
  desk-bg: "#f9f5f0"
  rule-line: "#cfdded"
  rule-line-active: "#b6cde3"
  rose-wash: "#fff1f2"
  rose-wash-soft: "#fff8f9"
  rose-blush: "#fdf2f4"
  rose-line: "#fda4af"
  rose-hover-wash: "#ffe4e6"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Fraunces, serif"
    fontSize: "clamp(2.15rem, 5.5vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.015em"
  handwriting:
    fontFamily: "Caveat, cursive"
    fontSize: "1.45rem"
    fontWeight: 600
    lineHeight: "36px"
  handwriting-label:
    fontFamily: "Caveat, cursive"
    fontSize: "1.3rem"
    fontWeight: 700
  body:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 500
    lineHeight: 1.65
  label:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 600
rounded:
  stamp: "4px"
  tape: "6px"
  sheet: "8px"
  banner: "10px"
  button: "12px"
  pill: "9999px"
spacing:
  rule: "36px"
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-send:
    backgroundColor: "transparent"
    textColor: "{colors.ink-rose}"
    rounded: "{rounded.stamp}"
    padding: "12px 26px"
    typography: "{typography.label}"
  field-lined:
    textColor: "{colors.ink-navy}"
    typography: "{typography.handwriting}"
    padding: "2px 4px"
  banner-error:
    backgroundColor: "{colors.rose-wash}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.banner}"
    padding: "14px 18px"
  sheet:
    backgroundColor: "{colors.paper-bg}"
    rounded: "{rounded.sheet}"
    padding: "50px 36px 42px 76px"
---

# Design System: Kaye Dedikas ESIH

## Overview

**Creative North Star: "Kaye Sekrè a"** (le cahier secret)

Tout se passe sur une seule feuille de cahier d'écolier, posée de travers sur un bureau, qu'on remplit à la main avant de la glisser dans une boîte secrète. Le système existe pour rendre l'écriture intime et facile : la feuille est le formulaire, ses lignes sont les champs, la marge rouge porte les annotations, et le geste final ressemble à poster une lettre. L'émotion vient de la matière (papier ivoire, lignes bleues, perforations, washi tape, timbre « 14 FEV ESIH ») et non d'effets d'interface.

La densité est faible et chaleureuse : une seule tâche, une seule feuille, beaucoup d'air autour. Trois voix typographiques se partagent le rôle : une serif littéraire pour les titres, une écriture manuscrite pour tout ce qu'on « écrit » sur la feuille, une sans-serif nette pour ce qui fait fonctionner l'interface. La couleur vient de l'encre bordeaux et rose de la Saint-Valentin, avec des touches dorées de plume ; le fond reste papier.

L'admin (« Biwo Biyè Dous ») partage le même monde, plus sobre : cartes-billets avec marge rouge, même encre, mêmes timbres, mais sans décor qui ralentit la lecture.

**Key Characteristics:**
- Une seule feuille de cahier comme surface principale, légèrement inclinée (-0.25deg) et redressée au survol.
- Lignes bleues tous les 36 px : le texte manuscrit s'aligne dessus.
- Écriture Caveat pour le contenu saisi et les annotations, Fraunces pour les titres, Plus Jakarta Sans pour l'interface.
- Encre bordeaux/rose pour l'action et l'émotion, doré pour l'ornement.
- Objets de papeterie (washi tape, timbre, perforations, plume dorée) comme seul décor ; toujours `aria-hidden`.

## Colors

Une encre de Saint-Valentin (bordeaux à rose) posée sur du papier ivoire, avec un fil d'or et des lignes bleu d'écolier.

### Primary
- **Bordeaux Encre de Plume** (ink-burgundy) : titres, option d'anonymat choisie, texte fort. C'est la couleur de l'écriture importante.
- **Rose Cachet de Cire** (ink-rose) : bouton d'envoi, focus clavier, libellés de champ actifs, mots manuscrits du titre, compteur en alerte. Le rose lisible (6,1:1 sur le papier).
- **Grenat Profond** (ink-muted) : texte des bandeaux d'erreur et accents bordeaux secondaires.

### Secondary
- **Rose Saint-Valentin** (accent-rose) : cœurs, timbre, washi tape, marge. Décoratif ou en grand corps seulement (3,6:1 sur le papier).
- **Rose Vif** (accent-rose-hover) : survols et dégradé du bouton d'envoi.

### Tertiary
- **Or de Plume** (accent-gold) et **Or Lumière** (accent-gold-light) : plume dorée, étoiles, icônes du post-it.
- **Ambre Encre** (amber-ink) : réservé (plus utilisé sur la page publique depuis le retrait des post-it).

### Neutral
- **Papier Ivoire** (paper-bg) : la feuille et les cartes.
- **Tranche de Papier** (paper-edge) : bordure de la feuille.
- **Bureau Crème** (desk-bg) : fond de page, sous des halos pêche, rose et lavande.
- **Bleu Ligne d'Écolier** (rule-line, rule-line-active) : lignes du cahier, bordures de puces, ligne de champ au repos.
- **Encre Nuit** (ink-navy) : texte saisi et corps principal.
- **Ardoise** (ink-slate) : texte d'interface des puces et sous-titres.
- **Crayon Gris** (ink-subtle) : texte secondaire et textes indicatifs des champs (5,3:1 sur le papier).
- **Gris Gomme** (ink-faint) : icônes purement décoratives à côté de champs déjà étiquetés. Jamais pour du texte.
- **Voiles roses** (rose-wash, rose-wash-soft, rose-blush, rose-hover-wash, rose-line) : fonds d'état (survol, sélection, erreur) et leurs bordures.

### Named Rules
**The Readable Ink Rule.** Le texte de moins de 24 px utilise ink-rose ou plus foncé, jamais accent-rose. accent-rose est réservé au décor et au texte manuscrit de grand corps.

**The Paper Stays Paper Rule.** Aucune surface de contenu n'est colorée en plein : la feuille, les cartes et les champs restent papier ivoire ou blanc ; la couleur vit dans l'encre, les timbres et les états.

## Typography

**Display Font:** Fraunces (avec serif)
**Handwriting Font:** Caveat (avec cursive)
**Body Font:** Plus Jakarta Sans (avec la pile système)

**Character:** Fraunces donne la voix d'un titre de cahier soigné, Caveat celle de la main qui écrit, Plus Jakarta Sans la clarté d'une interface moderne. La serif annonce, la cursive confie, la sans-serif guide.

### Hierarchy
- **Display** (600, clamp 2.15–3.25rem, 1.18) : titre animé « Pa kite pawòl yo rete nan kè w. », titres de cartes de connexion. Les mots-clés passent en Caveat 700 rose, légèrement inclinés et soulignés à la main.
- **Handwriting** (600, 1.42–1.45rem, interligne 36 px) : tout ce qu'on écrit sur la feuille : message, destinataire, signature, compteur.
- **Handwriting Label** (700, 1.3–1.5rem) : questions écrites sur la feuille (« Chwazi ki kalite bèl mo… », « Pou : », « Siyen : »).
- **Body** (500, 1.08rem, 1.65) : texte courant ; mesure maximale 640 px.
- **Label** (600, 0.82–0.85rem) : puces, boutons, badges.

### Named Rules
**The Written-On-The-Sheet Rule.** Tout ce qui est écrit sur la feuille est en Caveat : le contenu saisi, les libellés, mais aussi le choix d'anonymat, qui sont des mots écrits qu'on surligne, souligne ou raye. Plus Jakarta Sans reste pour l'aide en prose (erreurs) et pour le tampon d'envoi, en majuscules espacées.

**The Inherit Rule.** Tout `button` déclare `font-family: inherit` ; sinon le navigateur le rend en Arial.

## Layout

Une colonne centrée : en-tête (titre animé), puis « l'espace bureau » : la feuille (max 720 px) et, à sa droite, la plume dorée sur son socle (80 px). Le rythme vertical de la feuille suit la grille de 36 px des lignes du cahier ; la marge rouge est à 64 px du bord gauche, les perforations à gauche de la marge.

- **Sous 900 px** : la plume dorée est masquée (le titre animé suffit) ; l'en-tête coupe ce qui dépasse sur les côtés pour que la page ne glisse jamais horizontalement.
- **Sous 640 px** : padding de page réduit (24px 10px), feuille à `44px 18px 32px 54px`, marge à 44 px, perforations de 14 px, timbre réduit (62×74) et la ligne « Pou : » s'arrête 78 px avant le bord pour ne pas passer sous le timbre (100 px sur ordinateur) ; le tampon d'envoi est centré ; le ruban de droite ne dépasse pas du bord de l'écran.
- Les groupes serrés (puces 8 px d'écart) sont séparés généreusement (16 à 24 px entre blocs).

## Elevation & Depth

Une profondeur de papeterie physique : la feuille flotte au-dessus du bureau grâce à une ombre à trois couches teintée bordeaux, et les objets collés (washi tape, timbre, plume) projettent de petites ombres réalistes. Les éléments d'interface restent presque plats.

### Shadow Vocabulary
- **Feuille posée** (`0 2px 4px rgba(76,5,25,.03), 0 12px 28px rgba(76,5,25,.08), 0 28px 60px rgba(76,5,25,.07)`) : la feuille au repos.
- **Feuille soulevée** (`0 4px 8px rgba(76,5,25,.04), 0 16px 36px rgba(76,5,25,.1), 0 32px 70px rgba(76,5,25,.08)`) : au survol, avec redressement à 0deg.
- **Bouton cacheté** (`0 4px 6px rgba(190,18,60,.2), 0 10px 22px rgba(190,18,60,.35)`) : bouton d'envoi.
- **Objet collé** (`0 4px 10px rgba(0,0,0,.08)` ou `drop-shadow(0 2px 4px rgba(0,0,0,.12))`) : timbre, washi tape.

### Named Rules
**The Tinted Shadow Rule.** Les ombres sont teintées bordeaux ou rose, jamais noires, sauf pour les petits objets collés.

## Shapes

Des formes de papeterie : coins presque droits pour ce qui est du papier (feuille 8 px, timbre 4 px avec bordure en pointillé), aucune forme pour les choix (ce sont des mots sur les lignes), un double cadre de tampon à coins de 6 px pour le bouton d'envoi, un cadre au crayon aux coins irréguliers pour la note de confidentialité. Le washi tape est découpé en biseau (`clip-path`), les perforations sont des cercles creusés par une ombre intérieure. Les pointillés signalent « à découper / à remplir » : timbre, intérieur du bouton d'envoi, séparateur des contrôles du bas, contour de focus du message.

## Components

### Titre animé (« kè w » reste)
Deux phrases alternent, et « kè w » leur sert d'ancre : il ne disparaît jamais.
- **Entrée:** chaque mot monte de derrière une ligne invisible (masque `.mw`, `translateY(112%)` → 0, 0,64 s, `cubic-bezier(0.16, 1, 0.3, 1)`, décalage de 70 ms entre les mots). Le surlignage rose se trace ensuite de gauche à droite (`--underline-progress`, propriété `@property` animée, 0,6 s), et un petit cœur bat une fois au-dessus de « kè ».
- **Changement de phrase:** après 2,6 s de pause, le surlignage se retire et les autres mots redescendent sous la ligne (0,36 s, accélération, 40 ms d'écart). « kè w » glisse vers sa nouvelle place (FLIP, 0,78 s, `cubic-bezier(0.65, 0, 0.35, 1)`, compensé pour l'inclinaison de -1,5deg), pendant que les nouveaux mots montent autour de lui.
- **Hauteur:** deux fantômes invisibles réservent la hauteur des deux phrases, donc la page ne bouge jamais.
- **Mouvement réduit:** première phrase fixe et soulignée, pas de cœur, pas de changement de phrase. Les lecteurs d'écran lisent les deux phrases dans un texte masqué.

Le contenu de la feuille suit le style « Fournitures d'écolier » : on choisit en rayant la mention inutile, comme sur un vrai cahier. Aucun choix n'a de case ni de pilule. Les vrais boutons radio restent dessous pour le clavier et les lecteurs d'écran.

### Bouton d'envoi (tampon « VOYE BIYÈ A »)
Un tampon encreur qu'on presse sur la feuille.
- **Shape:** fond transparent, cadre de 3 px ink-rose et filet intérieur de 1,5 px à 3 px du bord, coins de 6 px, incliné de -2deg. Un masque de grain (`feTurbulence`) posé sur `.submit-stamp-wrapper` donne l'encre irrégulière au cadre, au texte et au contour de focus.
- **Texte:** Plus Jakarta Sans 800, 1rem, majuscules, espacement 0.14em, icône enveloppe-cœur en `currentColor`.
- **Hover:** voile rose 5 %, se redresse à -1deg (0,3 s, sortie douce). **Active:** s'enfonce (scale 0.95) en 90 ms, voile 10 %.
- **Focus:** contour pointillé 2 px ink-burgundy décalé de 6 px, distinct du cadre du tampon.
- **Loading / Disabled:** spinner rose, libellé « N ap voye l vit vit… », opacité 0.6.
- **Mobile:** centré, au moins 72 % de la largeur.

### Champs ligne du cahier
- **Style:** aucun cadre ; le champ est la ligne. Libellé manuscrit rose à gauche, texte Caveat ink-navy, textes indicatifs crayon gris en italique.
- **Focus:** la ligne fonce en ink-rose et s'épaissit ; le libellé passe en ink-rose. Le message prend un contour en pointillé rose à 4 px.
- **Error:** contour pointillé ink-rose et note sous la feuille avec icône (« Ekri omwen yon ti mo… »).

### Choix d'anonymat (« rayez la mention inutile »)
- **Style:** deux options Caveat 700 1.3rem avec icône (masque / plume). L'option choisie est en bordeaux ; l'autre passe en crayon gris et se fait barrer d'un trait ink-rose de 2 px qui se dessine de gauche à droite (0,3 s, `cubic-bezier(0.65, 0, 0.35, 1)`).

### Bandeaux de retour
- **Emplacement:** chaque bandeau vit dans une fente (`.feedback-slot`, grille `grid-template-rows` 0fr → 1fr) qui s'ouvre en 0,4 s et se referme en 0,2 s. La place se réserve en douceur : rien au-dessus ne bouge et le pied de page glisse au lieu de sauter. Fermée, la fente est `visibility: hidden`. Après ouverture, `scrollIntoView({ block: 'nearest' })` amène le bandeau à l'écran.
- **Succès:** fond menthe, texte vert profond, `role="status"`. Mini-timbre à gauche, puis « **Biyè a ale !** Dedikas ou a byen glise nan bwat sekrè a… ». Arrive en glissant (slideUpFade 0,4 s) et se referme seul après 6 s.
- **Erreur:** voile rose, bordure rose-line, icône, titre en gras, explication, bouton secondaire « Eseye voye l ankò », `role="alert"`. Reste ouvert jusqu'au prochain envoi ; le texte saisi est conservé.
- **Moment d'envoi:** au succès, le message et le destinataire « s'envolent » (`inkLift` : -10 px + fondu, 0,32 s), puis la feuille se vide et le bandeau s'ouvre. C'est le seul moment mis en scène du système ; tout le reste ne fait que des transitions d'état.

### Note de confidentialité (cadre au crayon)
- **Style:** sans fond, entourée d'un trait de crayon de 1,5 px aux coins irréguliers (`border-radius` 255/14/225/14 px), légèrement inclinée (-0.4deg). Une seule phrase, « Sekrè w byen kache », en Caveat 700 1.5rem bordeaux, posée sur un coup de surligneur rose ; cadenas ink-rose. La boîte prend la largeur du texte.

### Arrivée de la feuille
Au chargement, chaque bloc du formulaire sort du flou une seule fois (`inkSettle` : opacité 0 et flou 6 px → net, 0,55 s, sortie douce), de haut en bas avec 70 ms d'écart. Rien ne glisse. Sous `prefers-reduced-motion`, tout est affiché d'emblée.

### Timbres
Signature du système. Timbre « 14 FEV ESIH 2026 » sur la feuille, timbre « PRIVE » sur la connexion admin : fond blanc, bordure 2 px pointillée accent-rose, panneau intérieur rose-wash, texte Caveat, légère rotation.
- **Mini-timbre (bandeau de succès):** 34×40, même pointillé et même cœur. Il se pose avec un léger rebond (`stampThunk` 0,55 s, délai 0,18 s), puis trois ondes de tampon postal se tracent l'une après l'autre (`postmarkDraw`, 0,6 s, délais 0,32 / 0,40 / 0,48 s). La séquence se termine vers 1,1 s. Les ondes dépassent du bord droit du timbre, comme un vrai cachet.

### Carte-billet (admin)
- **Style:** fond papier, marge rouge à gauche, catégorie en étiquette, destinataire en badge, message en Caveat 1.38rem, signature « — nom 💌 », pied avec mode d'anonymat et date.

## Do's and Don'ts

### Do:
- **Do** aligner tout texte manuscrit sur la grille de 36 px des lignes du cahier.
- **Do** utiliser ink-rose (#be123c) ou plus foncé pour tout texte rose de petite taille.
- **Do** donner à chaque élément interactif un focus visible en rose (contour 2 px ink-rose décalé de 3 px ; ligne foncée pour les champs-lignes).
- **Do** garder le décor de papeterie en `aria-hidden` et `pointer-events: none`.
- **Do** utiliser les variables CSS du `:root` plutôt que des hex en dur.
- **Do** respecter `prefers-reduced-motion` règle par règle, jamais par un « tout à 0,01 ms » global : titre animé figé sur sa première phrase ; plus aucune translation, rotation ou rebond (puces, bouton, feuille figée à -0.25deg) ; bandeaux en fondu seul, fente en 0,15 s ; mini-timbre affiché déjà tamponné ; défilement instantané (`behavior: 'auto'`) ; spinner ralenti à 1,6 s.
- **Do** mettre en pause l'animation du titre quand elle sort de l'écran ou que l'onglet est caché.

### Don't:
- **Don't** utiliser accent-rose (#f43f5e) pour du texte de moins de 24 px.
- **Don't** mettre de cadre ou de fond aux champs de la feuille : le champ est la ligne.
- **Don't** remettre des pilules, des cases ou des fonds colorés autour des choix : un choix se marque à la rature.
- **Don't** utiliser `alert()` ou une modale pour un retour : les retours apparaissent sur la feuille.
- **Don't** faire apparaître ou disparaître un bandeau en `display` : il passe par sa fente, sinon la page saute.
- **Don't** colorer en plein la feuille, les cartes ou les champs.
- **Don't** utiliser d'ombres noires sur les grandes surfaces.
