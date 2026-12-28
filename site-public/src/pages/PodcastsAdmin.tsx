import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  Headphones,
  ImagePlus,
  Video,
  Music,
  Pencil,
  Trash2,
  Save,
  Send,
  X,
  RefreshCw,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

interface Podcast {
  id: number
  titre: string
  slug: string
  description: string | null
  type: 'AUDIO' | 'VIDEO'
  media_url: string
  image_url: string | null
  categorie: string | null
  statut: 'PUBLIE' | 'BROUILLON'
  date_publication: string | null
}

function PodcastsAdmin() {
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<'AUDIO' | 'VIDEO'>('AUDIO')
  const [mediaUrl, setMediaUrl] = useState('')
  const [categorie, setCategorie] = useState('Interview')
  const [image, setImage] = useState<File | null>(null)
  const [imageExistante, setImageExistante] = useState<string | null>(null)

  const [podcasts, setPodcasts] = useState<Podcast[]>([])
  const [podcastEnModification, setPodcastEnModification] =
    useState<number | null>(null)

  const [chargement, setChargement] = useState(false)
  const [chargementListe, setChargementListe] = useState(true)
  const [suppressionEnCours, setSuppressionEnCours] =
    useState<number | null>(null)

  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  // RÉCUPÉRER LES PODCASTS
  const chargerPodcasts = async () => {
    try {
      setChargementListe(true)
      setErreur('')

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const response = await axios.get(
        `${API_URL}/admin/podcasts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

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

  // GÉNÉRER LE SLUG
  const genererSlug = (texte: string) => {
    return texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  // RÉINITIALISER LE FORMULAIRE
  const reinitialiserFormulaire = () => {
    setTitre('')
    setDescription('')
    setType('AUDIO')
    setMediaUrl('')
    setCategorie('Interview')
    setImage(null)
    setImageExistante(null)
    setPodcastEnModification(null)

    const input = document.getElementById(
      'image-podcast'
    ) as HTMLInputElement | null

    if (input) input.value = ''
  }

  // MODIFIER UN PODCAST
  const modifierPodcast = (podcast: Podcast) => {
    setMessage('')
    setErreur('')

    setTitre(podcast.titre)
    setDescription(podcast.description || '')
    setType(podcast.type)
    setMediaUrl(podcast.media_url)
    setCategorie(podcast.categorie || 'Interview')
    setImage(null)
    setImageExistante(podcast.image_url)
    setPodcastEnModification(podcast.id)

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    })
  }

  // ENREGISTRER UN PODCAST
  const enregistrerPodcast = async (
    statut: 'PUBLIE' | 'BROUILLON'
  ) => {
    setMessage('')
    setErreur('')

    if (
      !titre.trim() ||
      !mediaUrl.trim() ||
      !['AUDIO', 'VIDEO'].includes(type)
    ) {
      setErreur('Veuillez remplir les champs obligatoires.')
      return
    }

    try {
      setChargement(true)

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const donnees = new FormData()

      donnees.append('titre', titre)
      donnees.append('slug', genererSlug(titre))
      donnees.append('description', description)
      donnees.append('type', type)
      donnees.append('media_url', mediaUrl)
      donnees.append('categorie', categorie)
      donnees.append('statut', statut)

      if (image) {
        donnees.append('image', image)
      }

      let response

      if (podcastEnModification !== null) {
        response = await axios.put(
          `${API_URL}/admin/podcasts/${podcastEnModification}`,
          donnees,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
      } else {
        response = await axios.post(
          `${API_URL}/admin/podcasts`,
          donnees,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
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

  // SUPPRIMER UN PODCAST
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
          >
            <ArrowLeft size={24} />
          </button>

          <div>
            <h1 className="text-xl font-bold">
              MAPENDO<span className="text-red-500">+</span> TV
            </h1>

            <p className="text-sm text-gray-400">
              Gestion des podcasts
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-10">

        {/* LISTE DES PODCASTS */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Headphones className="text-red-600" size={26} />

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Tous les podcasts
                </h2>

                <p className="text-sm text-gray-500">
                  Gérez vos contenus audio et vidéo.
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

          {chargementListe ? (
            <div className="p-10 text-center text-gray-500">
              Chargement des podcasts...
            </div>
          ) : podcasts.length === 0 ? (
            <div className="p-10 text-center">
              <Headphones
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-semibold text-gray-700">
                Aucun podcast enregistré.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Vos podcasts apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">

                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Podcast</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Catégorie</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {podcasts.map((podcast) => (
                    <tr
                      key={podcast.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {podcast.image_url ? (
                            <img
                              src={podcast.image_url}
                              alt={podcast.titre}
                              className="h-12 w-16 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-gray-100">
                              <Headphones
                                size={20}
                                className="text-gray-400"
                              />
                            </div>
                          )}

                          <span className="max-w-xs font-semibold text-gray-800">
                            {podcast.titre}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-sm text-gray-600">
                          {podcast.type === 'AUDIO' ? (
                            <Music size={16} />
                          ) : (
                            <Video size={16} />
                          )}
                          {podcast.type}
                        </span>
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
                          {podcast.statut === 'PUBLIE'
                            ? 'Publié'
                            : 'Brouillon'}
                        </span>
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
            Total : <strong className="text-gray-800">{podcasts.length}</strong> podcast(s)
          </div>
        </section>

        {/* FORMULAIRE */}
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

          <h2 className="mb-2 text-2xl font-bold text-gray-900">
            {podcastEnModification !== null
              ? 'Modifier un podcast'
              : 'Ajouter un podcast'}
          </h2>

          <p className="mb-8 text-gray-500">
            Ajoutez un contenu audio ou vidéo à MAPENDO+ TV.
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

          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-6"
          >

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Titre du podcast *
              </label>

              <input
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Entrez le titre du podcast"
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Type de contenu *
              </label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'AUDIO' | 'VIDEO')}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              >
                <option value="AUDIO">Podcast audio</option>
                <option value="VIDEO">Podcast vidéo</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Lien du média *
              </label>

              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={
                  type === 'VIDEO'
                    ? 'https://www.youtube.com/watch?v=...'
                    : 'Lien vers votre fichier audio'
                }
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />

              <p className="mt-2 text-sm text-gray-400">
                {type === 'VIDEO'
                  ? 'Ajoutez un lien YouTube ou un lien vidéo compatible.'
                  : 'Ajoutez un lien direct vers un fichier audio.'}
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Catégorie
              </label>

              <select
                value={categorie}
                onChange={(e) => setCategorie(e.target.value)}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              >
                <option>Interview</option>
                <option>Actualité</option>
                <option>Culture</option>
                <option>Sport</option>
                <option>Débat</option>
                <option>Divertissement</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Présentez brièvement ce podcast..."
                rows={4}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Image de couverture
              </label>

              {imageExistante && (
                <div className="mb-4">
                  <p className="mb-2 text-sm text-gray-500">
                    Image actuellement enregistrée :
                  </p>

                  <img
                    src={imageExistante}
                    alt="Couverture actuelle"
                    className="h-40 w-64 rounded-xl object-cover"
                  />
                </div>
              )}

              <label
                htmlFor="image-podcast"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition hover:border-red-500"
              >
                <ImagePlus size={35} className="mb-3 text-gray-400" />

                <span className="font-medium text-gray-600">
                  {image
                    ? image.name
                    : 'Choisir une image de couverture'}
                </span>

                <span className="mt-2 text-sm text-gray-400">
                  JPG, PNG ou WEBP — Maximum 5 Mo
                </span>
              </label>

              <input
                id="image-podcast"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const fichier = e.target.files?.[0]

                  if (fichier && fichier.size > 5 * 1024 * 1024) {
                    setErreur('L’image ne doit pas dépasser 5 Mo.')
                    e.target.value = ''
                    setImage(null)
                    return
                  }

                  setErreur('')
                  setImage(fichier || null)
                }}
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