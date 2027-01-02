import { useEffect, useState } from 'react'
import {
  Tv,
  Save,
  ArrowLeft,
  Radio,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api'

type Plateforme = 'YOUTUBE' | 'FACEBOOK' | 'VIMEO' | 'HLS'

interface Diffusion {
  plateforme: Plateforme
  lien_diffusion: string
  actif: boolean
}

function DiffusionAdmin() {
  const [diffusion, setDiffusion] = useState<Diffusion>({
    plateforme: 'YOUTUBE',
    lien_diffusion: '',
    actif: false,
  })

  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState(false)

  const token = localStorage.getItem('mapendo_admin_token')

  useEffect(() => {
    const chargerDiffusion = async () => {
      try {
        const reponse = await fetch(`${API_URL}/admin/diffusion`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const resultat = await reponse.json()

        if (!reponse.ok) {
          throw new Error(resultat.message || 'Erreur de récupération.')
        }

        if (resultat.diffusion) {
          setDiffusion({
            plateforme: resultat.diffusion.plateforme,
            lien_diffusion: resultat.diffusion.lien_diffusion,
            actif: resultat.diffusion.actif,
          })
        }
      } catch (error) {
        console.error(error)
        setMessage('Impossible de récupérer la configuration.')
        setErreur(true)
      } finally {
        setChargement(false)
      }
    }

    chargerDiffusion()
  }, [token])

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault()

    setEnregistrement(true)
    setMessage('')
    setErreur(false)

    try {
      const reponse = await fetch(`${API_URL}/admin/diffusion`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(diffusion),
      })

      const resultat = await reponse.json()

      if (!reponse.ok) {
        throw new Error(resultat.message || 'Erreur lors de l’enregistrement.')
      }

      setMessage('Configuration enregistrée avec succès.')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Impossible d’enregistrer la configuration.'
      )
      setErreur(true)
    } finally {
      setEnregistrement(false)
    }
  }

  if (chargement) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="font-semibold text-gray-600">
          Chargement de la configuration...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-gray-950 px-5 py-5 text-white shadow-lg sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
            <Tv size={25} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold">
              MAPENDO<span className="text-red-500">+</span> TV
            </h1>
            <p className="text-xs text-gray-400">
              Configuration de la diffusion en direct
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <button
          type="button"
          onClick={() => {
            window.location.href = '/admin/dashboard'
          }}
          className="mb-8 flex items-center gap-2 text-sm font-bold text-gray-600 transition hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Retour au tableau de bord
        </button>

        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-red-600">
            Gestion du direct
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Diffusion TV en direct
          </h2>
          <p className="mt-2 text-gray-500">
            Configurez la source de diffusion visible sur le site public.
          </p>
        </div>

        <form
          onSubmit={enregistrer}
          className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9"
        >
          <div className="mb-8 flex items-center gap-3 border-b border-gray-100 pb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Radio size={25} />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900">
                Source de diffusion
              </h3>
              <p className="text-sm text-gray-500">
                Choisissez votre plateforme de streaming.
              </p>
            </div>
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Plateforme de diffusion
            </label>

            <select
              value={diffusion.plateforme}
              onChange={(e) =>
                setDiffusion({
                  ...diffusion,
                  plateforme: e.target.value as Plateforme,
                })
              }
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            >
              <option value="YOUTUBE">YouTube Live</option>
              <option value="FACEBOOK">Facebook Live</option>
              <option value="VIMEO">Vimeo Live</option>
              <option value="HLS">Flux HLS (.m3u8)</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Lien de diffusion
            </label>

            <input
              type="url"
              required
              value={diffusion.lien_diffusion}
              onChange={(e) =>
                setDiffusion({
                  ...diffusion,
                  lien_diffusion: e.target.value,
                })
              }
              placeholder="https://..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <p className="mt-2 text-xs text-gray-500">
              Collez ici le lien de votre diffusion en direct.
            </p>
          </div>

          <div className="mb-8 flex items-center justify-between rounded-2xl bg-gray-50 p-5">
            <div>
              <p className="font-bold text-gray-900">
                Activer la diffusion
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Rendre la télévision accessible au public.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={diffusion.actif}
              onClick={() =>
                setDiffusion({
                  ...diffusion,
                  actif: !diffusion.actif,
                })
              }
              className={`relative h-7 w-12 rounded-full transition ${
                diffusion.actif ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  diffusion.actif ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          {message && (
            <div
              className={`mb-6 flex items-center gap-2 rounded-xl p-4 text-sm font-semibold ${
                erreur
                  ? 'bg-red-50 text-red-700'
                  : 'bg-green-50 text-green-700'
              }`}
            >
              {erreur ? (
                <AlertCircle size={19} />
              ) : (
                <CheckCircle size={19} />
              )}
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={enregistrement}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Save size={19} />
            {enregistrement ? 'Enregistrement...' : 'Enregistrer la configuration'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default DiffusionAdmin