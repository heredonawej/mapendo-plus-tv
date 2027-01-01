import { useEffect, useState } from 'react'
import {
  Plus,
  CalendarDays,
  MapPin,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Loader2,
  ArrowLeft,
} from 'lucide-react'
import {
  obtenirTousLesEvenements,
  creerEvenement,
  modifierEvenement,
  supprimerEvenement,
  type Evenement,
} from '../services/evenementsService'

function EvenementsAdmin() {
  const [evenements, setEvenements] = useState<Evenement[]>([])
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [edition, setEdition] = useState<Evenement | null>(null)
  const [formulaireOuvert, setFormulaireOuvert] = useState(false)
  const [erreur, setErreur] = useState('')

  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [lieu, setLieu] = useState('')
  const [categorie, setCategorie] = useState('Autres')
  const [dateEvenement, setDateEvenement] = useState('')
  const [statut, setStatut] = useState<'PUBLIE' | 'BROUILLON'>('BROUILLON')
  const [image, setImage] = useState<File | null>(null)
  const [imageActuelle, setImageActuelle] = useState('')

  const categoriesEvenements = [
    'Conférences', 'Cérémonies', 'Reportages',
    'Activités culturelles', 'Activités sportives', 'Débats', 'Autres',
  ]

  const chargerEvenements = async () => {
    try {
      setChargement(true)
      const donnees = await obtenirTousLesEvenements()
      setEvenements(donnees)
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : 'Impossible de charger les événements.'
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerEvenements()
  }, [])

  const genererSlug = (texte: string) =>
    texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

  const reinitialiser = () => {
    setTitre('')
    setDescription('')
    setLieu('')
    setCategorie('Autres')
    setDateEvenement('')
    setStatut('BROUILLON')
    setImage(null)
    setImageActuelle('')
    setEdition(null)
    setErreur('')
  }

  const ouvrirCreation = () => {
    reinitialiser()
    setFormulaireOuvert(true)
  }

  const ouvrirModification = (evenement: Evenement) => {
    setEdition(evenement)
    setTitre(evenement.titre)
    setDescription(evenement.description)
    setLieu(evenement.lieu || '')
    setCategorie(evenement.categorie || 'Autres')
    setDateEvenement(
      new Date(evenement.date_evenement).toISOString().slice(0, 16)
    )
    setStatut(evenement.statut)
    setImageActuelle(evenement.image_url || '')
    setImage(null)
    setErreur('')
    setFormulaireOuvert(true)
  }

  const enregistrerEvenement = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setErreur('')

    if (!titre.trim() || !description.trim() || !dateEvenement) {
      setErreur('Veuillez remplir tous les champs obligatoires.')
      return
    }

    try {
      setEnregistrement(true)

      const donnees = new FormData()
      donnees.append('titre', titre.trim())
      donnees.append('slug', genererSlug(titre))
      donnees.append('description', description.trim())
      donnees.append('lieu', lieu.trim())
      donnees.append('categorie', categorie)
      donnees.append('date_evenement', dateEvenement)
      donnees.append('statut', statut)

      if (image) {
        donnees.append('image', image)
      }

      if (edition) {
        await modifierEvenement(edition.id, donnees)
      } else {
        await creerEvenement(donnees)
      }

      setFormulaireOuvert(false)
      reinitialiser()
      await chargerEvenements()
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : 'Impossible d’enregistrer cet événement.'
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimer = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet événement ?')) {
      return
    }

    try {
      await supprimerEvenement(id)
      await chargerEvenements()
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Impossible de supprimer cet événement.'
      )
    }
  }

  const formaterDate = (date: string) =>
    new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-800 md:p-8">

      <div className="mx-auto max-w-7xl">

        {/* EN-TÊTE */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <button
              onClick={() => window.history.back()}
              className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600"
            >
              <ArrowLeft size={17} />
              Retour
            </button>

            <h1 className="text-3xl font-black text-slate-900">
              Gestion des événements
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Organisez et gérez les événements de MAPENDO+ TV.
            </p>
          </div>

          <button
            onClick={ouvrirCreation}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
          >
            <Plus size={20} />
            Ajouter un événement
          </button>
        </div>

        {/* STATISTIQUES */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total événements
            </p>
            <p className="mt-2 text-3xl font-black">
              {evenements.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Événements publiés
            </p>
            <p className="mt-2 text-3xl font-black text-green-600">
              {evenements.filter(e => e.statut === 'PUBLIE').length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Brouillons
            </p>
            <p className="mt-2 text-3xl font-black text-amber-500">
              {evenements.filter(e => e.statut === 'BROUILLON').length}
            </p>
          </div>
        </div>

        {/* ERREUR */}
        {erreur && !formulaireOuvert && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {erreur}
          </div>
        )}

        {/* LISTE DES ÉVÉNEMENTS */}
        <div className="rounded-2xl bg-white p-5 shadow-sm md:p-7">

          <h2 className="mb-6 text-xl font-black">
            Liste des événements
          </h2>

          {chargement ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-red-600" size={35} />
            </div>
          ) : evenements.length === 0 ? (
            <div className="py-16 text-center">
              <CalendarDays
                size={45}
                className="mx-auto mb-4 text-slate-300"
              />
              <h3 className="font-bold text-slate-700">
                Aucun événement enregistré
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Commencez par ajouter votre premier événement.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {evenements.map(evenement => (
                <div
                  key={evenement.id}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >
                  <div className="h-48 bg-slate-100">
                    {evenement.image_url ? (
                      <img
                        src={evenement.image_url}
                        alt={evenement.titre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-300">
                        <ImagePlus size={45} />
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          evenement.statut === 'PUBLIE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {evenement.statut}
                      </span>

                      <span className="text-xs text-slate-400">
                        #{evenement.id}
                      </span>
                    </div>

                    <span className="mb-2 inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                      {evenement.categorie || 'Autres'}
                    </span>
                    <h3 className="text-lg font-black">
                      {evenement.titre}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm text-slate-500">
                      {evenement.description}
                    </p>

                    <div className="mt-4 space-y-2 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formaterDate(evenement.date_evenement)}
                      </p>

                      {evenement.lieu && (
                        <p className="flex items-center gap-2">
                          <MapPin size={15} />
                          {evenement.lieu}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                      <button
                        onClick={() => ouvrirModification(evenement)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
                      >
                        <Pencil size={15} />
                        Modifier
                      </button>

                      <button
                        onClick={() => supprimer(evenement.id)}
                        className="flex items-center justify-center rounded-lg bg-red-50 px-4 text-red-600 hover:bg-red-100"
                        title="Supprimer"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FORMULAIRE */}
      {formulaireOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">

          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-5 md:p-6">
              <div>
                <h2 className="text-xl font-black">
                  {edition ? 'Modifier l’événement' : 'Nouvel événement'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Renseignez les informations de l’événement.
                </p>
              </div>

              <button
                onClick={() => {
                  setFormulaireOuvert(false)
                  reinitialiser()
                }}
                className="rounded-lg bg-slate-100 p-2 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={enregistrerEvenement} className="space-y-5 p-5 md:p-6">

              {erreur && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {erreur}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Titre de l'événement *
                </label>
                <input
                  type="text"
                  value={titre}
                  onChange={e => setTitre(e.target.value)}
                  required
                  placeholder="Ex : Conférence de presse MAPENDO+ TV"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Catégorie de l'événement *
                </label>
                <select
                  value={categorie}
                  onChange={e => setCategorie(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                >
                  {categoriesEvenements.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                  rows={5}
                  placeholder="Décrivez l'événement..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    Lieu
                  </label>
                  <input
                    type="text"
                    value={lieu}
                    onChange={e => setLieu(e.target.value)}
                    placeholder="Ex : Kolwezi"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    Date et heure *
                  </label>
                  <input
                    type="datetime-local"
                    value={dateEvenement}
                    onChange={e => setDateEvenement(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Image de l'événement
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={e => setImage(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                {imageActuelle && !image && (
                  <img
                    src={imageActuelle}
                    alt="Image actuelle"
                    className="mt-3 h-32 w-full rounded-xl object-cover"
                  />
                )}

                {image && (
                  <p className="mt-2 text-xs text-green-600">
                    Nouvelle image sélectionnée : {image.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Statut de publication
                </label>

                <select
                  value={statut}
                  onChange={e =>
                    setStatut(e.target.value as 'PUBLIE' | 'BROUILLON')
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-red-500"
                >
                  <option value="BROUILLON">Enregistrer comme brouillon</option>
                  <option value="PUBLIE">Publier immédiatement</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFormulaireOuvert(false)
                    reinitialiser()
                  }}
                  className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={enregistrement}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {enregistrement && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {edition ? 'Enregistrer les modifications' : 'Enregistrer l’événement'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default EvenementsAdmin