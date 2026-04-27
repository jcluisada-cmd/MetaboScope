import { SUBSTANCES } from '../data'

export function SubstancesPage() {
  return (
    <div className="rounded-lg border border-navy-700 bg-navy-800/40 p-6">
      <h1 className="text-xl font-semibold text-teal-400">
        Substances (drogues / NPS)
      </h1>
      <p className="mt-2 text-sm text-gray-300">
        À implémenter — pour l'instant, {SUBSTANCES.length} entrées détectées
        dans la base par filtre de classe. Modules 7-13 attendus :
        drogues classiques, hallucinogènes, GHB, cathinones, opioïdes/BZD NPS,
        cannabinoïdes synthèse, autres.
      </p>
      {SUBSTANCES.length > 0 ? (
        <ul className="mt-4 grid sm:grid-cols-2 gap-2 text-xs text-gray-400">
          {SUBSTANCES.map((m) => (
            <li key={m.id} className="rounded border border-navy-700 px-3 py-1.5">
              <span className="text-gray-200">{m.nom_dci}</span>{' '}
              <span className="text-amber-300">— {m.classe}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs text-amber-300">
          Aucune molécule de classe drogue/NPS dans la base actuelle (sessions
          5 BZD livrée — sessions 7-13 à venir).
        </p>
      )}
    </div>
  )
}
