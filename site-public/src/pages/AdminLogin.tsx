import { useState } from 'react'
import axios from 'axios'
import { Eye, EyeOff, LockKeyhole, User, Tv } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

function AdminLogin() {
  const [identifiant, setIdentifiant] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false)
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')

  const connecter = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)

    try {
      const response = await axios.post(
        `${API_URL}/auth/connexion`,
        {
          identifiant,
          mot_de_passe: motDePasse,
        }
      )

      if (response.data.success) {
        localStorage.setItem('mapendo_admin_token', response.data.token)

        localStorage.setItem(
          'mapendo_admin',
          JSON.stringify(response.data.administrateur)
        )

        window.location.href = '/admin/dashboard'

        // Nous ajouterons le tableau de bord à l'étape suivante.
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ||
          'Impossible de se connecter au serveur.'
        )
      } else {
        setErreur('Une erreur inattendue est survenue.')
      }
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111827] px-4 py-10">

      <div className="w-full max-w-md">

        {/* Identité MAPENDO+ TV */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-600 mb-4">
            <Tv size={34} className="text-white" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            MAPENDO<span className="text-red-500">+</span> TV
          </h1>

          <p className="text-gray-400 mt-2">
            Portail d'administration
          </p>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">

          <h2 className="text-2xl font-bold text-gray-900">
            Connexion
          </h2>

          <p className="text-gray-500 text-sm mt-2 mb-7">
            Connectez-vous pour gérer le site public.
          </p>

          <form onSubmit={connecter} className="space-y-5">

            {/* Identifiant */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Identifiant
              </label>

              <div className="relative">
                <User
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  placeholder="Votre identifiant"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mot de passe
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={afficherMotDePasse ? 'text' : 'password'}
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  placeholder="Votre mot de passe"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3 pl-11 pr-12 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />

                <button
                  type="button"
                  onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {afficherMotDePasse ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Erreur */}
            {erreur && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                {erreur}
              </div>
            )}

            {/* Bouton */}
            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-3 rounded-xl transition duration-200"
            >
              {chargement ? 'Connexion en cours...' : 'Se connecter'}
            </button>

          </form>

          <p className="text-center text-xs text-gray-400 mt-7">
            Accès réservé au personnel autorisé.
          </p>

        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          © 2026 MAPENDO+ TV — Tous droits réservés.
        </p>

      </div>
    </div>
  )
}

export default AdminLogin