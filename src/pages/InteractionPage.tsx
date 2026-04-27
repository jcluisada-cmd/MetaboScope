export function InteractionPage() {
  return (
    <div className="rounded-lg border border-navy-700 bg-navy-800/40 p-6">
      <h1 className="text-xl font-semibold text-teal-400">
        Vérificateur de co-prescription
      </h1>
      <p className="mt-2 text-sm text-gray-300">
        À implémenter — saisie 2 à 6 molécules, scores QT / sérotonine /
        respiratoire / ACB, paires PK et interactions documentées.
      </p>
      <p className="mt-3 text-xs text-gray-500">
        Helpers déjà disponibles dans <code>src/utils/scoring.ts</code> :{' '}
        <code>scoreQT</code>, <code>scoreSero</code>, <code>scoreResp</code>,{' '}
        <code>scoreAcb</code>, <code>scoreSeuilEp</code>,{' '}
        <code>detectPkPairs</code>, <code>findDocumentedInteractions</code>.
      </p>
    </div>
  )
}
