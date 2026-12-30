import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  ImagePlus,
  Send,
  Save,
  Newspaper,
  RefreshCw,
  Pencil,
  X,
  Trash2,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

interface Actualite {
  id: number
  titre: string
  slug: string
  resume: string | null
  contenu: string
  categorie: string
  statut: 'PUBLIE' | 'BROUILLON'
  a_la_une: boolean
  date_publication: string | null
  image_url: string | null
  video_url: string | null
}

function ActualitesAdmin() {
  const [titre, setTitre] = useState('')
  const [categorie, setCategorie] = useState('Actualité')
  const [resume, setResume] = useState('')
  const [contenu, setContenu] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imageExistante, setImageExistante] = useState<string | null>(null)
  const [aLaUne, setALaUne] = useState(false)

  const [chargement, setChargement] = useState(false)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  const [actualites, setActualites] = useState<Actualite[]>([])
  const [chargementListe, setChargementListe] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [actualiteEnModification, setActualiteEnModification] =
    useState<number | null>(null)

    const [suppressionEnCours, setSuppressionEnCours] =
  useState<number | null>(null)

// SUPPRIMER UNE ACTUALITÉ
const supprimerActualite = async (article: Actualite) => {
  const confirmation = window.confirm(
    `Voulez-vous vraiment supprimer l'actualité "${article.titre}" ? Cette action est irréversible.`
  )

  if (!confirmation) return

  try {
    setSuppressionEnCours(article.id)
    setMessage('')
    setErreur('')

    const token = localStorage.getItem('mapendo_admin_token')

    if (!token) {
      window.location.href = '/admin'
      return
    }

    const response = await axios.delete(
      `${API_URL}/admin/actualites/${article.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (response.data.success) {
      setMessage(response.data.message)

      if (actualiteEnModification === article.id) {
        annulerModification()
      }

      await chargerActualites()
    }
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      setErreur(
        error.response?.data?.message ||
        'Impossible de supprimer cette actualité.'
      )
    } else {
      setErreur('Une erreur inattendue est survenue.')
    }
  } finally {
    setSuppressionEnCours(null)
  }
}

  const chargerActualites = async () => {
    try {
      setChargementListe(true)
      setErreurListe('')

      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const response = await axios.get(
        `${API_URL}/admin/actualites`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setActualites(response.data.actualites || [])
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreurListe(
          error.response?.data?.message ||
          'Impossible de charger les actualités.'
        )
      } else {
        setErreurListe('Une erreur inattendue est survenue.')
      }
    } finally {
      setChargementListe(false)
    }
  }

  useEffect(() => {
    chargerActualites()
  }, [])

  const genererSlug = (texte: string) => {
    return texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  const formaterDate = (date: string | null) => {
    if (!date) return 'Non publiée'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  // CHARGER UNE ACTUALITÉ DANS LE FORMULAIRE
  const modifierActualite = async (article: Actualite) => {
    setMessage('')
    setErreur('')

    try {
      const token = localStorage.getItem('mapendo_admin_token')

      if (!token) {
        window.location.href = '/admin'
        return
      }

      const response = await axios.get(
        `${API_URL}/actualites/${article.slug}`
      )

      const donnees = response.data.actualite

      setTitre(donnees.titre)
      setCategorie(donnees.categorie)
      setResume(donnees.resume || '')
      setContenu(donnees.contenu)
      setVideoUrl(donnees.video_url || '')
      setImage(null)
      setImageExistante(donnees.image_url || null)
      setALaUne(donnees.a_la_une)
      setActualiteEnModification(donnees.id)

      const input = document.getElementById(
        'image'
      ) as HTMLInputElement | null

      if (input) input.value = ''

      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth',
      })
    } catch (error) {
      console.error(error)
      setErreur('Impossible de récupérer cette actualité.')
    }
  }

  // ANNULER LA MODIFICATION
  const annulerModification = () => {
    setActualiteEnModification(null)
    setTitre('')
    setCategorie('Actualité')
    setResume('')
    setContenu('')
    setVideoUrl('')
    setImage(null)
    setImageExistante(null)
    setALaUne(false)
    setMessage('')
    setErreur('')

    const input = document.getElementById(
      'image'
    ) as HTMLInputElement | null

    if (input) input.value = ''
  }

  // ENREGISTRER OU MODIFIER UNE ACTUALITÉ
  const publier = async (statut: 'PUBLIE' | 'BROUILLON') => {
    setMessage('')
    setErreur('')

    if (!titre.trim() || !contenu.trim() || !categorie) {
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
      donnees.append('categorie', categorie)
      donnees.append('resume', resume)
      donnees.append('contenu', contenu)
      donnees.append('video_url', videoUrl.trim())
      donnees.append('statut', statut)
      donnees.append('a_la_une', String(aLaUne))

      if (image) {
        donnees.append('image', image)
      }

      let response

      if (actualiteEnModification !== null) {
        response = await axios.put(
          `${API_URL}/admin/actualites/${actualiteEnModification}`,
          donnees,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
      } else {
        response = await axios.post(
          `${API_URL}/admin/actualites`,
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

        setTitre('')
        setCategorie('Actualité')
        setResume('')
        setContenu('')
        setImage(null)
        setImageExistante(null)
        setALaUne(false)
        setActualiteEnModification(null)

        const input = document.getElementById(
          'image'
        ) as HTMLInputElement | null

        if (input) input.value = ''

        await chargerActualites()
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ||
          'Impossible d’enregistrer cette actualité.'
        )
      } else {
        setErreur('Une erreur inattendue est survenue.')
      }
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* EN-TÊTE */}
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
              Gestion des actualités
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-10">

        {/* TABLEAU DES ACTUALITÉS */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b p-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3">
                <Newspaper className="text-red-600" size={25} />

                <h2 className="text-xl font-bold text-gray-900">
                  Toutes les actualités
                </h2>
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Consultez et gérez les articles de votre plateforme.
              </p>
            </div>

            <button
              onClick={chargerActualites}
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

          {erreurListe && (
            <div className="m-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {erreurListe}
            </div>
          )}

          {chargementListe ? (
            <div className="p-10 text-center text-gray-500">
              Chargement des actualités...
            </div>
          ) : actualites.length === 0 ? (
            <div className="p-10 text-center">
              <Newspaper
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-semibold text-gray-700">
                Aucune actualité enregistrée.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Les articles que vous créerez apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">

                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Actualité</th>
                    <th className="px-6 py-4">Catégorie</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4">À la une</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {actualites.map((article) => (
                    <tr
                      key={article.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {article.image_url ? (
                            <img
                              src={article.image_url}
                              alt={article.titre}
                              className="h-12 w-16 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-gray-100">
                              <ImagePlus
                                size={20}
                                className="text-gray-400"
                              />
                            </div>
                          )}

                          <span className="max-w-xs font-semibold text-gray-800">
                            {article.titre}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {article.categorie}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formaterDate(article.date_publication)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            article.statut === 'PUBLIE'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {article.statut === 'PUBLIE'
                            ? 'Publié'
                            : 'Brouillon'}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        {article.a_la_une ? (
                          <span className="font-bold text-red-600">
                            Oui
                          </span>
                        ) : (
                          <span className="text-gray-400">
                            Non
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
  <div className="flex items-center gap-2">
    <button
      onClick={() => modifierActualite(article)}
      className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
    >
      <Pencil size={15} />
      Modifier
    </button>

    <button
      onClick={() => supprimerActualite(article)}
      disabled={suppressionEnCours === article.id}
      className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
    >
      <Trash2 size={15} />
      {suppressionEnCours === article.id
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
            Total : <strong className="text-gray-800">{actualites.length}</strong> actualité(s)
          </div>

        </section>

        {/* FORMULAIRE */}
        <section
          id="formulaire-actualite"
          className="rounded-2xl bg-white p-6 shadow-sm md:p-8"
        >

          <div className="mb-2 flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">
              {actualiteEnModification !== null
                ? 'Modifier une actualité'
                : 'Publier une actualité'}
            </h2>

            {actualiteEnModification !== null && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                Modification
              </span>
            )}
          </div>

          <p className="mb-8 text-gray-500">
            {actualiteEnModification !== null
              ? 'Modifiez les informations de votre article.'
              : 'Remplissez les informations de votre nouvel article.'}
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
                Titre de l'actualité *
              </label>

              <input
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Entrez le titre de votre actualité"
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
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
                <option>Actualité</option>
                <option>Politique</option>
                <option>Économie</option>
                <option>Culture</option>
                <option>Sport</option>
                <option>International</option>
                <option>Société</option>
                <option>Technologie</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Résumé
              </label>

              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Présentez brièvement votre actualité..."
                rows={3}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Contenu complet *
              </label>

              <textarea
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Rédigez votre article ici..."
                rows={9}
                className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
  <label className="mb-2 block font-semibold text-gray-700">
    Lien vidéo (YouTube ou Facebook)
  </label>

  <input
    type="url"
    value={videoUrl}
    onChange={(e) => setVideoUrl(e.target.value)}
    placeholder="https://www.youtube.com/watch?v=... ou https://www.facebook.com/..."
    className="w-full rounded-xl border p-3 outline-none focus:border-red-500"
  />

  <p className="mt-2 text-sm text-gray-500">
    Collez ici le lien de votre vidéo. Ce champ est facultatif.
  </p>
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
                    alt="Image actuelle"
                    className="h-40 w-64 rounded-xl object-cover"
                  />
                </div>
              )}

              <label
                htmlFor="image"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition hover:border-red-500"
              >
                <ImagePlus
                  size={35}
                  className="mb-3 text-gray-400"
                />

                <span className="font-medium text-gray-600">
                  {image
                    ? image.name
                    : actualiteEnModification !== null
                      ? 'Choisir une nouvelle image (facultatif)'
                      : 'Choisir une image'}
                </span>

                <span className="mt-2 text-sm text-gray-400">
                  JPG, PNG ou WEBP — Maximum 5 Mo
                </span>
              </label>

              <input
                id="image"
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

            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={aLaUne}
                onChange={(e) => setALaUne(e.target.checked)}
                className="h-5 w-5 accent-red-600"
              />

              <span className="font-medium text-gray-700">
                Mettre cette actualité à la une
              </span>
            </label>

            <div className="flex flex-col gap-4 pt-4 sm:flex-row">

              {actualiteEnModification !== null ? (
                <>
                  <button
                    type="button"
                    disabled={chargement}
                    onClick={annulerModification}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
                  >
                    <X size={19} />
                    Annuler
                  </button>

                  <button
                    type="button"
                    disabled={chargement}
                    onClick={() => publier(
                      actualites.find(
                        (article) => article.id === actualiteEnModification
                      )?.statut || 'BROUILLON'
                    )}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save size={19} />
                    {chargement
                      ? 'Enregistrement...'
                      : 'Enregistrer les modifications'}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={chargement}
                    onClick={() => publier('BROUILLON')}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Save size={19} />
                    Enregistrer comme brouillon
                  </button>

                  <button
                    type="button"
                    disabled={chargement}
                    onClick={() => publier('PUBLIE')}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Send size={19} />
                    {chargement ? 'Enregistrement...' : 'Publier'}
                  </button>
                </>
              )}

            </div>

          </form>

        </section>

      </main>
    </div>
  )
}

export default ActualitesAdmin