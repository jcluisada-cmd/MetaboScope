# Export MetaboScope → USCA-Connect

Ce dossier contient tout ce qu'il faut pour intégrer **MetaboScope** dans
**USCA-Connect** comme sous-app autonome appelée en iframe.

## Structure

```
Export/
├── README.md            ← (ce fichier) — vue d'ensemble
├── INTEGRATION.md       ← guide pas à pas pour copier-patcher USCA-Connect
└── metaboscope/         ← le sous-app prêt à copier dans USCA-Connect/
    ├── dist/            ← build statique portable (chemins relatifs, ~600 KB)
    ├── src/, public/, tests/, scripts/
    ├── package.json, vite.config.ts, tsconfig*.json, ...
    ├── DATA_SCHEMA.md
    └── INSTRUCTIONS_PROJET_METABOSCOPE.md
```

## Usage rapide

1. Lire **`INTEGRATION.md`** (15 min) — il décrit l'architecture choisie, les
   patches exacts à appliquer dans `staff/toolbox.html` et `sw.js`, et la
   checklist de validation post-déploiement.

2. Copier `Export/metaboscope/` → `USCA-Connect/metaboscope/`.

3. Appliquer les 2 patches (toolbox.html + sw.js) listés dans INTEGRATION.md.

4. Tester en local (`python -m http.server 8080` depuis USCA-Connect/), puis
   commit + push.

## Différences vs le repo MetaboScope d'origine

| Point | Repo MetaboScope d'origine | Cette copie (`metaboscope/`) |
|---|---|---|
| `vite.config.ts` `base` | `/` (racine) | `'./'` (relatif, portable) |
| `vite-plugin-pwa` | activé (SW + manifest générés) | **désactivé** (USCA-Connect a déjà son SW) |
| `index.html` favicon paths | `/favicon.svg` | `./favicon.svg` |
| Tout le reste (sources, scripts, tests, JSON, configs TS, Tailwind) | identique | identique |

## Limites & questions ouvertes

Voir §Limites connues dans `INTEGRATION.md` :
- Pas de propagation du thème clair/sombre USCA → MetaboScope (v1.1 si besoin).
- Bundles JS hashés non pré-cachés (cache-first runtime à la place).
- Pas de SPA fallback pour deep-links sous `metaboscope/dist/*` (workaround `_redirects`).
- Validate-molecules / tests manuels (pas de CI Node côté USCA-Connect).

Aucune de ces limites n'est bloquante pour la v1 d'intégration.
