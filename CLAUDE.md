# CLAUDE.md — MetaboScope
> **Lis ce fichier en entier avant toute modification.** Dernière mise à jour : 2026-04-27.

---

## 0. Démarrage de session — à lire dans cet ordre

À chaque ouverture de session Claude Code dans ce repo, **lire ces fichiers dans l'ordre suivant** avant toute action :

1. **`CLAUDE.md`** *(ce fichier)* — identité du projet, stack, règles qualité, état d'avancement, reprise.
2. **`DATA_SCHEMA.md`** — schéma JSON v2 normatif des molécules (obligatoire avant toute modif de données).
3. **`INSTRUCTIONS_PROJET_METABOSCOPE.md`** — contexte clinique étendu, cibles utilisateur, hiérarchie des sources, méthodologie de production des JSON. Lecture recommandée pour toute session "données" ou "ajout molécule".
4. **`SETUP.md`** — référence de scaffolding initial (déjà appliqué). À consulter si on doit re-scaffolder ou reproduire la config sur un autre poste.
5. **JSON molécules concernés** dans `src/data/molecules/` — *avant* toute réponse sur une molécule précise.

> Règle : ne **jamais** modifier `src/data/molecules/*.json` sans `git diff` préalable et validation contre le schéma.

---

## 1. Identité du projet

PWA d'aide à la décision clinique sur la métabolisation médicamenteuse, pour pharmacologues cliniciens et addictologues AP-HP (USCA / ELSA, Pitié-Salpêtrière). Aucun référentiel français n'intègre : psychotropes + voies non-CYP + drogues/NPS + PGx CPIC actionnable + alertes PD (QT/séro/resp/ACB). Le tableau HUG Genève 2020 est la référence de service à dépasser.

**Porteur unique : JC** (psychiatre addictologue, AP-HP). Poste verrouillé Windows 11, pas de droits admin. Git Portable + Claude Code. Repo : `C:\Users\4070521\Documents\MetaboScope` (hors OneDrive). Remote : `https://github.com/jcluisada-cmd/MetaboScope.git`.

---

## 2. Stack imposé

```
React 18 + Vite 5 + TypeScript + Tailwind CSS 3
PWA  : service worker + manifest (Workbox via vite-plugin-pwa)
Routing : react-router-dom v6
Stockage offline : Dexie.js (IndexedDB) — base pour cache utilisateur futur
Tests : Vitest + Testing Library (jsdom)
Build : Vite / esbuild / PostCSS
```

Contraintes absolues :
- **Offline-first** — Wi-Fi AP-HP instable, l'app doit fonctionner hors ligne après premier chargement.
- **Pas de backend** — données packagées dans `src/data/molecules/*.json`, pas de fetch externe.
- **Pas de données patient** — aucun formulaire ne persiste ni ne transmet des noms/identifiants.
- **Pas de télémétrie** — aucun appel sortant vers GA, Sentry public, etc.
- **Mobile-first** — Samsung Galaxy Tab S7 FE (DeX) + smartphones personnels.
- **Pas de CDN ni Google Fonts** — `system-ui` uniquement.

---

## 3. Palette visuelle (identité USCA)

| Rôle | Hex | Tailwind |
|------|-----|----------|
| Navy fond / headers | `#0f1e33` → `#1e3a5f` | `navy-900` / `navy-800` / `navy-700` |
| Teal actions / accents | `#0d9488` → `#14b8a6` | `teal-600` / `teal-500` / `teal-400` |
| Amber alertes / zones grises / PGx | `#f59e0b` → `#d97706` | Tailwind par défaut `amber-*` |
| Red CI absolues | `#dc2626` | Tailwind par défaut `red-*` |
| Gray texte / bordures | échelle Tailwind standard | `gray-*` |

Custom dans `tailwind.config.ts` : `navy.*`, `teal.*` étendus. `amber/red/gray` = défaut Tailwind.

---

## 4. Structure du projet (état 2026-04-27)

```
MetaboScope/
├── CLAUDE.md                     ← point d'entrée Claude Code (ce fichier)
├── DATA_SCHEMA.md                ← schéma JSON v2 normatif
├── INSTRUCTIONS_PROJET_METABOSCOPE.md  ← contexte clinique étendu
├── SETUP.md                      ← référence scaffold (déjà appliqué)
├── package.json / tsconfig*.json / vite.config.ts / tailwind.config.ts / postcss.config.js / vitest.config.ts
├── index.html
├── public/
│   ├── favicon.svg
│   ├── icons/icon.svg            ← icône PWA (SVG, scalable, "any maskable")
│   └── _redirects                ← Netlify SPA fallback
├── src/
│   ├── main.tsx                  ← entry React + BrowserRouter
│   ├── App.tsx                   ← routes / /interactions /substances
│   ├── index.css                 ← Tailwind layers + scrollbar custom + .focus-ring
│   ├── vite-env.d.ts
│   ├── data/
│   │   ├── index.ts              ← agrège les 5 JSON, expose ALL_MOLECULES, MOLECULES_BY_ID, CLASSES, SUBSTANCES, searchMolecules()
│   │   └── molecules/            ← 5 JSON consolidés (NE PAS MODIFIER sans git diff)
│   │       ├── molecules_opioides_tso.json                    ✅ 18 mol.
│   │       ├── molecules_antidepresseurs.json                  ✅ 14 mol.
│   │       ├── molecules_antipsychotiques.json                 ✅ 18 mol.
│   │       ├── molecules_thymoregulateurs_anticonvulsivants.json ✅ 13 mol.
│   │       └── molecules_bzd_hypnotiques.json                  ✅ session 5
│   ├── types/
│   │   └── molecule.ts           ← interfaces TS du schéma v2 (variants string|array tolérés)
│   ├── utils/
│   │   ├── scoring.ts            ← scoreQT, scoreSero, scoreResp, scoreAcb, scoreSeuilEp, detectPkPairs, findDocumentedInteractions
│   │   └── pgx.ts                ← isCpicNiveauA, crossPgxWithGenotype, variantsToString
│   ├── components/
│   │   ├── Layout.tsx            ← navbar bottom (mobile) + horizontal (desktop) + Disclaimer + OfflineBanner
│   │   ├── Disclaimer.tsx        ← disclaimer clinique (DISCLAIMER_TEXT exporté)
│   │   └── OfflineBanner.tsx     ← bandeau si !navigator.onLine
│   └── pages/
│       ├── HomePage.tsx          ← landing + nav modules + statut
│       ├── InteractionPage.tsx   ← STUB — à implémenter Module 2
│       └── SubstancesPage.tsx    ← liste filtrée par classe (substances/NPS)
└── tests/
    └── setup.ts                  ← @testing-library/jest-dom
```

---

## 5. État de l'application — 2026-04-27

Build production : ✅ `npm run build` → `dist/` 334 KiB JS gzip 87 KiB · CSS 10 KiB · SW généré · 10 entrées précachées (~342 KiB).

| Bloc | État | Notes |
|---|---|---|
| Scaffold Vite + React + TS + Tailwind v3 | ✅ | `npm run build` OK |
| PWA (vite-plugin-pwa, Workbox) | ✅ | manifest + SW générés ; CacheFirst sur `/molecules/*.json` |
| Icônes PWA (SVG `any maskable`) | ✅ | `public/icons/icon.svg` + `public/favicon.svg` |
| Types TypeScript schéma v2 | ✅ | `src/types/molecule.ts` |
| Index de données + recherche | ✅ | `searchMolecules()`, normalisation accents, tri exact > préfixe DCI > préfixe synonyme > contient |
| Helpers scoring PD | ✅ | QT (KR=3 PR=2 CR=1 SR=1, rouge si ≥3 ou 2 KR), séro, resp triade, ACB (≥3 ambre / ≥6 rouge), seuil-ep |
| Helpers PGx | ✅ | match phénotype génotype-utilisateur ↔ guideline |
| Layout mobile-first + nav + disclaimer + offline | ✅ | navbar bottom mobile / horizontale desktop |
| **Module 1 — Recherche + MoleculeCard** | ❌ | UI à construire (helper `searchMolecules` prêt) |
| **Module 2 — Vérificateur co-prescription** | ❌ | UI à construire (tous les helpers de scoring prêts) |
| Module 3 — Substances | ⚠️ | Stub : liste plate par filtre de classe — fiche détaillée à venir |
| First-use disclaimer screen (localStorage flag) | ❌ | À implémenter |
| Tests smoke (MoleculeCard, scoring, data) | ❌ | À écrire |
| Bannière offline | ✅ | `OfflineBanner.tsx` |

---

## 6. Schéma JSON molécule (v2) — résumé

Voir `DATA_SCHEMA.md` pour le schéma complet. Champs obligatoires (extrait) :

```typescript
interface Molecule {
  id: string;                    // "classe_abrev_dci"
  nom_dci: string;
  synonymes: string[];
  classe: string;
  statut_fr: string;             // "Liste I" | "Liste II" | "Stupéfiants" | ...
  phase1_cyp: CYPEntry[];
  phase1_non_cyp: NonCYPEntry[];
  phase2: Phase2Entry[];
  transporteurs: TransporteurEntry[];
  inhibiteur: InhibEntry[];
  inducteur: InductEntry[];
  metabolite_actif: MetaboliteActif;
  pharmacogenetique: PGxEntry[];
  interactions_specifiques: InteractionEntry[];  // JAMAIS vide
  alertes_pd: AlertePD[];
  niveau_preuve_global: NiveauPreuve;
  sources_principales: string[];  // JAMAIS "ND" ici
  zone_grise: boolean;
  derniere_maj: string;          // "YYYY-MM"
  champ_manquants: string[];
}
```

**Particularité de typage rencontrée dans les JSON existants** : `pharmacogenetique[].variants` peut être `string` (ex. `"S145C, L311V"`) OU `string[]`. Les types TS l'autorisent en union (`string | string[]`).

**Wrapper de fichier** : chaque JSON est `{ "_metadata": {...}, "molecules": [Molecule, ...] }`.

**Vocabulaire alertes PD (codes compacts) :**
`QT-KR` / `QT-PR` / `QT-CR` / `QT-SR` | `sero` / `sero-faible` / `sero-modere` | `resp` | `ACB-1/2/3` | `seuil-ep` / `seuil-ep-sevrage` | `hepatotox` / `nephrotox` / `myocardite` | `CI-IMAO` / `CI-fluvoxamine` / `CI-sildenafil` / `CI-grossesse` | `teratogene` | `SJS-Lyell-HLA-B1502` / `DRESS-HLA-A3101` | `fenetre-etroite` | `mesusage-documented` | `dependance-mu-opioide` | `myelopathie-B12`

---

## 7. Trois modules de l'app

**Module 1 — Recherche par molécule** (à implémenter)
Autocomplete DCI + noms commerciaux + synonymes NPS. Fiche complète : profil métabolique + PGx + alertes PD + sources PMID/DOI cliquables + badge zone grise par cellule.

**Module 2 — Vérificateur de co-prescription** (à implémenter — helpers prêts)
2 à 6 molécules. Interactions PK (substrat commun, inhibition/induction) + alertes PD cumulées :
- QT cumulé : KR=3, PR=2, CR=1, SR=1 → rouge si total ≥ 3 ou ≥ 2 KR
- Score sérotonine : triade ISRS/IRSNA/IMAO/opioïdes séro/linézolide/triptans
- Triade resp : BZD + opioïde + CNS dépresseur → rouge systématique
- ACB cumulé : ambre ≥ 3, rouge ≥ 6
- Seuil épileptogène
- Si génotype CYP2D6/2C19/2B6 renseigné : croiser avec PGx CPIC niveau A

**Module 3 — Substances** (stub en place)
Drogues licites/illicites : alcool 3 phases (aigu/chronique/sevrage), cocaïne/cocaéthylène/crack (AEME), MDMA (MBI CYP2D6 irréversible, fenêtre 10j), cannabis THC/CBD, héroïne/6-MAM, GHB, kétamine, psilocybine, NPS… Filtre actuel : regex sur classes contenant `nps|drogue|alcool|cannabi|opioïde stupéfiant|hallucinog|dissociatif|stimulant illicite|stupéfiant|cathinone|nitazène`.

---

## 8. Base de données molécules (état 2026-04-27)

**77 molécules consolidées sur 5 fichiers — source de vérité = JSON Claude, sessions 1-5.**

| Fichier | Molécules | Statut |
|---------|-----------|--------|
| molecules_opioides_tso.json | 18 | ✅ validé |
| molecules_antidepresseurs.json | 14 | ✅ validé |
| molecules_antipsychotiques.json | 18 | ✅ validé |
| molecules_thymoregulateurs_anticonvulsivants.json | 13 | ✅ validé |
| molecules_bzd_hypnotiques.json | ~13 | ✅ session 5 |

Sessions suivantes prévues :
- S6 : psychostimulants (~8) — `molecules_psychostimulants.json`
- S7 : drogues classiques — **CRITIQUE USCA** (alcool 3 phases, cocaïne 3 entités, MDMA fenêtre MBI 10j)
- S8 : hallucinogènes / dissociatifs (~10)
- S9 : GHB / dérivés (~4)
- S10 : NPS cathinones (~8)
- S11 : NPS opioïdes / BZD — **CRITIQUE USCA** (~10)
- S12 : NPS cannabinoïdes / autres (~8)
- S13 : autres (N2O, kava, kratom, phénibut, NAC, poppers) (~6)

**Total projeté : ~140 molécules en v1.0.**

---

## 9. Règles qualité — INVARIANTS

Ces règles ne souffrent AUCUNE exception :

1. **Pas de PMID inventé** — si pas de source vérifiée → `zone_grise: true` + code `AN` ou `ND` sur le champ
2. **`sources_principales[]` ne contient jamais `"ND"`** — si source introuvable, reclasser le champ comme zone grise
3. **`interactions_specifiques[]` jamais vide** — mettre a minima les interactions cliniquement pertinentes documentées
4. **PGx niveau A CPIC = recommandation verbatim** (pas juste un code)
5. **6β-naltrexol** (pas 6β-naltrexone) via AKR1C4 — jamais CYP
6. **Alcool = 3 entités distinctes** : aigu / chronique / sevrage
7. **Cocaïne = 3 entités** : seule / cocaéthylène / crack-AEME
8. **MDMA CYP2D6 = MBI irréversible**, fenêtre de récupération 10 jours
9. **Baclofène : QT-CR** (CredibleMeds, ajouté session 1)
10. **Zones grises obligatoires** : AKR1C4 polymorphismes, OPRM1 A118G, CYP2A6 PGx

**Hiérarchie sources en cas de conflit :**
CPIC > CredibleMeds > FDA Drug Interaction Table > JSON Claude > ChatGPT DR

**Codes niveau de preuve :**
`IVH-C` (in vivo humain contrôlé) > `IVH-O` (observationnel) > `CAS` (cas cliniques) > `FOR` (forensique) > `IVA` (animal) > `IVT` (in vitro) > `AN` (analogie) > `ND`

---

## 10. Ce que Claude NE DOIT PAS faire

- Inventer un PMID, DOI, ou source
- Combler silencieusement un champ manquant par inférence non signalée
- Proposer stocker/transmettre des données patient
- Proposer un backend distant ou intégration SaaS sans validation RSSI AP-HP
- Écraser un JSON existant sans vérification git diff + validation schéma
- Recommander une posologie concrète
- Utiliser `localStorage` / `sessionStorage` pour des données sensibles
- Ajouter de la télémétrie
- Importer une dépendance hors liste blanche (React/Vite/Tailwind/Dexie/react-router/Vitest/vite-plugin-pwa) sans justification

---

## 11. Disclaimer clinique (à afficher dans l'UI)

> *MétaboScope est un outil d'aide à la décision. Il ne se substitue pas au jugement clinique du prescripteur. Les recommandations pharmacogénétiques nécessitent confirmation par le laboratoire de pharmacogénomique. Les données sur les NPS sont par nature évolutives. Validation pharmacien clinicien recommandée pour toute co-prescription à haut risque.*

Doit apparaître : page d'accueil, pied de chaque fiche molécule, écran d'installation PWA. Texte exporté depuis `src/components/Disclaimer.tsx` (`DISCLAIMER_TEXT`).

---

## 12. Commandes utiles

```bash
# Installation initiale (déjà fait)
npm install

# Dev server
npm run dev          # → http://localhost:5173

# Build prod + service worker
npm run build

# Prévisualiser le build
npm run preview

# Tests
npm run test         # vitest run
npm run test:watch
npm run test:ui      # Vitest UI

# Type-check seul
npx tsc -b

# Validation JSON molécules (script à créer si besoin)
npm run validate:molecules
```

---

## 13. Reprise — TODO prioritaire

Au démarrage de la prochaine session, attaquer dans cet ordre :

1. **Module 1 — Recherche + MoleculeCard** (`src/pages/SearchPage.tsx`, `src/components/MoleculeCard.tsx`)
   - Champ autocomplete (debounce 150 ms) consommant `searchMolecules()`
   - `MoleculeCard` : sections phase1 CYP / phase1 non-CYP / phase2 / transporteurs / inhibiteur / inducteur / metabolite actif / pharmacogénétique / interactions spécifiques / alertes PD
   - Sources cliquables : `PMID:1234567` → `https://pubmed.ncbi.nlm.nih.gov/1234567/` ; `DOI:...` → `https://doi.org/...`
   - Badge "Zone grise" ambre par cellule où `zone_grise: true` (sur PGx en particulier)
   - Alertes PD = badges colorés (rouge `QT-KR`/`CI-*`/`teratogene`, ambre QT-PR/QT-CR/séro/ACB-2/3, jaune QT-SR/sero-faible/ACB-1, neutre autres)
   - Disclaimer compact en pied de fiche

2. **Module 2 — Vérificateur de co-prescription** (`src/pages/InteractionPage.tsx`)
   - Sélecteur multi-molécules (2-6) — réutilise l'autocomplete du Module 1
   - Cartes résultats : QT cumulé, séro, resp triade, ACB, seuil-ep — chaque carte affiche `severity` + `rationale` + détail par molécule
   - Section "Paires PK" depuis `detectPkPairs()`
   - Section "Interactions documentées" depuis `findDocumentedInteractions()`
   - Optionnel : champ génotype (CYP2D6 / CYP2C19 / CYP2B6) → `crossPgxWithGenotype()`

3. **Module 3 — Substances** (enrichir `src/pages/SubstancesPage.tsx`)
   - Réutiliser `MoleculeCard` (clic sur item → détail)
   - Badge "Données évolutives" sur les classes contenant `NPS|cathinone|nitazène`

4. **Écran first-use disclaimer**
   - Composant `<DisclaimerGate>` qui bloque l'app au premier lancement, accepte un clic "J'ai compris", persiste un flag `localStorage` `disclaimer_accepted` (✅ flag UI, pas de donnée patient)

5. **Tests smoke**
   - `tests/data.test.ts` : chargement des 5 JSON, unicité des `id`, `interactions_specifiques` jamais vide, `sources_principales` ne contient pas `"ND"`
   - `tests/scoring.test.ts` : QT cumulé sur jeux de test (KR+PR=5 → rouge, 2×KR → rouge, PR+CR=3 → rouge, CR+SR=2 → ambre)
   - `tests/MoleculeCard.test.tsx` : render sans crash avec une molécule mockée

6. **Script de validation JSON**
   - `scripts/validate-molecules.js` (mentionné dans `DATA_SCHEMA.md`) : champs obligatoires, format sources, unicité `id`, pas de `ND` dans `sources_principales`

---

## 14. Conventions UI (Tailwind)

- Classes principales : `bg-navy-900` (fond app), `bg-navy-800` (cards), `border-navy-700`, `text-teal-400` (accents), `text-amber-300` (zones grises / disclaimer), `text-red-400` (CI absolues)
- Focus visible : utility `.focus-ring` (définie dans `index.css`)
- Mobile-first : navbar fixe en bas (`fixed bottom-0`) en mobile, horizontale en desktop (`sm:`)
- Breakpoint principal : `sm:` (≥640px) pour basculer mobile→tablet/desktop
- Aucun `<a target="_blank">` sans `rel="noopener noreferrer"`
- Tous les éléments interactifs : `aria-label`, navigation clavier, focus visible

---

## 15. Démarrage rapide (rappel)

```bash
git pull
npm install            # si node_modules absent
npm run dev            # http://localhost:5173
```

Pour la suite : voir §13 — la prochaine tâche est l'implémentation du Module 1.
