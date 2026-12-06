# ESIH Dedikas — Saint-Valentin & Zanmitay

> *« Pa kite pawòl yo rete nan kè w. »*

Application web qui permet à la communauté de l'**École Supérieure d'Infotronique d'Haïti (ESIH)** (étudiants, professeurs, personnel) d'envoyer des dédicaces pour la Saint-Valentin : déclarations, mots d'amitié, secrets doux, encouragements à soi-même ou remerciements. L'interface est en **créole haïtien** et imite une feuille de cahier d'écolier (lignes bleues, marge rouge, trous de classeur, washi tape, timbre postal).

Le projet comporte deux pages :

| Page | Rôle | Public |
|---|---|---|
| `index.html` | Formulaire pour écrire et envoyer une dédicace | Tout le monde, sans compte |
| `admin.html` | Tableau de bord de modération en temps réel | Administrateurs authentifiés |

Les données sont stockées dans **Supabase** (PostgreSQL + Auth + Realtime).

---

## Sommaire

1. [Démarrage rapide](#1-démarrage-rapide)
2. [Architecture](#2-architecture)
3. [Arborescence des fichiers](#3-arborescence-des-fichiers)
4. [Page publique (`index.html` + `script.js`)](#4-page-publique-indexhtml--scriptjs)
5. [Espace administrateur (`admin.html`)](#5-espace-administrateur-adminhtml)
6. [Base de données Supabase](#6-base-de-données-supabase)
7. [Sécurité et confidentialité](#7-sécurité-et-confidentialité)
8. [Créer un compte administrateur](#8-créer-un-compte-administrateur)
9. [Développement local avec Supabase CLI](#9-développement-local-avec-supabase-cli)
10. [Déploiement](#10-déploiement)
11. [Système de design](#11-système-de-design)
12. [Points d'attention et pistes d'amélioration](#12-points-dattention-et-pistes-damélioration)

---

## 1. Démarrage rapide

### Prérequis

- **Python 3** (sert les fichiers statiques), ou n'importe quel serveur HTTP statique
- **Node.js / npm** (facultatif : uniquement pour la CLI Supabase)
- Une connexion Internet (Supabase, polices Google Fonts et la bibliothèque `supabase-js` sont chargés depuis Internet)

### Lancer le projet

```powershell
npm start
```

ou directement :

```powershell
python -m http.server 3000
```

Puis ouvrir :

- Page publique : <http://localhost:3000/>
- Administration : <http://localhost:3000/admin.html>

> Les pages utilisent des modules ES (`<script type="module">`) : il faut passer par un serveur HTTP. Ouvrir `index.html` en double-cliquant dessus (`file://`) ne fonctionnera pas.

Une configuration `.claude/launch.json` (`esih-dedikas`) est aussi fournie pour lancer l'aperçu depuis l'application Claude.

---

## 2. Architecture

```
┌──────────────────────────┐        INSERT (rôle anon)        ┌───────────────────────────┐
│ index.html + script.js   │ ───────────────────────────────▶ │                           │
│ (visiteur, sans compte)  │                                  │   Supabase                │
└──────────────────────────┘                                  │   ├─ PostgreSQL           │
                                                              │   │   └─ public.messages  │
┌──────────────────────────┐  signInWithPassword (Auth)       │   ├─ Auth (email/mdp)     │
│ admin.html               │ ───────────────────────────────▶ │   └─ Realtime             │
│ (administrateur)         │  SELECT + abonnement Realtime    │                           │
└──────────────────────────┘ ◀─────────────────────────────── └───────────────────────────┘
```

- **Aucun backend propre** : site 100 % statique (HTML/CSS/JS vanilla), sans étape de build.
- Le client Supabase est créé une seule fois dans `supabase-client.js` et importé par les deux pages.
- La sécurité repose entièrement sur les **politiques RLS** (Row Level Security) de PostgreSQL.

---

## 3. Arborescence des fichiers

```
esihdedicaces/
├── index.html               Page publique (HTML + CSS intégré + 2 scripts d'animation)
├── script.js                Logique du formulaire et envoi vers Supabase
├── admin.html               Tableau de bord admin (HTML + CSS + script module)
├── supabase-client.js       Initialisation du client Supabase (URL + clé publique)
├── package.json             Script "start" + dépendances
├── DESIGN.md                Système de design (jetons + règles)
├── PRODUCT.md               Fiche produit (en créole)
├── supabase/
│   ├── config.toml          Configuration de la stack Supabase locale
│   └── migrations/
│       ├── 20261117193936_create_messages_table.sql
│       └── 20261128190000_enable_anonymous_submissions.sql
└── .claude/launch.json      Config d'aperçu (serveur sur le port 3000)
```

### Dépendances (`package.json`)

| Paquet | Type | Usage |
|---|---|---|
| `supabase` | dev | CLI Supabase (migrations, stack locale) |
| `firebase` | prod | **Non utilisé** : vestige de l'ancienne version, peut être retiré |

La bibliothèque cliente `@supabase/supabase-js@2.49.4` est importée depuis le CDN jsDelivr, pas depuis `node_modules`.

---

## 4. Page publique (`index.html` + `script.js`)

### Contenu de la page

1. **Titre animé** (motion design) : les mots montent de derrière une ligne invisible, le surlignage rose se trace et un petit cœur bat sur « kè ». Au changement de phrase, les mots redescendent et « kè w », commun aux deux phrases (« Pa kite pawòl yo rete nan kè w. » / « Lage kò w, pale ak tout kè w! »), glisse vers sa nouvelle place.
2. **Feuille de cahier** (`#notebookPaper`) contenant le formulaire `#dedicationForm` :

| Champ | Élément | Détails |
|---|---|---|
| Destinataire | `#recipient` | Facultatif → « Yon moun espesyal » si vide (max. 60 caractères en base) |
| Message | `#message` | Obligatoire, 500 caractères max., compteur `#charCounter` (alerte à partir de 480) |
| Anonymat | radios `name="anonymity"` | `anonymous` (par défaut) ou `identified` |
| Signature | `#name` | Visible seulement en mode `identified` → sinon « Anonim » (max. 35 caractères en base) |
| Envoi | `#shareBtn` | Spinner `#loader`, puis bannière de succès `#successMsg` (6 s) |

### Logique de `script.js`

1. Au clic sur **Voye Biyè a** : si le message est vide, le champ « tremble » (`.shake-field`) et rien n'est envoyé.
2. Sinon, le bouton est désactivé et un `INSERT` est fait dans `public.messages` :
   ```js
   supabase.from('messages').insert({ text, name, recipient, category, is_anonymous })
   ```
3. En cas de succès : bannière de confirmation, formulaire vidé, retour au mode anonyme.
4. En cas d'erreur : message `alert()` en créole et détail dans la console.

Aucun compte n'est nécessaire : l'insertion se fait avec le rôle Postgres `anon`.

---

## 5. Espace administrateur (`admin.html`)

### Connexion

- Formulaire e-mail + mot de passe → `supabase.auth.signInWithPassword()`.
- Après connexion, le script vérifie que `user.app_metadata.role === "admin"`. Sinon, la session est immédiatement fermée avec le message « Kont sa a pa gen dwa administratè ».
- Au chargement, une session existante est réutilisée si elle appartient à un admin (`syncSession`).
- Bouton de déconnexion `#logoutBtn`.

### Tableau de bord

- **Statistiques** : nombre total de dédicaces (`#totalCount`) et date de la plus récente (`#lastDate`).
- **Liste** des dédicaces sous forme de cartes : catégorie, destinataire, texte, signature, mode (« 100% Anonim » / « Siyen »), date.
- **Recherche instantanée** (`#searchFilter`) dans le texte, la signature, le destinataire et la catégorie (côté client).
- **Temps réel** : abonnement au canal `admin-messages-realtime` (`postgres_changes` sur `public.messages`) ; toute insertion, modification ou suppression recharge la liste.
- Tout le contenu affiché passe par `escapeHtml()` pour éviter les injections XSS.

> Les politiques RLS autorisent aussi la modification et la suppression par un admin, mais l'interface ne propose pas encore de boutons pour cela (voir §12).

---

## 6. Base de données Supabase

Projet distant : `https://hssynorpylrszmpogkpq.supabase.co` (configuré dans `supabase-client.js`).

### Table `public.messages`

| Colonne | Type | Défaut | Contrainte |
|---|---|---|---|
| `id` | `uuid` (PK) | `gen_random_uuid()` | |
| `user_id` | `uuid` → `auth.users` | aucun (depuis la migration 2) | `on delete set null` |
| `text` | `text` | | non nul, 1 à 500 caractères (sans espaces de bord) |
| `name` | `text` | `'Anonim'` | ≤ 35 caractères |
| `recipient` | `text` | `'Yon moun espesyal'` | ≤ 60 caractères |
| `category` | `text` | `'Kout Foud'` | une des 5 catégories (le formulaire n'a plus de choix : il envoie toujours `Kout Foud`) |
| `is_anonymous` | `boolean` | `true` | |
| `real_name` | `text` | `'Etidyan ESIH'` | non utilisé actuellement |
| `real_email` | `text` | `'pa presize'` | non utilisé actuellement |
| `created_at` | `timestamptz` | `now()` | |

**Index** : `created_at desc`, `category`, `user_id`.
**Realtime** : la table est ajoutée à la publication `supabase_realtime`.

### Migrations

1. **`20261117193936_create_messages_table.sql`** : crée la table, les index, les droits, active RLS et Realtime. À l'origine, seuls les utilisateurs connectés (Google) pouvaient insérer.
2. **`20261128190000_enable_anonymous_submissions.sql`** : supprime l'obligation d'être connecté, accorde `INSERT` au rôle `anon` et remplace la politique d'insertion.

### Politiques RLS en vigueur

| Opération | Rôles | Condition |
|---|---|---|
| `INSERT` | `anon`, `authenticated` | texte de 1 à 500 caractères |
| `SELECT` | `authenticated` | `auth.jwt() -> app_metadata ->> role = 'admin'` |
| `UPDATE` | `authenticated` | admin uniquement |
| `DELETE` | `authenticated` | admin uniquement |

Le rôle `anon` n'a **aucun** droit de lecture : un visiteur peut écrire mais ne peut jamais lire les dédicaces des autres.

---

## 7. Sécurité et confidentialité

- **Clé publique uniquement** : `supabase-client.js` contient la clé *publishable* (`sb_publishable_…`), conçue pour être exposée côté navigateur. La clé `service_role` / secrète ne doit **jamais** apparaître dans le code du site.
- **Anonymat** : aucune adresse e-mail ni identifiant n'est collecté auprès des visiteurs. Le mode « Mete non m » enregistre seulement le nom saisi librement.
- **Contrôle d'accès admin** : double vérification — côté client (`isAdminUser`) pour l'interface, et côté base (RLS sur `app_metadata.role`) pour les données. `app_metadata` n'est modifiable que par le serveur, un utilisateur ne peut donc pas s'auto-attribuer le rôle.
- **XSS** : les messages sont échappés avant affichage dans `admin.html`.
- **Secrets** : `.gitignore` exclut `.env*`, `node_modules/` et `.impeccable/`.

---

## 8. Créer un compte administrateur

1. Dans le dashboard Supabase → **Authentication → Providers**, vérifier que le fournisseur **Email** est activé.
2. **Authentication → Users → Add user** : créer l'utilisateur avec e-mail et mot de passe.
3. Lui donner le rôle admin via l'**éditeur SQL** :
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   where email = 'admin@exemple.com';
   ```
4. Se connecter sur `/admin.html`. (Si l'admin était déjà connecté, il doit se déconnecter/reconnecter pour que son jeton contienne le nouveau rôle.)

---

## 9. Développement local avec Supabase CLI

La CLI est installée en dépendance de développement (`npx supabase …`). Docker est requis pour la stack locale.

```powershell
npx supabase start
```

```powershell
npx supabase db reset
```

```powershell
npx supabase db push
```

| Commande | Effet |
|---|---|
| `start` | Lance Postgres (54322), API (54321), Studio (54323), Mailpit (54324) |
| `db reset` | Recrée la base locale et rejoue les migrations |
| `db push` | Applique les migrations au projet distant lié (`npx supabase link` au préalable) |
| `migration new <nom>` | Crée un nouveau fichier de migration |

Pour pointer le site vers la stack locale, remplacer temporairement l'URL et la clé dans `supabase-client.js` par celles affichées par `npx supabase start`.

> `config.toml` référence `./seed.sql` qui n'existe pas encore ; créez-le si vous voulez des données de test.

---

## 10. Déploiement

Le site est prêt pour **Netlify** (`netlify.toml` à la racine).

- **Build :** `npm run build` (script `scripts/build.mjs`) copie seulement les fichiers du site dans `dist/` : `index.html`, `admin.html`, `script.js`, `supabase-client.js`, `favicon.ico`, `robots.txt` et `assets/`. Le kit du logo, les captures et `node_modules` ne sont pas publiés.
- **Dossier publié :** `dist`. Node 22, sans les devDependencies (`NPM_FLAGS=--omit=dev`).
- **En-têtes :** politique de sécurité du contenu (Google Fonts, jsDelivr et Supabase autorisés), `nosniff`, `DENY` pour les iframes, HSTS. `/admin` n'est jamais indexé ni mis en cache ; les icônes de `assets/brand/` sont en cache 7 jours.
- **`/admin`** fonctionne sans `.html`.

Mettre en ligne :

1. Sur Netlify : **Add new site → Import an existing project → GitHub**, choisir `desirlloyd/esihdedicaces`, branche `main`. Les réglages sont lus dans `netlify.toml`.
2. Après le premier déploiement, ajouter l'URL Netlify dans Supabase → **Authentication → URL Configuration** (Site URL / Redirect URLs).
3. Vérifier que toutes les migrations de `supabase/migrations/` sont appliquées sur le projet distant.

Tester le build en local : `npm run build`, puis ouvrir `dist/` avec un serveur statique (`python -m http.server 3000 -d dist`).

Quand `script.js`, `supabase-client.js` ou `assets/desk-motion.*` changent, changer aussi la version `?v=` dans les liens pour que les navigateurs prennent la nouvelle copie.

---

## 11. Système de design

Détaillé dans `DESIGN.md` (en français, au format DESIGN.md avec jetons YAML). En résumé :

- **Concept** : « cahier de dédicaces » — nostalgie de l'école + tendresse de la Saint-Valentin.
- **Couleurs** : fond crème `#f9f5f0`, papier ivoire `#fefcf8`, lignes bleues `#cfdded` (interligne 36 px), marge rouge `rgba(244,63,94,.45)`, encre `#1e293b`, bordeaux `#4c0519`/`#881337`, rose `#e11d48`, touches dorées `#b45309`/`#fbbf24`.
- **Typographies** : *Fraunces* (titres), *Caveat* (écriture manuscrite), *Plus Jakarta Sans* (interface).
- **Accessibilité** : contrastes visés WCAG AAA, `aria-live` sur la confirmation, respect de `prefers-reduced-motion`.

---

## 12. Points d'attention et pistes d'amélioration

- **Dépendance `firebase` inutilisée** dans `package.json` → `npm uninstall firebase`.
- **Colonnes `real_name` / `real_email`** jamais remplies : à supprimer ou à exploiter.
- **Pas de modération dans l'UI** : ajouter des boutons Supprimer / Masquer dans `admin.html` (les droits RLS existent déjà).
- **Anti-spam** : l'insertion anonyme n'a aucune limite de fréquence. Envisager un CAPTCHA (hCaptcha/Turnstile via Supabase) ou une Edge Function avec limitation de débit.
- **Pas de modération du contenu** avant affichage : si les dédicaces doivent un jour être publiées, prévoir une colonne `approved`.
- **Rechargement complet** à chaque événement Realtime : correct à petite échelle, à optimiser (mise à jour incrémentale, pagination) si le volume augmente.
- **`seed.sql` manquant** référencé dans `supabase/config.toml`.
