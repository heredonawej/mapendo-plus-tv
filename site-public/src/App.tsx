import { useEffect, useMemo, useState } from 'react'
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
import {
  obtenirEvenements,
  type Evenement,
} from './services/evenementsService'

const CATEGORIES_PODCASTS = [
  'Journaux',
  'Interviews',
  'Débats',
  'Reportages',
  'Culture',
  'Sport',
  'Éducation',
  'Magazines',
]

function App() {
  const [actualites, setActualites] = useState<Actualite[]>([])
const [chargement, setChargement] = useState(true)

const [podcasts, setPodcasts] = useState<Podcast[]>([])
const [recherchePodcast, setRecherchePodcast] = useState('')
const [categoriePodcast, setCategoriePodcast] = useState('Toutes')
const [afficherTousPodcasts, setAfficherTousPodcasts] = useState(false)
const [chargementPodcasts, setChargementPodcasts] = useState(true)

const [emissions, setEmissions] = useState<Emission[]>([])
const [chargementEmissions, setChargementEmissions] = useState(true)
const [evenements, setEvenements] = useState<Evenement[]>([])
const [chargementEvenements, setChargementEvenements] = useState(true)
const [recherche, setRecherche] = useState('')
const [menuMobileOuvert, setMenuMobileOuvert] = useState(false)
const [categorieEmission, setCategorieEmission] = useState('Toutes')
const [afficherToutesEmissions, setAfficherToutesEmissions] = useState(false)
const [radioOuverte, setRadioOuverte] = useState(false)

const resultatsRecherche = recherche.trim()
  ? actualites.filter((article) =>
      article.titre.toLowerCase().includes(recherche.trim().toLowerCase())
    ).slice(0, 6)
  : []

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

  const chargerEvenements = async () => {
  try {
    const donnees = await obtenirEvenements()
    setEvenements(donnees)
  } catch (error) {
    console.error('Erreur de chargement des événements :', error)
  } finally {
    setChargementEvenements(false)
  }
}

  chargerActualites()
  chargerPodcasts()
  chargerEmissions()
  chargerEvenements()
}, [])

  const podcastsFiltres = useMemo(() => {
  return podcasts.filter((podcast) => {
    const correspondRecherche = podcast.titre
      .toLowerCase()
      .includes(recherchePodcast.toLowerCase())

    const correspondCategorie =
      categoriePodcast === 'Toutes' ||
      podcast.categorie === categoriePodcast

    return podcast.type === 'AUDIO' && correspondRecherche && correspondCategorie
  })
}, [podcasts, recherchePodcast, categoriePodcast])

  const categoriesEmissions = useMemo(() => Array.from(new Set(emissions.map((emission) => emission.categorie?.trim()).filter((categorie): categorie is string => Boolean(categorie)))), [emissions])
  const podcastsVisibles = afficherTousPodcasts || categoriePodcast !== 'Toutes' ? podcastsFiltres : podcastsFiltres.slice(0, 6)

  const emissionsFiltrees = useMemo(() => emissions.filter((emission) => categorieEmission === 'Toutes' || emission.categorie === categorieEmission), [emissions, categorieEmission])
  const emissionsVisibles = afficherToutesEmissions || categorieEmission !== 'Toutes' ? emissionsFiltrees : emissionsFiltrees.slice(0, 6)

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

      {/* EN-TÊTE PRINCIPAL : IDENTITÉ, ACTIONS ET NAVIGATION SUR DEUX NIVEAUX */}
      <header className="border-b border-white/10 bg-[#202020]">
        <div className="mx-auto max-w-[1500px] px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a href="#accueil" className="flex shrink-0 items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-black p-1 sm:h-16 sm:w-16">
                <img src={logo} alt="MAPENDO+ TV" className="h-full w-full object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight sm:text-2xl">MAPENDO<span className="text-red-500">+</span></h1>
                <p className="text-[9px] font-bold tracking-[3px] text-gray-400">TELEVISION</p>
              </div>
            </a>

            <div className="ml-auto flex min-w-0 items-center gap-2">
              <div className="relative hidden min-w-0 sm:block sm:w-56">
                <label htmlFor="recherche-actualites" className="sr-only">Rechercher une actualité</label>
                <input
                  id="recherche-actualites"
                  type="search"
                  value={recherche}
                  onChange={(event) => setRecherche(event.target.value)}
                  placeholder="Rechercher une actualité..."
                  className="w-full border border-white/15 bg-[#171717] px-3 py-2.5 pr-9 text-xs text-white outline-none placeholder:text-gray-500 focus:border-red-600"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">⌕</span>
                {recherche.trim() && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto border border-white/10 bg-[#242424] shadow-xl">
                    {resultatsRecherche.length ? resultatsRecherche.map((article) => (
                      <a key={article.id} href={`/actualites/${article.slug}`} className="block border-b border-white/10 px-3 py-3 text-xs hover:bg-white/5">
                        {article.titre}
                      </a>
                    )) : <p className="px-3 py-3 text-xs text-gray-400">Aucune actualité trouvée.</p>}
                  </div>
                )}
              </div>
              <a href="#direct" className="flex shrink-0 items-center gap-2 bg-red-700 px-3 py-3 text-[10px] font-black hover:bg-red-800 sm:px-5 sm:text-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> EN DIRECT
              </a>
              <button type="button" onClick={() => setMenuMobileOuvert(!menuMobileOuvert)} aria-expanded={menuMobileOuvert} aria-label="Ouvrir le menu" className="rounded border border-white/20 px-3 py-2 text-xs font-bold sm:hidden">
                {menuMobileOuvert ? 'FERMER' : 'MENU'}
              </button>
            </div>
          </div>

          <nav aria-label="Navigation principale" className={`${menuMobileOuvert ? 'flex' : 'hidden'} mt-4 w-full flex-wrap items-center justify-center gap-x-7 gap-y-2 border-t border-white/10 pt-3 text-xs font-semibold text-gray-300 sm:flex sm:text-sm`}>
            <a onClick={() => setMenuMobileOuvert(false)} href="#accueil" className="py-2 hover:text-red-500">Accueil</a>
            <a onClick={() => setMenuMobileOuvert(false)} href="#actualites" className="py-2 hover:text-red-500">L'actualité à la une</a>
            <details className="group relative">
              <summary className="cursor-pointer list-none py-2 hover:text-red-500">Émissions <span className="text-red-500">⌄</span></summary>
              <div className="absolute left-0 top-full z-50 mt-2 max-h-72 min-w-56 overflow-y-auto border border-white/10 bg-[#242424] p-2 shadow-2xl">
                <a onClick={() => { setCategorieEmission('Toutes'); setAfficherToutesEmissions(false); setMenuMobileOuvert(false) }} href="#emissions" className="block px-3 py-2.5 hover:bg-white/5 hover:text-red-500">Toutes les émissions</a>
                {categoriesEmissions.map((categorie) => <a key={categorie} onClick={() => { setCategorieEmission(categorie); setMenuMobileOuvert(false) }} href="#emissions" className="block px-3 py-2.5 hover:bg-white/5 hover:text-red-500">{categorie}</a>)}
                {categoriesEmissions.length === 0 && <span className="block px-3 py-2 text-gray-500">Catégories à venir</span>}
              </div>
            </details>
            <details className="group relative">
              <summary className="cursor-pointer list-none py-2 hover:text-red-500">Podcasts <span className="text-red-500">⌄</span></summary>
              <div className="absolute left-0 top-full z-50 mt-2 max-h-72 min-w-48 overflow-y-auto border border-white/10 bg-[#242424] p-2 shadow-2xl">
                <a onClick={() => { setCategoriePodcast('Toutes'); setMenuMobileOuvert(false) }} href="#podcasts" className="block px-3 py-2.5 hover:bg-white/5 hover:text-red-500">Toutes les catégories</a>
                {CATEGORIES_PODCASTS.map((categorie) => <a key={categorie} onClick={() => { setCategoriePodcast(categorie); setMenuMobileOuvert(false) }} href="#podcasts" className="block px-3 py-2.5 hover:bg-white/5 hover:text-red-500">{categorie}</a>)}
              </div>
            </details>
            <a onClick={() => setMenuMobileOuvert(false)} href="#evenements" className="py-2 hover:text-red-500">Événements</a>
            <a onClick={() => setMenuMobileOuvert(false)} href="#apropos" className="py-2 hover:text-red-500">À propos</a>
            <a onClick={() => setMenuMobileOuvert(false)} href="#contact" className="py-2 hover:text-red-500">Contact</a>
          </nav>

          <div className="relative mt-3 sm:hidden">
            <label htmlFor="recherche-actualites-mobile" className="sr-only">Rechercher une actualité</label>
            <input id="recherche-actualites-mobile" type="search" value={recherche} onChange={(event) => setRecherche(event.target.value)} placeholder="Rechercher une actualité..." className="w-full border border-white/15 bg-[#171717] px-3 py-2.5 text-xs text-white outline-none placeholder:text-gray-500 focus:border-red-600" />
          </div>
        </div>
      </header>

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

        {/* LECTEURS EN DIRECT : TV ET RADIO */}
        <section className="mb-10 grid gap-6 border-b border-white/10 pb-10 md:grid-cols-2">
          <div id="direct" className="min-w-0">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold">MAPENDO+ TV EN DIRECT</h3>
              <span className="bg-red-700 px-2 py-1 text-[10px] font-black">LIVE</span>
            </div>
            <div className="overflow-hidden border border-white/10 bg-black">
              <div className="aspect-video w-full">
                <iframe
                  className="h-full w-full"
                  src="https://www.youtube.com/embed/live_stream?channel=UCCCPCZNChQdGa9EkATeye4g"
                  title="MAPENDO+ TV en direct"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <div className="p-3">
                <h3 className="font-bold">Regardez MAPENDO+ TV</h3>
                <p className="mt-2 text-xs text-gray-400">Suivez nos programmes directement sur notre site.</p>
              </div>
            </div>
          </div>

          <div id="radio" className="min-w-0 self-start">
            <button
              type="button"
              onClick={() => setRadioOuverte((ouverte) => !ouverte)}
              aria-expanded={radioOuverte}
              aria-controls="contenu-radio"
              className="flex w-full items-center justify-between border border-white/10 bg-[#252525] px-4 py-4 text-left transition hover:border-red-600"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-700 text-lg">♫</span>
                <span className="font-bold">MAPENDO+ RADIO</span>
                <span className="bg-red-700 px-2 py-1 text-[10px] font-black">LIVE</span>
              </span>
              <span className="text-xl text-red-500" aria-hidden="true">{radioOuverte ? '−' : '+'}</span>
            </button>

            {radioOuverte && (
              <div id="contenu-radio" className="border-x border-b border-white/10 bg-[#252525] p-4 sm:p-5">
                <h3 className="text-base font-black sm:text-lg">Écoutez MAPENDO+ RADIO</h3>
                <p className="mt-1 text-xs text-gray-400 sm:text-sm">Votre espace radio, en direct sur MAPENDO+ TV.</p>
                <div className="mt-4 rounded-md border border-white/10 bg-[#1b1b1b] p-2 sm:p-3">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">Lecteur radio en direct</p>
                  <audio
                    controls
                    preload="none"
                    aria-label="Écouter MAPENDO+ Radio en direct"
                    className="block h-10 w-full min-w-0"
                    src="https://rfimonde64k.ice.infomaniak.ch/rfimonde-64.mp3"
                  >
                    Votre navigateur ne prend pas en charge la lecture audio.
                  </audio>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* GRILLE PRINCIPALE */}
        <section id="actualites" className="grid gap-7 lg:grid-cols-12">

          {/* COLONNE CENTRALE : GRANDE ACTUALITÉ */}
          <section className="lg:col-span-9">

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
                    className="aspect-[4/3] w-full object-cover object-center sm:aspect-[16/9]"
                    loading="eager"
                    fetchPriority="high"
                    onError={(event) => { event.currentTarget.src = imageParDefaut }}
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
              <span className="text-red-500">ACTUALITES</span>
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
                    className="aspect-[16/10] w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(event) => { event.currentTarget.src = imageParDefaut }}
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
      <span className="text-red-500">PODCASTS</span>
    </h2>

    <span className="text-xs text-gray-400">
      NOS CONTENUS AUDIO
    </span>
  </div>

  <p className="mt-3 text-sm text-gray-400">
    Écoutez nos journaux, interviews, débats et reportages.
  </p>

  {/* RECHERCHE ET CATÉGORIES */}
  <div className="mt-7 grid gap-4 md:grid-cols-2">
    <input
      type="text"
      value={recherchePodcast}
      onChange={(e) => setRecherchePodcast(e.target.value)}
      placeholder="Rechercher un podcast par titre..."
      className="w-full border border-white/10 bg-[#252525] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
    />

    <select
      value={categoriePodcast}
      onChange={(e) => setCategoriePodcast(e.target.value)}
      className="w-full border border-white/10 bg-[#252525] px-4 py-3 text-sm text-white outline-none focus:border-red-500"
    >
      <option value="Toutes">Toutes les catégories</option>

      {CATEGORIES_PODCASTS.map((categorie) => (
        <option key={categorie} value={categorie}>
          {categorie}
        </option>
      ))}
    </select>
  </div>

  {/* LISTE DES PODCASTS */}
  {chargementPodcasts ? (
    <p className="mt-7 text-sm text-gray-400">
      Chargement des podcasts...
    </p>
  ) : podcastsFiltres.length === 0 ? (
    <div className="mt-7 bg-[#252525] p-8 text-center">
      <h3 className="font-bold">
        Aucun podcast trouvé
      </h3>

      <p className="mt-2 text-sm text-gray-400">
        Essayez une autre recherche ou une autre catégorie.
      </p>
    </div>
  ) : (
    <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
      {podcastsVisibles.map((podcast) => (
        <article
          key={podcast.id}
          className="overflow-hidden bg-[#252525]"
        >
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

          <div className="p-5">
            <span className="text-xs font-bold uppercase text-red-500">
              {podcast.categorie || 'Podcast'}
            </span>

            <h3 className="mt-3 text-lg font-bold">
              {podcast.titre}
            </h3>

            {podcast.description && (
              <p className="mt-2 text-sm leading-6 text-gray-400">
                {podcast.description}
              </p>
            )}

            <audio
              controls
              preload="none"
              className="mt-3 h-9 w-full max-w-full sm:mt-5 sm:h-auto"
              src={podcast.media_url}
            >
              Votre navigateur ne prend pas en charge l'audio.
            </audio>
          </div>
        </article>
      ))}
    </div>
  )}
  {!chargementPodcasts && categoriePodcast === 'Toutes' && podcastsFiltres.length > 6 && (
    <div className="mt-8 flex justify-center">
      <button
        type="button"
        onClick={() => setAfficherTousPodcasts(!afficherTousPodcasts)}
        className="border border-red-600 px-6 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-700"
      >
        {afficherTousPodcasts ? 'Afficher moins' : `Voir tous les podcasts (${podcastsFiltres.length})`}
      </button>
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
              <span className="text-red-500">ÉMISSIONS</span>
            </h2>
            <span className="text-xs text-gray-400">PROGRAMMES MAPENDO+ TV</span>
          </div>

          <p className="mt-3 text-sm text-gray-400">
            Découvrez les rendez-vous et programmes de MAPENDO+ TV.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="filtre-emissions" className="text-xs font-bold uppercase tracking-wider text-gray-400">Parcourir par catégorie</label>
            <select id="filtre-emissions" value={categorieEmission} onChange={(event) => { setCategorieEmission(event.target.value); setAfficherToutesEmissions(true) }} className="w-full border border-white/10 bg-[#252525] px-4 py-3 text-sm text-white outline-none focus:border-red-500 sm:max-w-xs">
              <option value="Toutes">Toutes les catégories</option>
              {categoriesEmissions.map((categorie) => <option key={categorie} value={categorie}>{categorie}</option>)}
            </select>
          </div>

          {chargementEmissions ? (
            <p className="mt-7 text-sm text-gray-400">
              Chargement des émissions...
            </p>
          ) : emissionsFiltrees.length === 0 ? (
            <div className="mt-7 bg-[#252525] p-8 text-center">
              <h3 className="font-bold">Aucune émission disponible</h3>
              <p className="mt-2 text-sm text-gray-400">
                Nos prochaines émissions seront bientôt disponibles.
              </p>
            </div>
          ) : (
            <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {emissionsVisibles.map((emission) => {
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
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          {!chargementEmissions && categorieEmission === 'Toutes' && emissionsFiltrees.length > 6 && (
            <button type="button" onClick={() => setAfficherToutesEmissions(!afficherToutesEmissions)} className="mt-7 border border-red-600 px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-700">
              {afficherToutesEmissions ? 'Afficher moins' : `Voir toutes les émissions (${emissionsFiltrees.length})`}
            </button>
          )}
        </section>

{/* ÉVÉNEMENTS */}
<section
  id="evenements"
  className="mt-16 border-t border-white/10 pt-10"
>
  <div className="flex items-center justify-between">
    <h2 className="text-2xl font-black">
      <span className="text-red-500">ÉVÉNEMENTS</span>
    </h2>
    <span className="text-xs text-gray-400">
      ACTUALITÉS ET RENDEZ-VOUS
    </span>
  </div>

  <p className="mt-3 text-sm text-gray-400">
    Retrouvez les événements et les rendez-vous organisés ou couverts par MAPENDO+ TV.
  </p>

  {chargementEvenements ? (
    <p className="mt-7 text-sm text-gray-400">
      Chargement des événements...
    </p>
  ) : evenements.length === 0 ? (
    <div className="mt-7 bg-[#252525] p-8 text-center">
      <h3 className="font-bold">
        Aucun événement disponible
      </h3>
      <p className="mt-2 text-sm text-gray-400">
        Nos prochains événements seront bientôt disponibles.
      </p>
    </div>
  ) : (
    <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
      {evenements.map((evenement) => (
        <article
          key={evenement.id}
          className="overflow-hidden bg-[#252525]"
        >
          {evenement.image_url ? (
            <img
              src={evenement.image_url}
              alt={evenement.titre}
              className="h-48 w-full object-cover"
            />
          ) : (
            <div className="flex h-48 items-center justify-center bg-[#303030]">
              <span className="text-5xl text-red-500">📅</span>
            </div>
          )}

          <div className="p-5">
            <h3 className="text-lg font-bold">
              {evenement.titre}
            </h3>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              {evenement.description}
            </p>

            {evenement.lieu && (
              <p className="mt-4 text-xs text-gray-300">
                📍 {evenement.lieu}
              </p>
            )}

            <p className="mt-2 text-xs font-semibold text-red-500">
              📅 {new Date(evenement.date_evenement).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </article>
      ))}
    </div>
  )}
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
              CONTACT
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
                À PROPOS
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

      {/* PIED DE PAGE PROFESSIONNEL */}
      <footer className="mt-20 border-t border-white/10 bg-[#101010] px-6 pb-6 pt-14">
        <div className="mx-auto grid max-w-[1500px] gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* IDENTITÉ DE LA CHAÎNE */}
          <div>
            <a href="#accueil" className="inline-flex items-center gap-3">
              <img
                src={logo}
                alt="MAPENDO+ TV"
                className="h-16 w-16 rounded-lg bg-black object-contain"
              />
              <div>
                <h2 className="text-2xl font-black">
                  MAPENDO<span className="text-red-500">+</span>
                </h2>
                <p className="text-[10px] font-bold tracking-[3px] text-gray-500">
                  TELEVISION
                </p>
              </div>
            </a>
            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Votre fenêtre sur l'actualité, la culture et les événements d'ici et d'ailleurs.
            </p>
            <p className="mt-3 text-sm font-semibold text-white">
              Informer, réfléchir et agir pour demain.
            </p>
          </div>

          {/* NAVIGATION PRINCIPALE */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Navigation
            </h3>
            <nav aria-label="Navigation du pied de page" className="flex flex-col items-start gap-3 text-sm text-gray-400">
              <a href="#accueil" className="transition hover:translate-x-1 hover:text-red-500">Accueil</a>
              <a href="#actualites" className="transition hover:translate-x-1 hover:text-red-500">L'actualité à la une</a>
              <a href="#emissions" className="transition hover:translate-x-1 hover:text-red-500">Émissions</a>
              <a href="#podcasts" className="transition hover:translate-x-1 hover:text-red-500">Podcasts</a>
              <a href="#evenements" className="transition hover:translate-x-1 hover:text-red-500">Événements</a>
            </nav>
          </div>

          {/* DÉCOUVRIR */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Découvrir
            </h3>
            <nav aria-label="Autres rubriques" className="flex flex-col items-start gap-3 text-sm text-gray-400">
              <a href="#direct" className="transition hover:translate-x-1 hover:text-red-500">TV en direct</a>
              <a href="#radio" className="transition hover:translate-x-1 hover:text-red-500">Radio en direct</a>
              <a href="#apropos" className="transition hover:translate-x-1 hover:text-red-500">À propos</a>
              <a href="#contact" className="transition hover:translate-x-1 hover:text-red-500">Nous contacter</a>
            </nav>
          </div>

          {/* RAPPEL DIRECT */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Restez connectés
            </h3>
            <p className="text-sm leading-7 text-gray-400">
              Suivez MAPENDO+ TV et retrouvez nos contenus et programmes en continu.
            </p>
            <a href="#direct" className="mt-5 inline-flex items-center gap-2 bg-red-700 px-5 py-3 text-xs font-black tracking-wide text-white transition hover:bg-red-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              REGARDER EN DIRECT
            </a>
          </div>

        </div>

        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            <a
  href="/admin"
  className="cursor-pointer transition hover:text-red-500"
  title="Connexion administrateur"
>
  © {new Date().getFullYear()} MAPENDO+ TV — Tous droits réservés.
</a>
          </p>
          <a href="#accueil" className="text-xs font-bold text-gray-400 transition hover:text-red-500">
            RETOUR EN HAUT ↑
          </a>
        </div>
      </footer>

    </div>
  )
}

export default App