import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  Headphones,
  Music,
  Pencil,
  Trash2,
  Save,
  Send,
  X,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const CATEGORIES = [
  'Journaux',
  'Interviews',
  'Débats',
  'Reportages',
  'Culture',
  'Sport',
  'Éducation',
  'Magazines',
]

interface Podcast {
  id: number
  titre: string
  slug: string
  description: string | null
  type: 'AUDIO'
  media_url: string
  image_url: string | null
  categorie: string | null
  statut: 'PUBLIE' | 'BROUILLON'
  date_publication: string | null
}

function PodcastsAdmin() {
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [categorie, setCategorie] = useState(CATEGORIES[0])
  const [fichierAudio, setFichierAudio] = useState<File | null>(null)

  const [podcasts, setPodcasts] = useState<Podcast[]>([])
  const [podcastEnModification, setPodcastEnModification] =
    useState<number | null>(null)

  const [recherche, setRecherche] = useState('')
  const [filtreCategorie, setFiltreCategorie] = useState('Toutes')

  const [chargement, setChargement] = useState(false)
  const [chargementListe, setChargementListe] = useState(true)
  const [suppressionEnCours, setSuppressionEnCours] =
    useState<number | null>(null)

  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  const chargerPodcasts = async () => {
    try {
      setChargementListe(true)
      setErreur('')

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const response = await axios.get(`${API_URL}/admin/podcasts`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setPodcasts(response.data.podcasts || [])
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ||
            'Impossible de charger les podcasts.'
        )
      } else {
        setErreur('Une erreur inattendue est survenue.')
      }
    } finally {
      setChargementListe(false)
    }
  }

  useEffect(() => {
    chargerPodcasts()
  }, [])

  const podcastsFiltres = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase()

    return podcasts.filter((podcast) => {
      const correspondTitre = podcast.titre.toLocaleLowerCase().includes(terme)
      const correspondCategorie =
        filtreCategorie === 'Toutes' || podcast.categorie === filtreCategorie

      return correspondTitre && correspondCategorie
    })
  }, [podcasts, recherche, filtreCategorie])

  const genererSlug = (texte: string) =>
    texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

  const reinitialiserFormulaire = () => {
    setTitre('')
    setDescription('')
    setCategorie(CATEGORIES[0])
    setFichierAudio(null)
    setPodcastEnModification(null)

    const input = document.getElementById(
      'fichier-audio-podcast'
    ) as HTMLInputElement | null

    if (input) input.value = ''
  }

  const modifierPodcast = (podcast: Podcast) => {
    setMessage('')
    setErreur('')
    setTitre(podcast.titre)
    setDescription(podcast.description || '')
    setCategorie(podcast.categorie || CATEGORIES[0])
    setFichierAudio(null)
    setPodcastEnModification(podcast.id)

    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  const enregistrerPodcast = async (
    statut: 'PUBLIE' | 'BROUILLON'
  ) => {
    setMessage('')
    setErreur('')

    if (!titre.trim()) {
      setErreur('Veuillez saisir le titre du podcast.')
      return
    }

    if (podcastEnModification === null && !fichierAudio) {
      setErreur('Veuillez sélectionner un fichier MP3.')
      return
    }

    if (fichierAudio) {
      const extensionValide = fichierAudio.name.toLowerCase().endsWith('.mp3')
      const tailleMaximale = 50 * 1024 * 1024

      if (!extensionValide || fichierAudio.type !== 'audio/mpeg') {
        setErreur('Le fichier sélectionné doit être au format MP3.')
        return
      }

      if (fichierAudio.size > tailleMaximale) {
        setErreur('Le fichier MP3 ne doit pas dépasser 50 Mo.')
        return
      }
    }

    try {
      setChargement(true)

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const donnees = new FormData()
      donnees.append('titre', titre.trim())
      donnees.append('slug', genererSlug(titre))
      donnees.append('description', description)
      donnees.append('categorie', categorie)
      donnees.append('statut', statut)

      if (fichierAudio) {
        donnees.append('audio', fichierAudio)
      }

      const configuration = {
        headers: { Authorization: `Bearer ${token}` },
      }

      let response

      if (podcastEnModification !== null) {
        response = await axios.put(
          `${API_URL}/admin/podcasts/${podcastEnModification}`,
          donnees,
          configuration
        )
      } else {
        response = await axios.post(
          `${API_URL}/admin/podcasts`,
          donnees,
          configuration
        )
      }

      if (response.data.success) {
        setMessage(response.data.message)
        reinitialiserFormulaire()
        await chargerPodcasts()
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ||
            'Impossible d’enregistrer ce podcast.'
        )
      } else {
        setErreur('Une erreur inattendue est survenue.')
      }
    } finally {
      setChargement(false)
    }
  }

  const supprimerPodcast = async (podcast: Podcast) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le podcast "${podcast.titre}" ?`
    )

    if (!confirmation) return

    try {
      setSuppressionEnCours(podcast.id)
      setMessage('')
      setErreur('')

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const response = await axios.delete(
        `${API_URL}/admin/podcasts/${podcast.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.data.success) {
        setMessage(response.data.message)

        if (podcastEnModification === podcast.id) {
          reinitialiserFormulaire()
        }

        await chargerPodcasts()
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ||
            'Impossible de supprimer ce podcast.'
        )
      } else {
        setErreur('Une erreur inattendue est survenue.')
      }
    } finally {
      setSuppressionEnCours(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gray-950 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4">
          <button
            onClick={() => {
              window.location.href = '/admin/dashboard'
            }}
            className="hover:text-red-400"
            aria-label="Retour au tableau de bord"
          >
            <ArrowLeft size={24} />
          </button>

          <div>
            <h1 className="text-xl font-bold">
              MAPENDO<span className="text-red-500">+</span> TV
            </h1>
            <p className="text-sm text-gray-400">Gestion des podcasts audio</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-10">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Headphones className="text-red-600" size={26} />
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Bibliothèque audio
                </h2>
                <p className="text-sm text-gray-500">
                  Gérez et classez vos émissions audio.
                </p>
              </div>
            </div>

            <button
              onClick={chargerPodcasts}
              disabled={chargementListe}
              className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={chargementListe ? 'animate-spin' : ''}
              />
              Actualiser
            </button>
          </div>

          <div className="grid gap-3 border-b bg-gray-50 p-6 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher un podcast par titre..."
                className="w-full rounded-xl border bg-white py-3 pl-10 pr-4 outline-none focus:border-red-500"
              />
            </div>

            <select
              value={filtreCategorie}
              onChange={(e) => setFiltreCategorie(e.target.value)}
              className="w-full rounded-xl border bg-white p-3 outline-none focus:border-red-500"
            >
              <option value="Toutes">Toutes les catégories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {chargementListe ? (
            <div className="p-10 text-center text-gray-500">
              Chargement des podcasts...
            </div>
          ) : podcastsFiltres.length === 0 ? (
            <div className="p-10 text-center">
              <Headphones size={40} className="mx-auto text-gray-300" />
              <p className="mt-4 font-semibold text-gray-700">
                Aucun podcast trouvé.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Modifiez votre recherche ou ajoutez un nouveau fichier audio.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Podcast</th>
                    <th className="px-6 py-4">Catégorie</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4">Écouter</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {podcastsFiltres.map((podcast) => (
                    <tr key={podcast.id} className="transition hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50">
                            <Music size={21} className="text-red-600" />
                          </div>
                          <div>
                            <p className="max-w-xs font-semibold text-gray-800">
                              {podcast.titre}
                            </p>
                            <p className="text-xs text-gray-400">Audio MP3</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {podcast.categorie || 'Non classé'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            podcast.statut === 'PUBLIE'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {podcast.statut === 'PUBLIE' ? 'Publié' : 'Brouillon'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <audio controls preload="none" className="h-9 max-w-[220px]">
                          <source src={podcast.media_url} type="audio/mpeg" />
                          Votre navigateur ne prend pas en charge la lecture audio.
                        </audio>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => modifierPodcast(podcast)}
                            className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Pencil size={15} />
                            Modifier
                          </button>
                          <button
                            onClick={() => supprimerPodcast(podcast)}
                            disabled={suppressionEnCours === podcast.id}
                            className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            {suppressionEnCours === podcast.id
                              ? 'Suppression...'
                              : 'Supprimer'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t bg-gray-50 px-6 py-4 text-sm text-gray-500">
            Total affiché :{' '}
            <strong className="text-gray-800">{podcastsFiltres.length}</strong>
            {' / '}
            <strong className="text-gray-800">{podcasts.length}</strong> podcast(s)
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="mb-2 text-2xl font-bold text-gray-900">
            {podcastEnModification !== null
              ? 'Modifier un podcast audio'
              : 'Ajouter un podcast audio'}
          </h2>
          <p className="mb-8 text-gray-500">
            Importez un fichier MP3 depuis votre ordinateur et classez-le dans
            une catégorie.
          </p>

          {message && (
            <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
              {message}
            </div>
          )}

          {erreur && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
              {erreur}
            </div>
          )}

          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Titre du podcast *
              </label>
              <input
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Ex. Journal de 20 heures"
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Fichier audio MP3 {podcastEnModification === null ? '*' : '(facultatif si inchangé)'}
              </label>
              <label
                htmlFor="fichier-audio-podcast"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition hover:border-red-500"
              >
                <Upload size={35} className="mb-3 text-gray-400" />
                <span className="font-medium text-gray-700">
                  {fichierAudio
                    ? fichierAudio.name
                    : 'Cliquer pour choisir un fichier MP3'}
                </span>
                <span className="mt-2 text-sm text-gray-400">
                  MP3 uniquement — Maximum 50 Mo
                </span>
              </label>
              <input
                id="fichier-audio-podcast"
                type="file"
                accept=".mp3,audio/mpeg"
                className="hidden"
                onChange={(e) => {
                  const fichier = e.target.files?.[0] || null
                  setErreur('')

                  if (fichier && !fichier.name.toLowerCase().endsWith('.mp3')) {
                    setErreur('Veuillez choisir un fichier avec extension .mp3.')
                    e.target.value = ''
                    setFichierAudio(null)
                    return
                  }

                  if (fichier && fichier.size > 50 * 1024 * 1024) {
                    setErreur('Le fichier MP3 ne doit pas dépasser 50 Mo.')
                    e.target.value = ''
                    setFichierAudio(null)
                    return
                  }

                  setFichierAudio(fichier)
                }}
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Catégorie *
              </label>
              <select
                value={categorie}
                onChange={(e) => setCategorie(e.target.value)}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Présentez brièvement ce contenu audio..."
                rows={4}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div className="flex flex-col gap-4 pt-4 sm:flex-row">
              {podcastEnModification !== null && (
                <button
                  type="button"
                  disabled={chargement}
                  onClick={reinitialiserFormulaire}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
                >
                  <X size={19} />
                  Annuler
                </button>
              )}

              <button
                type="button"
                disabled={chargement}
                onClick={() => enregistrerPodcast('BROUILLON')}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
              >
                <Save size={19} />
                Enregistrer comme brouillon
              </button>

              <button
                type="button"
                disabled={chargement}
                onClick={() => {
                  const podcast = podcasts.find(
                    (item) => item.id === podcastEnModification
                  )

                  if (podcastEnModification !== null && podcast) {
                    enregistrerPodcast(podcast.statut)
                  } else {
                    enregistrerPodcast('PUBLIE')
                  }
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <Send size={19} />
                {chargement
                  ? 'Enregistrement...'
                  : podcastEnModification !== null
                    ? 'Enregistrer les modifications'
                    : 'Publier'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default PodcastsAdmin
