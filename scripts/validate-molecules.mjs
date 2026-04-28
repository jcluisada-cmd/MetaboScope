import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOLECULES_DIR = join(__dirname, '..', 'src', 'data', 'molecules');

const SOURCE_PREFIX = /^(PMID|DOI|FDA|EMA|ANSM|CredibleMeds|CPIC|DPWG|StatPearls|HUG|CBIP|PMC|NBK|EMCDDA):|^(PMC|NBK)\d+$|^[A-Z].*:(.*|$)/;
const SOURCE_INTERNAL = /^(Gemini|Mise_à_jour|Plan_de_recherche|Rapport)[\w\-\s]*/;
const DATE_FORMAT = /^\d{4}-\d{2}$/;
const PD_CODES = new Set([
  // Allongement QT
  'QT-KR', 'QT-PR', 'QT-CR', 'QT-SR',
  // Sérotonine
  'sero', 'sero-faible', 'sero-modere', 'sero-ISRS-additif',
  // Respiration
  'resp', 'resp-avec-opioides-FDA-2019',
  // ACB (anticholinergique)
  'ACB-1', 'ACB-2', 'ACB-3', 'ACB-3-Boustani-2012',
  // Seuil épileptogène
  'seuil-ep', 'seuil-ep-sevrage', 'seuil-ep-forte-dose', 'seuil-ep-sevrage-paradoxal',
  // Hépatotoxicité
  'hepatotox', 'hepatotox-contexte-alcool', 'hepatotox-POLG',
  // Néphrotoxicité
  'nephrotox', 'nephrotox-contexte', 'nephrotox-IEC-AINS',
  // Autres toxicités cardiologiques
  'myocardite', 'CV-HTA', 'HTA-dose-dep',
  // Contre-indications absolues
  'CI-IMAO', 'CI-fluvoxamine', 'CI-sildenafil', 'CI-grossesse', 'CI-alcool',
  // Tératogénicité
  'teratogene', 'teratogene-Ebstein', 'teratogene-ANSM-2018', 'teratogene-hydantoine',
  // Syndromes graves
  'SJS-Lyell-HLA-B1502', 'SJS-rare', 'DRESS-HLA-A3101', 'DRESS', 'SMN',
  // Autres variantes étroites
  'fenetre-etroite', 'fenetre-etroite-0.6-1.2mmol/L',
  // Mésusage documenté
  'mesusage-documented', 'mésusage-documented', 'mesusage-ordonnance-securisee-FR-2021', 'dépendance-documented', 'dependance-mu-opioide', 'dependance', 'dépendance-possible',
  // Effets spécifiques atypiques / antipsychotiques
  'agranulocytose', 'agranulocytose-rare',
  'akathisie', 'aggressivite-boxed-warning', 'impulsivité', 'idees-suicidaires',
  'hyperprolactinémie', 'hyperprolactinémie-marquée',
  'sédation', 'sédation-profonde',
  'sialorrhée', 'bronchospasme-voie-inhalée',
  'hypotension-orthostatique',
  'métabolique', 'métabolique-prise-poids', 'diabète',
  'thyroide-hypo',
  // Anticonvulsivants spécifiques
  'hyponatremie-SIADH', 'glaucome-aigu', 'glaucome-angle-ferme', 'lithiase-renale', 'acidose-metabolique', 'perte-poids',
  'troubles-cognitifs-paraphasie', 'cerebelleux-dose-dependant', 'hyperplasie-gingivale',
  'titration-lente-obligatoire',
  'troubles-neuropsy-agressivite', 'troubles-neuropsy-historique', 'troubles-psychiatriques',
  // BZD / hypnotiques spécifiques
  'amnésie-antérograde', 'parasomnies-complexes', 'somnambulisme',
  'chute-sujet-agé', 'sujet-âgé-risque-confusion',
  'sevrage-BZD-like', 'sevrage-possible-si-arrêt-brutal',
  // Autres
  'myelopathie-B12',
  'SEP', 'anesthésie', 'goût-amer-métallique',
  'demi-vie-longue-90h', 'demi-vie-longue-105h',
  'persistance-post-arrêt-3-semaines',
  'pancreatite',
  'hyperammonémie',
  'soumission-chimique',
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
        if (!SOURCE_PREFIX.test(s) && !SOURCE_INTERNAL.test(s)) {
          errors.push(`${ctx} source mal formée : "${s}"`);
        }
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
