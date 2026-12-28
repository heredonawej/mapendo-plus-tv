import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Tv,
  X,
  Image as ImageIcon,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

interface Emission {
  id: number
  titre: string
  slug: string
  description: string | null
  image_url: string | null
  video_url: string
  categorie: string | null
  statut: 'PUBLIE' | 'BROUILLON'
  date_publication: string | null
}

export default function EmissionsAdmin() {
  const token = localStorage.getItem('mapendo_admin_token')

  const [emissions, setEmissions] = useState<Emission[]>([])
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)

  const [idModification, setIdModification] = useState<number | null>(null)
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [categorie, setCategorie] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [statut, setStatut] = useState<'PUBLIE' | 'BROUILLON'>('BROUILLON')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const creerSlug = (texte: string) =>
    texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

  const chargerEmissions = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/admin/emissions`,
        config
      )
      setEmissions(response.data.emissions)
    } catch (error) {
      console.error('Erreur de chargement des émissions :', error)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerEmissions()
  }, [])

  const reinitialiser = () => {
    setIdModification(null)
    setTitre('')
    setDescription('')
    setVideoUrl('')
    setCategorie('')
    setImage(null)
    setStatut('BROUILLON')
  }

  const modifierEmission = (emission: Emission) => {
    setIdModification(emission.id)
    setTitre(emission.titre)
    setDescription(emission.description || '')
    setVideoUrl(emission.video_url)
    setCategorie(emission.categorie || '')
    setStatut(emission.statut)
    setImage(null)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const enregistrerEmission = async (
    nouveauStatut: 'PUBLIE' | 'BROUILLON'
  ) => {
    if (!titre.trim() || !videoUrl.trim()) {
      alert('Le titre et le lien vidéo sont obligatoires.')
      return
    }

    setEnregistrement(true)

    try {
      const formulaire = new FormData()

      formulaire.append('titre', titre)
      formulaire.append('slug', creerSlug(titre))
      formulaire.append('description', description)
      formulaire.append('video_url', videoUrl)
      formulaire.append('categorie', categorie)
      formulaire.append('statut', nouveauStatut)

      if (image) {
        formulaire.append('image', image)
      }

      if (idModification !== null) {
        await axios.put(
          `${API_URL}/admin/emissions/${idModification}`,
          formulaire,
          config
        )
        alert('Émission modifiée avec succès.')
      } else {
        await axios.post(
          `${API_URL}/admin/emissions`,
          formulaire,
          config
        )
        alert(
          nouveauStatut === 'PUBLIE'
            ? 'Émission publiée avec succès.'
            : 'Émission enregistrée en brouillon.'
        )
      }

      reinitialiser()
      await chargerEmissions()
    } catch (error: any) {
      console.error(error)
      alert(
        error.response?.data?.message ||
        'Une erreur est survenue.'
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimerEmission = async (id: number) => {
    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer cette émission ?'
    )

    if (!confirmation) return

    try {
      await axios.delete(
        `${API_URL}/admin/emissions/${id}`,
        config
      )

      setEmissions((anciennes) =>
        anciennes.filter((emission) => emission.id !== id)
      )

      if (idModification === id) {
        reinitialiser()
      }

      alert('Émission supprimée.')
    } catch (error: any) {
      console.error(error)
      alert(
        error.response?.data?.message ||
        'Impossible de supprimer cette émission.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-[#171717] text-white">

      <header className="border-b border-white/10 bg-[#202020] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Tv className="text-red-500" size={30} />
            <div>
              <h1 className="text-xl font-black">
                MAPENDO+ TV
              </h1>
              <p className="text-xs text-gray-400">
                Gestion des émissions
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              window.location.href = '/admin/dashboard'
            }}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
          >
            <ArrowLeft size={17} />
            Retour
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-black">
            Gestion des émissions
          </h2>
          <p className="mt-2 text-gray-400">
            Ajoutez et gérez les émissions de MAPENDO+ TV.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">

          {/* FORMULAIRE */}
          <section className="h-fit rounded-xl border border-white/10 bg-[#222] p-6">

            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold">
                {idModification ? 'Modifier émission' : 'Nouvelle émission'}
              </h3>

              {idModification && (
                <button
                  onClick={reinitialiser}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={22} />
                </button>
              )}
            </div>

            <div className="space-y-5">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Titre de l'émission *
                </label>
                <input
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder="Ex : Le grand débat"
                  className="w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Présentez votre émission..."
                  className="w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Catégorie
                </label>
                <input
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value)}
                  placeholder="Ex : Politique, Culture, Sport..."
                  className="w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Lien vidéo direct *
                </label>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Image de couverture
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/20 bg-[#171717] p-4 hover:border-red-500">
                  <ImageIcon className="text-red-500" />
                  <span className="text-sm text-gray-400">
                    {image ? image.name : 'Choisir une image'}
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      setImage(e.target.files?.[0] || null)
                    }
                  />
                </label>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Statut
                </label>

                <select
                  value={statut}
                  onChange={(e) =>
                    setStatut(e.target.value as 'PUBLIE' | 'BROUILLON')
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 outline-none"
                >
                  <option value="BROUILLON">Brouillon</option>
                  <option value="PUBLIE">Publié</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3 pt-3">

                <button
                  disabled={enregistrement}
                  onClick={() => enregistrerEmission('BROUILLON')}
                  className="flex-1 rounded-lg border border-white/20 px-4 py-3 font-semibold hover:bg-white/10 disabled:opacity-50"
                >
                  Enregistrer brouillon
                </button>

                <button
                  disabled={enregistrement}
                  onClick={() => enregistrerEmission('PUBLIE')}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-bold hover:bg-red-700 disabled:opacity-50"
                >
                  {enregistrement ? 'Enregistrement...' : 'Publier'}
                </button>

              </div>

            </div>
          </section>

          {/* LISTE DES EMISSIONS */}
          <section>

            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Toutes les émissions
              </h3>

              <span className="rounded-full bg-red-600/20 px-3 py-1 text-sm text-red-400">
                {emissions.length} émission(s)
              </span>
            </div>

            {chargement ? (
              <p className="text-gray-400">
                Chargement des émissions...
              </p>
            ) : emissions.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#222] p-10 text-center">
                <Tv className="mx-auto mb-4 text-gray-500" size={40} />
                <p className="text-gray-400">
                  Aucune émission enregistrée pour le moment.
                </p>
              </div>
            ) : (
              <div className="space-y-4">

                {emissions.map((emission) => (
                  <div
                    key={emission.id}
                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#222] p-4 sm:flex-row"
                  >

                    {emission.image_url ? (
                      <img
                        src={emission.image_url}
                        alt={emission.titre}
                        className="h-32 w-full rounded-lg object-cover sm:w-40"
                      />
                    ) : (
                      <div className="flex h-32 w-full items-center justify-center rounded-lg bg-[#303030] sm:w-40">
                        <Tv size={35} className="text-gray-500" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">

                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          emission.statut === 'PUBLIE'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {emission.statut}
                        </span>

                        {emission.categorie && (
                          <span className="text-xs text-gray-400">
                            {emission.categorie}
                          </span>
                        )}
                      </div>

                      <h4 className="text-lg font-bold">
                        {emission.titre}
                      </h4>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                        {emission.description}
                      </p>

                      <div className="mt-4 flex gap-4">
                        <button
                          onClick={() => modifierEmission(emission)}
                          className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300"
                        >
                          <Pencil size={15} />
                          Modifier
                        </button>

                        <button
                          onClick={() => supprimerEmission(emission.id)}
                          className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={15} />
                          Supprimer
                        </button>
                      </div>

                    </div>
                  </div>
                ))}

              </div>
            )}

          </section>
        </div>
      </main>
    </div>
  )
}