import { useEffect, useState } from 'react'
import {
  FileText,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  X,
  Building2,
  CalendarDays,
  AlertCircle,
} from 'lucide-react'

import {
  obtenirRapportsDepartements,
  approuverRapport,
  rejeterRapport,
  type RapportDepartement,
} from '../services/api'

interface RapportsProps {
  token: string
}

export default function Rapports({ token }: RapportsProps) {
  const [rapports, setRapports] = useState<RapportDepartement[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [filtre, setFiltre] = useState('TOUS')

  const [rapportSelectionne, setRapportSelectionne] =
    useState<RapportDepartement | null>(null)

  const [motifRejet, setMotifRejet] = useState('')
  const [afficherRejet, setAfficherRejet] = useState(false)
  const [traitement, setTraitement] = useState(false)

  const chargerRapports = async () => {
    try {
      setChargement(true)
      setErreur('')

      const resultat = await obtenirRapportsDepartements(token)

setRapports(resultat)    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : 'Impossible de récupérer les rapports.'
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerRapports()
  }, [token])

  const approuver = async (id: number) => {
    const confirmation = window.confirm(
      'Voulez-vous vraiment approuver ce rapport ?'
    )

    if (!confirmation) return

    try {
      setTraitement(true)

      await approuverRapport(token, id)

      setRapportSelectionne(null)
      await chargerRapports()
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Erreur lors de l’approbation.'
      )
    } finally {
      setTraitement(false)
    }
  }

  const rejeter = async () => {
    if (!rapportSelectionne || !motifRejet.trim()) {
      alert('Veuillez saisir le motif du rejet.')
      return
    }

    try {
      setTraitement(true)

      await rejeterRapport(
        token,
        rapportSelectionne.id,
        motifRejet.trim()
      )

      setAfficherRejet(false)
      setRapportSelectionne(null)
      setMotifRejet('')

      await chargerRapports()
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Erreur lors du rejet.'
      )
    } finally {
      setTraitement(false)
    }
  }

  const rapportsFiltres =
    filtre === 'TOUS'
      ? rapports
      : rapports.filter((rapport) => rapport.statut === filtre)

  const nombreEnAttente = rapports.filter(
    (rapport) => rapport.statut === 'EN_ATTENTE'
  ).length

  const nombreApprouves = rapports.filter(
    (rapport) => rapport.statut === 'APPROUVE'
  ).length

  const nombreRejetes = rapports.filter(
    (rapport) => rapport.statut === 'REJETE'
  ).length

  const formatDate = (date: string) => {
    if (!date) return '-'

    return new Date(date).toLocaleDateString('fr-FR')
  }

  const couleurStatut = (statut: string) => {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'bg-amber-100 text-amber-700'

      case 'APPROUVE':
        return 'bg-green-100 text-green-700'

      case 'REJETE':
        return 'bg-red-100 text-red-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const libelleStatut = (statut: string) => {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'En attente'

      case 'APPROUVE':
        return 'Approuvé'

      case 'REJETE':
        return 'Rejeté'

      default:
        return statut
    }
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Rapports des départements
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consultez, examinez et prenez des décisions sur les rapports reçus.
          </p>
        </div>

        <button
          onClick={chargerRapports}
          disabled={chargement}
          className="flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={chargement ? 'animate-spin' : ''}
          />
          Actualiser
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total des rapports</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800">
                {rapports.length}
              </h3>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <FileText size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">En attente</p>
              <h3 className="mt-2 text-3xl font-bold text-amber-600">
                {nombreEnAttente}
              </h3>
            </div>

            <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Approuvés</p>
              <h3 className="mt-2 text-3xl font-bold text-green-600">
                {nombreApprouves}
              </h3>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <CheckCircle size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Rejetés</p>
              <h3 className="mt-2 text-3xl font-bold text-red-600">
                {nombreRejetes}
              </h3>
            </div>

            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <XCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        {[
          { valeur: 'TOUS', label: 'Tous les rapports' },
          { valeur: 'EN_ATTENTE', label: 'En attente' },
          { valeur: 'APPROUVE', label: 'Approuvés' },
          { valeur: 'REJETE', label: 'Rejetés' },
        ].map((item) => (
          <button
            key={item.valeur}
            onClick={() => setFiltre(item.valeur)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filtre === item.valeur
                ? 'bg-slate-800 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Erreur */}
      {erreur && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {erreur}
        </div>
      )}

      {/* Tableau */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="font-semibold text-slate-800">
            Liste des rapports reçus
          </h3>
        </div>

        {chargement ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Chargement des rapports...
          </div>
        ) : rapportsFiltres.length === 0 ? (
          <div className="py-16 text-center">
            <FileText size={40} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">
              Aucun rapport trouvé
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Les rapports transmis par les départements apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Rapport</th>
                  <th className="px-5 py-4">Département</th>
                  <th className="px-5 py-4">Période</th>
                  <th className="px-5 py-4">Date d'envoi</th>
                  <th className="px-5 py-4">Statut</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rapportsFiltres.map((rapport) => (
                  <tr
                    key={rapport.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">
                        {rapport.titre}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        Rapport #{rapport.id}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Building2 size={16} />
                        {rapport.departement.replaceAll('_', ' ')}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {rapport.periode}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(rapport.date_rapport)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${couleurStatut(
                          rapport.statut
                        )}`}
                      >
                        {libelleStatut(rapport.statut)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setRapportSelectionne(rapport)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        <Eye size={15} />
                        Consulter
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de consultation */}
      {rapportSelectionne && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Détails du rapport
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Rapport #{rapportSelectionne.id}
                </p>
              </div>

              <button
                onClick={() => setRapportSelectionne(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Titre du rapport
                </p>

                <h4 className="mt-2 text-xl font-bold text-slate-800">
                  {rapportSelectionne.titre}
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <Building2 size={18} className="text-blue-600" />

                  <p className="mt-2 text-xs text-slate-400">
                    Département
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {rapportSelectionne.departement.replaceAll('_', ' ')}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <CalendarDays size={18} className="text-blue-600" />

                  <p className="mt-2 text-xs text-slate-400">
                    Période
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {rapportSelectionne.periode}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <Clock size={18} className="text-blue-600" />

                  <p className="mt-2 text-xs text-slate-400">
                    Date du rapport
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(rapportSelectionne.date_rapport)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase text-slate-400">
                  Contenu du rapport
                </p>

                <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700">
                  {rapportSelectionne.contenu}
                </div>
              </div>

              {rapportSelectionne.statut === 'REJETE' &&
                rapportSelectionne.motif_rejet && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-700">
                      Motif du rejet
                    </p>

                    <p className="mt-2 text-sm text-red-600">
                      {rapportSelectionne.motif_rejet}
                    </p>
                  </div>
                )}

              {rapportSelectionne.statut === 'EN_ATTENTE' && (
                <>
                  {afficherRejet && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <label className="mb-2 block text-sm font-semibold text-red-700">
                        Motif du rejet
                      </label>

                      <textarea
                        value={motifRejet}
                        onChange={(e) => setMotifRejet(e.target.value)}
                        rows={3}
                        placeholder="Expliquez pourquoi ce rapport est rejeté..."
                        className="w-full rounded-lg border border-red-200 bg-white p-3 text-sm outline-none focus:border-red-400"
                      />
                    </div>
                  )}

                  <div className="flex flex-col justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                    <button
                      onClick={() => {
                        setAfficherRejet(!afficherRejet)
                        setMotifRejet('')
                      }}
                      disabled={traitement}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      {afficherRejet ? 'Annuler le rejet' : 'Rejeter'}
                    </button>

                    {afficherRejet ? (
                      <button
                        onClick={rejeter}
                        disabled={traitement || !motifRejet.trim()}
                        className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Confirmer le rejet
                      </button>
                    ) : (
                      <button
                        onClick={() => approuver(rapportSelectionne.id)}
                        disabled={traitement}
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={17} />
                        Approuver le rapport
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}