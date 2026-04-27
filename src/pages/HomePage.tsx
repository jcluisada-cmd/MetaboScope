import { Link } from 'react-router-dom'
import { ALL_MOLECULES, CLASSES } from '../data'

export function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-navy-700 bg-navy-800/60 p-5">
        <h1 className="text-2xl font-semibold text-teal-400">
          MétaboScope — base v0.1
        </h1>
        <p className="mt-2 text-sm text-gray-300 leading-relaxed">
          Aide à la décision clinique sur la métabolisation médicamenteuse —
          USCA / ELSA, Pitié-Salpêtrière. Trois modules : recherche par molécule,
          vérificateur de co-prescription, base substances/NPS.
        </p>
        <p className="mt-3 text-xs text-gray-400">
          {ALL_MOLECULES.length} molécules consolidées · {CLASSES.length} classes
          thérapeutiques · données empaquetées (offline-first).
        </p>
      </section>

      <section className="rounded-lg border border-navy-700 bg-navy-800/30 p-5">
        <h2 className="text-lg font-semibold text-gray-100">Modules</h2>
        <ul className="mt-3 grid sm:grid-cols-3 gap-3 text-sm">
          <li>
            <Link
              to="/"
              className="block rounded-md border border-navy-700 hover:border-teal-500 p-3 focus-ring"
            >
              <div className="font-medium text-teal-400">Recherche</div>
              <p className="text-xs text-gray-400 mt-1">
                Autocomplete DCI / synonymes / NPS, fiche complète par molécule.
              </p>
            </Link>
          </li>
          <li>
            <Link
              to="/interactions"
              className="block rounded-md border border-navy-700 hover:border-teal-500 p-3 focus-ring"
            >
              <div className="font-medium text-teal-400">Interactions</div>
              <p className="text-xs text-gray-400 mt-1">
                2 à 6 molécules — QT, sérotonine, respiratoire, ACB, PK.
              </p>
            </Link>
          </li>
          <li>
            <Link
              to="/substances"
              className="block rounded-md border border-navy-700 hover:border-teal-500 p-3 focus-ring"
            >
              <div className="font-medium text-teal-400">Substances</div>
              <p className="text-xs text-gray-400 mt-1">
                Drogues licites / illicites / NPS — données évolutives.
              </p>
            </Link>
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-amber-700/40 bg-amber-900/10 p-4 text-amber-100">
        <h2 className="font-semibold text-amber-300">Statut de développement</h2>
        <p className="mt-1 text-xs leading-relaxed">
          Scaffold v0.1 — fondations en place (types, index de données, scoring PD,
          PGx). Les écrans Recherche / Interactions / Substances sont en cours
          d'implémentation. Voir <code className="text-amber-200">CLAUDE.md</code>{' '}
          pour la roadmap.
        </p>
      </section>
    </div>
  )
}
