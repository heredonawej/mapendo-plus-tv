import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowLeft, Newspaper } from 'lucide-react'

import {
  obtenirActualites,
  type Actualite,
} from '../services/actualitesService'

export default function Actualites() {
  const [actualites, setActualites] = useState<Actualite[]>([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')

  const imageParDefaut =
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200'

  useEffect(() => {
    const charger = async () => {
      try {
        const donnees = await obtenirActualites()
        setActualites(donnees)
      } catch (error) {
        console.error('Erreur de chargement des actualités :', error)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [])

  const actualitesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) return actualites

    return actualites.filter((article) =>
      `${article.titre} ${article.categorie}`
        .toLowerCase()
        .includes(terme)
    )
  }, [actualites, recherche])

  const formaterDate = (date: string | null) => {
    if (!date) return 'Publication récente'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <main className="min-h-screen bg-[#171717] px-4 py-10 text-white sm:px-6 lg:px-10">

      <div className="mx-auto max-w-[1500px]">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-red-500"
        >
          <ArrowLeft size={18} />
          Retour à l'accueil
        </Link>

        <div className="mb-8 border-b border-white/10 pb-6">

          <div className="flex items-center gap-3">
            <Newspaper className="text-red-500" size={30} />

            <h1 className="text-3xl font-black uppercase">
              Toutes les <span className="text-red-500">actualités</span>
            </h1>
          </div>

          <p className="mt-3 text-sm text-gray-400">
            Retrouvez toutes les informations publiées par MAPENDO+ TV.
          </p>

        </div>

        {/* BARRE DE RECHERCHE */}
        <div className="mb-10 max-w-2xl">

          <label
            htmlFor="recherche-actualites-page"
            className="mb-2 block text-sm font-semibold"
          >
            Rechercher une actualité
          </label>

          <div className="relative">

            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="recherche-actualites-page"
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Rechercher par titre ou catégorie..."
              className="w-full border border-white/10 bg-[#252525] py-4 pl-12 pr-4 text-sm text-white outline-none transition focus:border-red-600"
            />

          </div>

        </div>

        {/* LISTE DES ACTUALITÉS */}
        {chargement ? (

          <div className="py-20 text-center text-gray-400">
            Chargement des actualités...
          </div>

        ) : actualitesFiltrees.length === 0 ? (

          <div className="border border-white/10 bg-[#202020] px-5 py-16 text-center">

            <Newspaper
              size={40}
              className="mx-auto mb-4 text-gray-500"
            />

            <h2 className="text-lg font-bold">
              Aucune actualité trouvée
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Essayez avec un autre titre ou une autre catégorie.
            </p>

          </div>

        ) : (

          <>
            <p className="mb-6 text-sm text-gray-400">
              {actualitesFiltrees.length} actualité(s) trouvée(s)
            </p>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {actualitesFiltrees.map((article) => (

                <article
                  key={article.id}
                  className="group overflow-hidden border border-white/10 bg-[#202020] transition hover:border-red-600/50"
                >

                  <Link
                    to={`/actualites/${article.slug}`}
                    className="block overflow-hidden"
                  >

                    <img
                      src={article.image_url || imageParDefaut}
                      alt={article.titre}
                      className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = imageParDefaut
                      }}
                    />

                  </Link>

                  <div className="p-5">

                    <span className="text-[11px] font-black uppercase tracking-widest text-red-500">
                      {article.categorie}
                    </span>

                    <Link
                      to={`/actualites/${article.slug}`}
                      className="mt-3 block text-base font-bold leading-6 transition hover:text-red-400"
                    >
                      {article.titre}
                    </Link>

                    <p className="mt-3 text-xs text-gray-500">
                      {formaterDate(article.date_publication)}
                    </p>

                    <Link
                      to={`/actualites/${article.slug}`}
                      className="mt-5 inline-block text-xs font-bold text-red-500 transition hover:text-red-400"
                    >
                      Lire l'article →
                    </Link>

                  </div>

                </article>

              ))}

            </div>
          </>

        )}

      </div>

    </main>
  )
}