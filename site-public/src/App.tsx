import { useEffect, useState } from 'react'
import logo from './assets/mapendo-logo.png'
import {
  obtenirActualites,
  type Actualite,
} from './services/actualitesService'
import {
  obtenirPodcasts,
  type Podcast,
} from './services/podcastsService'
import {
  obtenirEmissions,
  type Emission,
} from './services/emissionsService'

function App() {
  const [actualites, setActualites] = useState<Actualite[]>([])
const [chargement, setChargement] = useState(true)

const [podcasts, setPodcasts] = useState<Podcast[]>([])
const [chargementPodcasts, setChargementPodcasts] = useState(true)

const [emissions, setEmissions] = useState<Emission[]>([])
const [chargementEmissions, setChargementEmissions] = useState(true)

  useEffect(() => {
  const chargerActualites = async () => {
    try {
      const donnees = await obtenirActualites()
      setActualites(donnees)
    } catch (error) {
      console.error('Erreur de chargement des actualités :', error)
    } finally {
      setChargement(false)
    }
  }

  const chargerPodcasts = async () => {
    try {
      const donnees = await obtenirPodcasts()
      setPodcasts(donnees)
    } catch (error) {
      console.error('Erreur de chargement des podcasts :', error)
    } finally {
      setChargementPodcasts(false)
    }
  }

  const chargerEmissions = async () => {
    try {
      const donnees = await obtenirEmissions()
      setEmissions(donnees)
    } catch (error) {
      console.error('Erreur de chargement des émissions :', error)
    } finally {
      setChargementEmissions(false)
    }
  }

  chargerActualites()
  chargerPodcasts()
  chargerEmissions()
}, [])

  const actualitePrincipale =
    actualites.find((article) => article.a_la_une) || actualites[0]

  const imageParDefaut =
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200'

  const formaterDate = (date: string | null) => {
    if (!date) return 'Publication récente'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-[#171717] text-white">

      {/* BARRE SUPÉRIEURE */}
      <div className="border-b border-white/10 bg-black px-6 py-2">
        <div className="mx-auto flex max-w-[1500px] justify-between text-xs text-gray-400">
          <span>MAPENDO+ TV | L'information en continu</span>
          <span className="hidden sm:block">Actualités · Culture · Médias</span>
        </div>
      </div>

      {/* EN-TÊTE PRINCIPAL */}
      <header className="border-b border-white/10 bg-[#202020]">
        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-5 px-6 py-5 lg:flex-row">

          {/* LOGO */}
          <a href="#accueil" className="flex items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-black p-1">
              <img
                src={logo}
                alt="MAPENDO+ TV"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight">
                MAPENDO<span className="text-red-500">+</span>
              </h1>
              <p className="text-[10px] font-bold tracking-[3px] text-gray-400">
                TELEVISION
              </p>
            </div>
          </a>

          {/* MENU */}
          <nav className="flex flex-wrap justify-center gap-6 text-sm font-semibold text-gray-300">
            <a href="#actualites" className="hover:text-red-500">Dernières nouvelles</a>
            <a href="#actualites" className="hover:text-red-500">RDC</a>
            <a href="#actualites" className="hover:text-red-500">Afrique</a>
            <a href="#actualites" className="hover:text-red-500">Monde</a>
            <a href="#emissions" className="hover:text-red-500">Émissions</a>
            <a href="#podcasts" className="hover:text-red-500">Podcasts</a>
            <a href="#apropos" className="hover:text-red-500">À propos</a>
            <a href="#contact" className="hover:text-red-500">Contact</a>
          </nav>

          {/* ACTIONS */}
          <div className="flex items-center gap-4">
            <button
              className="text-xl text-gray-300"
              aria-label="Rechercher"
            >
              ⌕
            </button>

            <a
              href="#direct"
              className="flex items-center gap-2 bg-red-700 px-5 py-3 text-xs font-black hover:bg-red-800"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              EN DIRECT
            </a>
          </div>

        </div>
      </header>

      {/* NAVIGATION DES RUBRIQUES */}
      <div className="border-b border-white/10 bg-[#242424]">
        <nav className="mx-auto flex max-w-[1500px] flex-wrap gap-7 px-6 py-3 text-xs font-medium text-gray-300">
          <a href="#actualites" className="hover:text-red-500">RDC</a>
          <a href="#actualites" className="hover:text-red-500">Politique</a>
          <a href="#actualites" className="hover:text-red-500">Économie</a>
          <a href="#actualites" className="hover:text-red-500">Société</a>
          <a href="#actualites" className="hover:text-red-500">International</a>
          <a href="#actualites" className="hover:text-red-500">Culture</a>
          <a href="#actualites" className="hover:text-red-500">Sport</a>
          <a href="#videos" className="hover:text-red-500">Vidéos</a>
        </nav>
      </div>

      <main
        id="accueil"
        className="mx-auto max-w-[1500px] px-5 py-8 md:px-8"
      >

        {/* TITRE DE LA PAGE */}
        <div className="mb-7 flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-xl font-black uppercase tracking-wide">
            L'actualité <span className="text-red-500">à la une</span>
          </h2>

          <span className="text-xs text-gray-500">
            MAPENDO+ TV
          </span>
        </div>

        {/* GRILLE PRINCIPALE */}
        <section id="actualites" className="grid gap-7 lg:grid-cols-12">

          {/* COLONNE GAUCHE : DIRECT */}
          <aside className="lg:col-span-3">

            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold">MAPENDO+ EN DIRECT</h3>
              <span className="bg-red-700 px-2 py-1 text-[10px] font-black">
                LIVE
              </span>
            </div>

            <a href="#direct" className="group block">
              <div className="relative overflow-hidden bg-black">
                <img
                  src="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=700"
                  alt="Studio de télévision"
                  className="h-48 w-full object-cover opacity-80 transition group-hover:opacity-100"
                />

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-700 text-2xl">
                    ▶
                  </span>
                </div>
              </div>

              <h3 className="mt-3 font-bold">
                Regardez MAPENDO+ TV 24h/24
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                Retrouvez nos programmes et émissions en direct.
              </p>
            </a>

            {/* À NE PAS MANQUER */}
            <div className="mt-8 border-t border-white/10 pt-5">
              <h3 className="mb-4 font-bold">À NE PAS MANQUER</h3>

              {chargement ? (
                <p className="text-xs text-gray-400">
                  Chargement des actualités...
                </p>
              ) : actualites.length === 0 ? (
                <p className="text-xs text-gray-400">
                  Aucune actualité publiée pour le moment.
                </p>
              ) : (
                actualites.slice(0, 2).map((article) => (
                  <div key={article.id} className="mb-5 flex gap-3">
                    <img
                      src={article.image_url || imageParDefaut}
                      alt={article.titre}
                      className="h-20 w-24 object-cover"
                    />

                    <div>
                      <span className="text-[10px] font-bold text-red-500">
                        {article.categorie}
                      </span>

                      <a
  href={`/actualites/${article.slug}`}
  className="mt-1 block text-xs font-bold leading-5 hover:text-red-400"
>
  {article.titre}
</a>
                    </div>
                  </div>
                ))
              )}
            </div>

          </aside>

          {/* COLONNE CENTRALE : GRANDE ACTUALITÉ */}
          <section className="lg:col-span-6">

            <h2 className="mb-4 text-center text-2xl font-black leading-tight md:text-3xl">
              L'information au cœur de l'actualité
            </h2>

            {chargement ? (
              <div className="flex h-80 items-center justify-center bg-[#252525]">
                <p className="text-gray-400">
                  Chargement de l'actualité...
                </p>
              </div>
            ) : actualitePrincipale ? (
              <article className="overflow-hidden">
                <div className="relative">
                  <img
                    src={actualitePrincipale.image_url || imageParDefaut}
                    alt={actualitePrincipale.titre}
                    className="h-[280px] w-full object-cover md:h-[390px]"
                  />

                  <span className="absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black">
                    À LA UNE
                  </span>
                </div>

                <div className="py-5">
                  <span className="text-xs font-bold uppercase tracking-widest text-red-500">
                    {actualitePrincipale.categorie}
                  </span>

                  <a href={`/actualites/${actualitePrincipale.slug}`}>
  <h2 className="mt-3 text-2xl font-black leading-tight transition hover:text-red-400 md:text-3xl">
    {actualitePrincipale.titre}
  </h2>
</a>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {actualitePrincipale.resume}
                  </p>

                  <p className="mt-4 text-xs text-gray-500">
                    MAPENDO+ TV · {formaterDate(actualitePrincipale.date_publication)}
                  </p>
                </div>
              </article>
            ) : (
              <div className="flex h-80 flex-col items-center justify-center bg-[#252525] px-6 text-center">
                <h3 className="text-xl font-bold">
                  Bienvenue sur MAPENDO+ TV
                </h3>

                <p className="mt-3 text-sm text-gray-400">
                  Les actualités seront affichées ici dès leur publication.
                </p>
              </div>
            )}

          </section>

          {/* COLONNE DROITE : DERNIÈRES NOUVELLES */}
          <aside className="lg:col-span-3">

            <h3 className="mb-5 border-b border-white/10 pb-3 font-black">
              DERNIÈRES NOUVELLES
            </h3>

            <div className="space-y-6">

              {chargement ? (
                <p className="text-xs text-gray-400">
                  Chargement...
                </p>
              ) : actualites.length === 0 ? (
                <p className="text-xs text-gray-400">
                  Aucune nouvelle actualité.
                </p>
              ) : (
                actualites.map((article) => (
                  <article
                    key={article.id}
                    className="border-b border-white/10 pb-5"
                  >
                    <span className="text-[10px] font-black tracking-widest text-red-500">
                      {article.categorie}
                    </span>

                    <a
  href={`/actualites/${article.slug}`}
  className="mt-2 block text-sm font-bold leading-6 transition hover:text-red-400"
>
  {article.titre}
</a>

                    <p className="mt-2 text-[11px] text-gray-500">
                      {formaterDate(article.date_publication)}
                    </p>
                  </article>
                ))
              )}

            </div>

          </aside>

        </section>

        {/* TOP STORIES */}
        <section className="mt-14 border-t border-white/10 pt-8">

          <div className="mb-7 flex items-center justify-between">
            <h2 className="text-2xl font-black">
              TOP <span className="text-red-500">STORIES</span>
            </h2>

            <a
              href="#actualites"
              className="text-xs text-gray-400 hover:text-red-500"
            >
              Toutes les actualités →
            </a>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {actualites.slice(0, 4).map((article) => (
              <article key={article.id} className="group">

                <div className="overflow-hidden">
                  <img
                    src={article.image_url || imageParDefaut}
                    alt={article.titre}
                    className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <span className="mt-4 block text-[10px] font-black tracking-widest text-red-500">
                  {article.categorie}
                </span>

                <a
  href={`/actualites/${article.slug}`}
  className="mt-2 block font-bold leading-6 group-hover:text-red-400"
>
  {article.titre}
</a>

                <p className="mt-3 text-xs text-gray-500">
                  {formaterDate(article.date_publication)}
                </p>

              </article>
            ))}

          </div>

        </section>

        {/* PODCASTS */}
<section
  id="podcasts"
  className="mt-16 border-t border-white/10 pt-10"
>
  <div className="flex items-center justify-between">
    <h2 className="text-2xl font-black">
      NOS <span className="text-red-500">PODCASTS</span>
    </h2>

    <span className="text-xs text-gray-400">
      AUDIO & VIDÉO
    </span>
  </div>

  {chargementPodcasts ? (
    <p className="mt-7 text-sm text-gray-400">
      Chargement des podcasts...
    </p>
  ) : podcasts.length === 0 ? (
    <div className="mt-7 bg-[#252525] p-8 text-center">
      <h3 className="font-bold">
        Aucun podcast disponible
      </h3>
      <p className="mt-2 text-sm text-gray-400">
        Nos prochains podcasts seront bientôt disponibles.
      </p>
    </div>
  ) : (
    <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
      {podcasts.map((podcast) => {
        const estYoutube =
          podcast.type === 'VIDEO' &&
          /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/.test(
            podcast.media_url
          )

        const videoId = estYoutube
          ? podcast.media_url.match(
              /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
            )?.[1]
          : null

        return (
          <article
            key={podcast.id}
            className="overflow-hidden bg-[#252525]"
          >
            {podcast.type === 'AUDIO' ? (
              <div className="flex h-44 items-center justify-center bg-[#303030]">
                {podcast.image_url ? (
                  <img
                    src={podcast.image_url}
                    alt={podcast.titre}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-6xl text-red-500">♫</span>
                )}
              </div>
            ) : estYoutube && videoId ? (
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={podcast.titre}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                controls
                poster={podcast.image_url || undefined}
                className="aspect-video w-full bg-black object-cover"
                src={podcast.media_url}
              >
                Votre navigateur ne prend pas en charge la vidéo.
              </video>
            )}

            <div className="p-5">
              <span className="text-xs font-bold uppercase text-red-500">
                {podcast.type} · {podcast.categorie || 'Podcast'}
              </span>

              <h3 className="mt-3 text-lg font-bold">
                {podcast.titre}
              </h3>

              {podcast.description && (
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {podcast.description}
                </p>
              )}

              {podcast.type === 'AUDIO' && (
                <audio
                  controls
                  preload="none"
                  className="mt-5 w-full"
                  src={podcast.media_url}
                >
                  Votre navigateur ne prend pas en charge l'audio.
                </audio>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )}
</section>

        {/* ÉMISSIONS */}
        <section
          id="emissions"
          className="mt-16 border-t border-white/10 pt-10"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black">
              NOS <span className="text-red-500">ÉMISSIONS</span>
            </h2>
            <span className="text-xs text-gray-400">PROGRAMMES MAPENDO+ TV</span>
          </div>

          <p className="mt-3 text-sm text-gray-400">
            Découvrez les rendez-vous et programmes de MAPENDO+ TV.
          </p>

          {chargementEmissions ? (
            <p className="mt-7 text-sm text-gray-400">
              Chargement des émissions...
            </p>
          ) : emissions.length === 0 ? (
            <div className="mt-7 bg-[#252525] p-8 text-center">
              <h3 className="font-bold">Aucune émission disponible</h3>
              <p className="mt-2 text-sm text-gray-400">
                Nos prochaines émissions seront bientôt disponibles.
              </p>
            </div>
          ) : (
            <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {emissions.map((emission) => {
                const estYoutube =
                  /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/.test(
                    emission.video_url
                  )

                const videoId = estYoutube
                  ? emission.video_url.match(
                      /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
                    )?.[1]
                  : null

                return (
                  <article
                    key={emission.id}
                    className="overflow-hidden bg-[#252525]"
                  >
                    {estYoutube && videoId ? (
                      <div className="aspect-video">
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title={emission.titre}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <video
                        controls
                        poster={emission.image_url || undefined}
                        className="aspect-video w-full bg-black object-cover"
                        src={emission.video_url}
                      >
                        Votre navigateur ne prend pas en charge la vidéo.
                      </video>
                    )}

                    <div className="p-5">
                      <span className="text-xs font-bold uppercase text-red-500">
                        {emission.categorie || 'Émission'}
                      </span>
                      <h3 className="mt-3 text-lg font-bold">
                        {emission.titre}
                      </h3>
                      {emission.description && (
                        <p className="mt-2 text-sm leading-6 text-gray-400">
                          {emission.description}
                        </p>
                      )}
                      {emission.image_url && (
                        <img
                          src={emission.image_url}
                          alt={emission.titre}
                          className="mt-4 max-h-40 w-full object-cover"
                        />
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* VIDÉOTHÈQUE */}
        <section
          id="videos"
          className="mt-16 border-t border-white/10 pt-10"
        >
          <h2 className="text-2xl font-black">
            VIDÉO<span className="text-red-500">THÈQUE</span>
          </h2>

          <p className="mt-3 text-sm text-gray-400">
            Retrouvez nos reportages, documentaires et meilleurs moments.
          </p>
        </section>

        {/* LECTEUR DIRECT */}
        <section
          id="direct"
          className="mt-16 border-t border-white/10 pt-10"
        >
          <h2 className="text-2xl font-black">
            REGARDER <span className="text-red-500">EN DIRECT</span>
          </h2>

          <div className="mt-7 aspect-video overflow-hidden bg-black">
            <iframe
              src="https://www.youtube.com/embed/live_stream?channel=UCCCPCZNChQdGa9EkATeye4g"
              title="MAPENDO+ TV en direct"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>

        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="mt-16 border-t border-white/10 pt-10"
        >
          <div className="mb-8">
            <span className="text-xs font-black uppercase tracking-[3px] text-red-500">
              Restons en contact
            </span>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              CONTACTEZ-<span className="text-red-500">NOUS</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-400">
              Une question, une proposition de partenariat ou une information
              à partager ? MAPENDO+ TV sera bientôt joignable par ses différents
              canaux de communication.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="bg-[#252525] p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-red-500">
                  Notre adresse
                </span>
                <h3 className="mt-2 text-lg font-bold">ISTM, Avenue Jean Marie KASEYA</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Kolwezi, Lualaba, République démocratique du Congo
                </p>
              </div>
              <div className="bg-[#252525] p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-red-500">
                  Téléphone
                </span>
                <p className="mt-2 text-sm text-gray-300">0994 042 230</p>
              </div>
              <div className="bg-[#252525] p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-red-500">
                  Adresse e-mail
                </span>
                <p className="mt-2 text-sm text-gray-300">mapendoplustelevision@gmail.com</p>
              </div>
              <div className="bg-[#252525] p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-red-500">
                  Réseaux sociaux
                </span>
                <p className="mt-2 text-sm text-gray-300">MAPENDO+RTOfficiel (Messenger)</p>
              </div>
            </div>

            <div className="bg-[#252525] p-6 md:p-8">
              <h3 className="text-xl font-black">ENVOYEZ-NOUS UN MESSAGE</h3>
              <p className="mt-2 text-sm text-gray-400">
                Le formulaire de contact sera activé prochainement.
              </p>
              <form className="mt-6 space-y-4" onSubmit={(event) => event.preventDefault()}>
                <div>
                  <label htmlFor="contact-nom" className="mb-2 block text-xs font-semibold text-gray-300">
                    Votre nom
                  </label>
                  <input
                    id="contact-nom"
                    type="text"
                    placeholder="Entrez votre nom"
                    className="w-full border border-white/10 bg-[#1b1b1b] px-4 py-3 text-sm text-white outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-xs font-semibold text-gray-300">
                    Votre adresse e-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="exemple@email.com"
                    className="w-full border border-white/10 bg-[#1b1b1b] px-4 py-3 text-sm text-white outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label htmlFor="contact-sujet" className="mb-2 block text-xs font-semibold text-gray-300">
                    Sujet
                  </label>
                  <input
                    id="contact-sujet"
                    type="text"
                    placeholder="Objet de votre message"
                    className="w-full border border-white/10 bg-[#1b1b1b] px-4 py-3 text-sm text-white outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-2 block text-xs font-semibold text-gray-300">
                    Votre message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Écrivez votre message..."
                    className="w-full resize-y border border-white/10 bg-[#1b1b1b] px-4 py-3 text-sm text-white outline-none focus:border-red-600"
                  />
                </div>
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed bg-red-800/60 px-6 py-3 text-xs font-black text-white"
                  title="Le formulaire sera activé après la connexion au backend"
                >
                  ENVOYER — BIENTÔT DISPONIBLE
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* À PROPOS */}
        <section
          id="apropos"
          className="mt-16 border-t border-white/10 pt-10"
        >
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-black uppercase tracking-[3px] text-red-500">
                Découvrez MAPENDO+ TV
              </span>
              <h2 className="mt-3 text-3xl font-black md:text-4xl">
                À PROPOS DE <span className="text-red-500">NOUS</span>
              </h2>
              <p className="mt-6 text-sm leading-7 text-gray-300">
                MAPENDO+ TV est une chaîne de télévision basée à Kolwezi,
                dans la province du Lualaba, en République démocratique du Congo.
                Notre ambition est de proposer une information de qualité,
                de valoriser les réalités locales et de faire découvrir les
                initiatives et les talents de notre société.
              </p>
              <p className="mt-4 text-sm font-bold text-white">
                « Informer, réfléchir et agir pour demain. »
              </p>
              <p className="mt-4 text-sm leading-7 text-gray-400">
                À travers nos actualités, reportages, émissions et contenus
                audiovisuels, nous souhaitons rapprocher les communautés et
                ouvrir une fenêtre sur l'actualité nationale et internationale.
              </p>
            </div>

            <div className="bg-[#252525] p-7 md:p-9">
              <div className="border-l-4 border-red-600 pl-5">
                <h3 className="text-xl font-black">NOTRE MISSION</h3>
                <p className="mt-3 text-sm leading-7 text-gray-400">
                  Informer, éduquer et divertir notre public grâce à des
                  programmes variés et des contenus audiovisuels de qualité.
                </p>
              </div>
              <div className="mt-8 border-l-4 border-red-600 pl-5">
                <h3 className="text-xl font-black">NOTRE VISION</h3>
                <p className="mt-3 text-sm leading-7 text-gray-400">
                  Devenir une chaîne reconnue au niveau national et
                  international, qui donne de la visibilité aux réalités
                  et aux voix de notre société.
                </p>
              </div>
              <div className="mt-8 border-l-4 border-red-600 pl-5">
                <h3 className="text-xl font-black">NOS VALEURS</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['Professionnalisme', 'Crédibilité', 'Intégrité', 'Proximité', 'Innovation'].map((valeur) => (
                    <span
                      key={valeur}
                      className="bg-[#353535] px-3 py-2 text-xs font-semibold text-gray-300"
                    >
                      {valeur}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* PIED DE PAGE */}
      <footer className="mt-20 border-t border-white/10 bg-black px-6 py-12">

        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-8 md:flex-row">

          <div className="flex items-center gap-4">

            <img
              src={logo}
              alt="MAPENDO+ TV"
              className="h-20 w-20 rounded-lg bg-black object-contain"
            />

            <div>
              <h2 className="text-2xl font-black">
                MAPENDO<span className="text-red-500">+</span>
              </h2>

              <p className="text-xs tracking-[3px] text-gray-500">
                TELEVISION
              </p>
            </div>

          </div>

          <p className="text-xs text-gray-500">
            © 2026 MAPENDO+ TV — Tous droits réservés.
          </p>

        </div>

      </footer>

    </div>
  )
}

export default App