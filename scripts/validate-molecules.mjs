// scripts/validate-molecules.mjs
//
// Vocabulaire schéma v2 (post-cascade T1 du 2026-04-28) :
// - SOURCE_PREFIX accepte les préfixes documentés dans CLAUDE.md §9 + extensions
//   PMC/NBK/EMCDDA validées sessions 1-5
// - PD_CODES couvre les 22 codes du plan §6 + ~40 codes additionnels validés
//   cliniquement (antipsychotiques, anticonvulsivants, BZD, divers)
// - Convention codes : kebab-case ASCII pur, pas de diacritiques
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOLECULES_DIR = join(__dirname, '..', 'src', 'data', 'molecules');

const SOURCE_PREFIX = /^(PMID|DOI|FDA|EMA|ANSM|CredibleMeds|CPIC|DPWG|StatPearls|HUG|CBIP|PMC|NBK|EMCDDA):/;
const DATE_FORMAT = /^\d{4}-\d{2}$/;
const PD_CODES = new Set([
  // QT (plan §6)
  'QT-KR', 'QT-PR', 'QT-CR', 'QT-SR',
  // Sérotoninergique (plan §6)
  'sero', 'sero-faible', 'sero-modere',
  // Respiration (plan §6)
  'resp',
  // ACB cumul anticholinergique (plan §6)
  'ACB-1', 'ACB-2', 'ACB-3',
  // Seuil épileptogène (plan §6)
  'seuil-ep', 'seuil-ep-sevrage',
  // Toxicités d'organe (plan §6 + extension)
  'hepatotox', 'hepatotox-POLG',
  'nephrotox',
  'myocardite',
  // Contre-indications absolues (plan §6 + extension)
  'CI-IMAO', 'CI-fluvoxamine', 'CI-sildenafil', 'CI-grossesse', 'CI-alcool',
  // Tératogénicité (plan §6 + phénotypes spécifiques)
  'teratogene', 'teratogene-Ebstein', 'teratogene-hydantoine',
  // Hypersensibilité grave (plan §6 + extension)
  'SJS', 'SJS-Lyell-HLA-B1502',
  'DRESS', 'DRESS-HLA-A3101',
  'SMN',
  // Mésusage / dépendance (plan §6 + extension)
  'fenetre-etroite',
  'mesusage-documented',
  'dependance', 'dependance-documented', 'dependance-mu-opioide',
  // Antipsychotiques (extension sessions 1-5)
  'agranulocytose', 'akathisie', 'aggressivite-boxed-warning',
  'sedation', 'sedation-profonde',
  'sialorrhee', 'bronchospasme-voie-inhalee',
  'hypotension-orthostatique',
  'metabolique', 'metabolique-prise-poids', 'diabete',
  'hyperprolactinemie',
  'thyroide-hypo',
  'SEP',
  'impulsivite', 'idees-suicidaires',
  // Anticonvulsivants (extension sessions 1-5)
  'hyponatremie-SIADH',
  'glaucome-aigu', 'glaucome-angle-ferme',
  'lithiase-renale', 'acidose-metabolique', 'perte-poids',
  'troubles-cognitifs', 'cerebelleux-dose-dependant', 'hyperplasie-gingivale',
  'titration-lente-obligatoire',
  'troubles-neuropsy-agressivite', 'troubles-psychiatriques',
  'pancreatite', 'hyperammonemie',
  // BZD / hypnotiques (extension sessions 1-5)
  'amnesie-anterograde', 'parasomnies-complexes', 'somnambulisme',
  'chute-sujet-age', 'sujet-age-risque-confusion',
  'sevrage-BZD-like', 'sevrage-possible-si-arret-brutal',
  'soumission-chimique',
  'anesthesie',
  // Divers (extension)
  'CV-HTA', 'HTA-dose-dep',
  'demi-vie-longue',
  'myelopathie-B12',
]);

const errors = [];
const allIds = new Set();
let total = 0;

const files = readdirSync(MOLECULES_DIR).filter(f => f.endsWith('.json'));

for (const file of files) {
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(join(MOLECULES_DIR, file), 'utf8'));
  } catch (e) {
    errors.push(`[${file}] JSON invalide : ${e.message}`);
    continue;
  }
  if (!parsed.molecules || !Array.isArray(parsed.molecules)) {
    errors.push(`[${file}] Wrapper { _metadata, molecules: [] } manquant`);
    continue;
  }
  for (const m of parsed.molecules) {
    total++;
    const ctx = `[${file} → ${m.id ?? 'SANS_ID'}]`;
    for (const f of ['id', 'nom_dci', 'classe', 'statut_fr', 'derniere_maj']) {
      if (!m[f]) errors.push(`${ctx} champ obligatoire absent : ${f}`);
    }
    if (m.id) {
      if (allIds.has(m.id)) errors.push(`${ctx} id dupliqué`);
      allIds.add(m.id);
    }
    if (!Array.isArray(m.interactions_specifiques) || m.interactions_specifiques.length === 0) {
      errors.push(`${ctx} interactions_specifiques vide (invariant §9.3)`);
    }
    if (Array.isArray(m.sources_principales)) {
      for (const s of m.sources_principales) {
        if (s === 'ND') errors.push(`${ctx} sources_principales contient "ND" (invariant §9.2)`);
        if (!SOURCE_PREFIX.test(s)) errors.push(`${ctx} source mal formée : "${s}"`);
      }
    }
    if (m.derniere_maj && !DATE_FORMAT.test(m.derniere_maj)) {
      errors.push(`${ctx} derniere_maj : format YYYY-MM attendu, reçu "${m.derniere_maj}"`);
    }
    if (Array.isArray(m.alertes_pd)) {
      for (const code of m.alertes_pd) {
        if (!PD_CODES.has(code)) errors.push(`${ctx} alertes_pd code inconnu : "${code}"`);
      }
    }
  }
}

console.log(`Validation : ${total} molécules dans ${files.length} fichiers`);
if (errors.length === 0) {
  console.log('✓ Tous les invariants respectés');
  process.exit(0);
} else {
  console.error(`\n✗ ${errors.length} erreur(s) :\n`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
