// scripts/validate-molecules.mjs
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOLECULES_DIR = join(__dirname, '..', 'src', 'data', 'molecules');

const SOURCE_PREFIX = /^(PMID|DOI|FDA|EMA|ANSM|CredibleMeds|CPIC|DPWG|StatPearls|HUG|CBIP):/;
const DATE_FORMAT = /^\d{4}-\d{2}$/;
const PD_CODES = new Set([
  'QT-KR', 'QT-PR', 'QT-CR', 'QT-SR',
  'sero', 'sero-faible', 'sero-modere',
  'resp',
  'ACB-1', 'ACB-2', 'ACB-3',
  'seuil-ep', 'seuil-ep-sevrage',
  'hepatotox', 'nephrotox', 'myocardite',
  'CI-IMAO', 'CI-fluvoxamine', 'CI-sildenafil', 'CI-grossesse',
  'teratogene',
  'SJS-Lyell-HLA-B1502', 'DRESS-HLA-A3101',
  'fenetre-etroite', 'mesusage-documented', 'dependance-mu-opioide',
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
