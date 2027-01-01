import { useEffect, useMemo, useRef, useState } from 'react'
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

type LecteurYoutube = { pauseVideo: () => void }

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
function LecteurPodcast({ src, titre }: { src: string; titre: string }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [lecture, setLecture] = useState(false)
  const [temps, setTemps] = useState(0)
  const [duree, setDuree] = useState(0)

  const formaterTemps = (secondes: number) => {
    if (!Number.isFinite(secondes)) return '0:00'

    const minutes = Math.floor(secondes / 60)
    const reste = Math.floor(secondes % 60)

    return `${minutes}:${String(reste).padStart(2, '0')}`
  }

  const basculerLecture = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      try {
        await audio.play()
      } catch (error) {
        console.error('Impossible de lire ce podcast :', error)
      }
    } else {
      audio.pause()
    }
  }

  return (
    <div className="mt-5 rounded-lg border border-white/10 bg-[#1b1b1b] p-4">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setLecture(true)}
        onPause={() => setLecture(false)}
        onTimeUpdate={(e) => setTemps(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)}
        onEnded={() => setLecture(false)}
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={basculerLecture}
          aria-label={lecture ? 'Mettre en pause' : `Lire ${titre}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-700 text-xl text-white hover:bg-red-600"
        >
          {lecture ? 'Ⅱ' : '▶'}
        </button>

        <div className="min-w-0 flex-1">
          <input
            type="range"
            min="0"
            max={duree || 0}
            value={Math.min(temps, duree || 0)}
            onChange={(e) => {
              const audio = audioRef.current
              if (audio) {
                audio.currentTime = Number(e.target.value)
              }
            }}
            className="w-full cursor-pointer accent-red-600"
            aria-label="Progression du podcast"
          />

          <div className="flex justify-between text-xs text-gray-400">
            <span>{formaterTemps(temps)}</span>
            <span>{formaterTemps(duree)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [actualites, setActualites] = useState<Actualite[]>([])
const [chargement, setChargement] = useState(true)
const [indexActualite, setIndexActualite] = useState(0)

const [podcasts, setPodcasts] = useState<Podcast[]>([])
const [recherchePodcast, setRecherchePodcast] = useState('')
const [categoriePodcast, setCategoriePodcast] = useState('Toutes')
const [afficherTousPodcasts, setAfficherTousPodcasts] = useState(false)
const [chargementPodcasts, setChargementPodcasts] = useState(true)

const [emissions, setEmissions] = useState<Emission[]>([])
const [chargementEmissions, setChargementEmissions] = useState(true)
const [evenements, setEvenements] = useState<Evenement[]>([])
const [chargementEvenements, setChargementEvenements] = useState(true)
const [categorieEvenement, setCategorieEvenement] = useState('Toutes')
const [periodeEvenement, setPeriodeEvenement] = useState('Tous')
const [recherche, setRecherche] = useState('')
const [menuMobileOuvert, setMenuMobileOuvert] = useState(false)
const [categorieEmission, setCategorieEmission] = useState('Toutes')
const [afficherToutesEmissions, setAfficherToutesEmissions] = useState(false)
const [radioOuverte, setRadioOuverte] = useState(false)

// Références et états du lecteur TV flottant et des lecteurs YouTube.
const lecteursYoutubeRef = useRef<Record<string, LecteurYoutube>>({})
const ancreTVRef = useRef<HTMLDivElement | null>(null)
const lecteurTVRef = useRef<HTMLDivElement | null>(null)
const decalageTV = useRef({ x: 0, y: 0 })
const [tvFlottante, setTvFlottante] = useState(false)
const [tvReduite, setTvReduite] = useState(false)
const [positionTV, setPositionTV] = useState({ x: 0, y: 0 })
const [deplacementTV, setDeplacementTV] = useState(false)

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

  // Un seul média HTML peut être lu à la fois : audio, radio ou vidéo.
  useEffect(() => {
    const gererLecture = (event: Event) => {
      const actif = event.target
      if (!(actif instanceof HTMLMediaElement)) return
      document.querySelectorAll<HTMLMediaElement>('audio, video').forEach((media) => {
        if (media !== actif && !media.paused) media.pause()
      })
      Object.values(lecteursYoutubeRef.current).forEach((lecteur) => {
        try { lecteur.pauseVideo() } catch { /* lecteur pas encore prêt */ }
      })
    }
    document.addEventListener('play', gererLecture, true)
    return () => document.removeEventListener('play', gererLecture, true)
  }, [])

  // L'API YouTube permet de détecter le vrai démarrage d'une vidéo intégrée.
  useEffect(() => {
    const initialiserLecteurs = () => {
      const win = window as any
      if (!win.YT?.Player) return
      document.querySelectorAll<HTMLIFrameElement>('iframe[data-mapendo-youtube]').forEach((iframe) => {
        const id = iframe.id
        if (!id || lecteursYoutubeRef.current[id]) return
        lecteursYoutubeRef.current[id] = new win.YT.Player(id, {
          events: {
            onStateChange: (event: any) => {
              if (event.data !== win.YT.PlayerState.PLAYING) return
              document.querySelectorAll<HTMLMediaElement>('audio, video').forEach((media) => media.pause())
              Object.entries(lecteursYoutubeRef.current).forEach(([autreId, lecteur]) => {
                if (autreId !== id) {
                  try { lecteur.pauseVideo() } catch { /* lecteur pas encore prêt */ }
                }
              })
            },
          },
        })
      })
    }
    const win = window as any
    if (win.YT?.Player) {
      initialiserLecteurs()
      return
    }
    const existant = document.querySelector<HTMLScriptElement>('script[data-mapendo-youtube-api]')
    if (!existant) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.dataset.mapendoYoutubeApi = 'true'
      document.body.appendChild(script)
    }
    const ancienCallback = win.onYouTubeIframeAPIReady
    win.onYouTubeIframeAPIReady = () => {
      if (typeof ancienCallback === 'function') ancienCallback()
      initialiserLecteurs()
    }
    const observer = new MutationObserver(initialiserLecteurs)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [emissions])

  // Le lecteur TV devient flottant uniquement lorsque son emplacement initial sort de l'écran.
  useEffect(() => {
    const verifierDefilement = () => {
      const element = ancreTVRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      setTvFlottante(rect.bottom < 0)
      if (rect.bottom >= 0) {
        setTvReduite(false)
        setPositionTV({ x: 0, y: 0 })
      }
    }
    window.addEventListener('scroll', verifierDefilement, { passive: true })
    window.addEventListener('resize', verifierDefilement)
    verifierDefilement()
    return () => {
      window.removeEventListener('scroll', verifierDefilement)
      window.removeEventListener('resize', verifierDefilement)
    }
  }, [])

  useEffect(() => {
    if (!deplacementTV) return
    const deplacer = (event: PointerEvent) => {
      setPositionTV({
        x: Math.max(-window.innerWidth + 280, Math.min(window.innerWidth - 280, event.clientX - decalageTV.current.x)),
        y: Math.max(-window.innerHeight + 100, Math.min(window.innerHeight - 100, event.clientY - decalageTV.current.y)),
      })
    }
    const terminer = () => setDeplacementTV(false)
    window.addEventListener('pointermove', deplacer)
    window.addEventListener('pointerup', terminer)
    return () => {
      window.removeEventListener('pointermove', deplacer)
      window.removeEventListener('pointerup', terminer)
    }
  }, [deplacementTV])

  const podcastsFiltres = useMemo(() => {
  return podcasts.filter((podcast) => {
    const correspondRecherche = podcast.titre
      .toLowerCase()
      .includes(recherchePodcast.toLowerCase())

    const correspondCategorie =
      categoriePodcast === 'Toutes' ||
      podcast.categorie === categoriePodcast

    return String(podcast.type || '').trim().toUpperCase() === 'AUDIO' && Boolean(podcast.media_url?.trim()) && correspondRecherche && correspondCategorie
  })
}, [podcasts, recherchePodcast, categoriePodcast])

  const categoriesEmissions = useMemo(() => Array.from(new Set(emissions.map((emission) => emission.categorie?.trim()).filter((categorie): categorie is string => Boolean(categorie)))), [emissions])
  const podcastsVisibles = afficherTousPodcasts || categoriePodcast !== 'Toutes' ? podcastsFiltres : podcastsFiltres.slice(0, 6)

  const emissionsFiltrees = useMemo(() => emissions.filter((emission) => categorieEmission === 'Toutes' || emission.categorie === categorieEmission), [emissions, categorieEmission])
  const emissionsVisibles = afficherToutesEmissions || categorieEmission !== 'Toutes' ? emissionsFiltrees : emissionsFiltrees.slice(0, 6)

  const categoriesEvenements = useMemo(
  () =>
    Array.from(
      new Set(
        evenements
          .map((evenement) => evenement.categorie?.trim())
          .filter((categorie): categorie is string => Boolean(categorie))
      )
    ),
  [evenements]
)

const evenementsFiltres = useMemo(() => {
  const aujourdHui = new Date()
  aujourdHui.setHours(0, 0, 0, 0)

  return evenements.filter((evenement) => {
    const dateEvenement = new Date(evenement.date_evenement)
    dateEvenement.setHours(0, 0, 0, 0)

    const correspondCategorie =
      categorieEvenement === 'Toutes' ||
      evenement.categorie === categorieEvenement

    const correspondPeriode =
      periodeEvenement === 'Tous' ||
      (periodeEvenement === 'Avenir' && dateEvenement >= aujourdHui) ||
      (periodeEvenement === 'Passes' && dateEvenement < aujourdHui)

    return correspondCategorie && correspondPeriode
  })
}, [evenements, categorieEvenement, periodeEvenement])

  // Le carrousel place d'abord l'actualité marquée « À la une ».
  const actualitesSlides = useMemo(() => {
    const principales = actualites.filter((article) => article.a_la_une)
    const autres = actualites.filter((article) => !article.a_la_une)
    return [...principales, ...autres]
  }, [actualites])

  useEffect(() => {
    if (actualitesSlides.length <= 1) {
      setIndexActualite(0)
      return
    }
    const minuterie = window.setInterval(() => {
      setIndexActualite((index) => (index + 1) % actualitesSlides.length)
    }, 6000)
    return () => window.clearInterval(minuterie)
  }, [actualitesSlides.length])

  useEffect(() => {
    if (indexActualite >= actualitesSlides.length) setIndexActualite(0)
  }, [indexActualite, actualitesSlides.length])

  const actualitePrincipale = actualitesSlides[indexActualite]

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
          <div id="direct" ref={ancreTVRef} className="min-w-0">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold">MAPENDO+ TV EN DIRECT</h3>
              <span className="bg-red-700 px-2 py-1 text-[10px] font-black">LIVE</span>
            </div>
            <div
              ref={lecteurTVRef}
              className={`overflow-hidden border border-white/10 bg-black ${tvFlottante ? 'fixed bottom-5 right-5 z-[100] shadow-2xl' : ''}`}
              style={tvFlottante ? { width: tvReduite ? '230px' : 'min(420px, calc(100vw - 2rem))', transform: `translate(${positionTV.x}px, ${positionTV.y}px)` } : undefined}
            >
              {tvFlottante && (
                <div
                  className="flex cursor-move items-center justify-between bg-[#292929] px-3 py-2 text-xs font-bold"
                  onPointerDown={(event) => {
                    decalageTV.current = { x: event.clientX - positionTV.x, y: event.clientY - positionTV.y }
                    setDeplacementTV(true)
                  }}
                >
                  <span>MAPENDO+ TV — EN DIRECT</span>
                  <button type="button" className="ml-3 rounded bg-red-700 px-2 py-1 text-white" onPointerDown={(event) => event.stopPropagation()} onClick={() => setTvReduite((valeur) => !valeur)} aria-label={tvReduite ? 'Agrandir le lecteur' : 'Réduire le lecteur'}>{tvReduite ? '+' : '−'}</button>
                </div>
              )}
              <div className={tvReduite ? 'hidden' : 'aspect-video w-full'}>
                  <iframe
                    id="mapendo-tv-live"
                    data-mapendo-youtube
                    className="h-full w-full"
                    src="https://www.youtube.com/embed/live_stream?channel=UCCCPCZNChQdGa9EkATeye4g&enablejsapi=1"
                    title="MAPENDO+ TV en direct"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
              </div>
              {!tvFlottante && (
                <div className="p-3">
                  <h3 className="font-bold">Regardez MAPENDO+ TV</h3>
                  <p className="mt-2 text-xs text-gray-400">Suivez nos programmes directement sur notre site.</p>
                </div>
              )}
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
                  <a href={`/actualites/${actualitePrincipale.slug}`} aria-label={`Lire ${actualitePrincipale.titre}`}>
                    <img
                      src={actualitePrincipale.image_url || imageParDefaut}
                      alt={actualitePrincipale.titre}
                      className="aspect-[4/3] w-full cursor-pointer object-cover object-center transition hover:opacity-90 sm:aspect-[16/9]"
                      loading="eager"
                      fetchPriority="high"
                      onError={(event) => { event.currentTarget.src = imageParDefaut }}
                    />
                  </a>
                  <span className="pointer-events-none absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black">
                    {actualitePrincipale.a_la_une ? 'À LA UNE' : 'ACTUALITÉ'}
                  </span>
                  {actualitesSlides.length > 1 && (
                    <>
                      <button type="button" aria-label="Actualité précédente" onClick={() => setIndexActualite((index) => (index - 1 + actualitesSlides.length) % actualitesSlides.length)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 px-4 py-2 text-2xl hover:bg-red-700">‹</button>
                      <button type="button" aria-label="Actualité suivante" onClick={() => setIndexActualite((index) => (index + 1) % actualitesSlides.length)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 px-4 py-2 text-2xl hover:bg-red-700">›</button>
                      <div className="absolute bottom-4 right-4 flex gap-2" aria-label="Choisir une actualité">
                        {actualitesSlides.map((slide, index) => (
                          <button key={slide.id} type="button" aria-label={`Afficher l’actualité ${index + 1}`} aria-current={index === indexActualite ? 'true' : undefined} onClick={() => setIndexActualite(index)} className={`h-2.5 w-2.5 rounded-full border border-white ${index === indexActualite ? 'bg-red-600' : 'bg-white/50'}`} />
                        ))}
                      </div>
                    </>
                  )}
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

                <a href={`/actualites/${article.slug}`} className="block overflow-hidden" aria-label={`Lire ${article.titre}`}>
                  <img
                    src={article.image_url || imageParDefaut}
                    alt={article.titre}
                    className="aspect-[16/10] w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(event) => { event.currentTarget.src = imageParDefaut }}
                  />
                </a>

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

            <LecteurPodcast
  src={podcast.media_url}
  titre={podcast.titre}
/>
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
                          id={`mapendo-emission-${emission.id}`}
                          data-mapendo-youtube
                          src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1`}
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
  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-2xl font-black">
        <span className="text-red-500">ÉVÉNEMENTS</span>
      </h2>

      <p className="mt-2 text-sm text-gray-400">
        Retrouvez les événements et les rendez-vous organisés ou couverts par MAPENDO+ TV.
      </p>
    </div>

    <span className="text-xs text-gray-400">
      ACTUALITÉS ET RENDEZ-VOUS
    </span>
  </div>

  {/* FILTRES */}
  <div className="mt-6 flex flex-col gap-4 sm:flex-row">
    <select
      value={categorieEvenement}
      onChange={(e) => setCategorieEvenement(e.target.value)}
      className="rounded-lg border border-white/10 bg-[#252525] px-4 py-3 text-white"
    >
      <option value="Toutes">Toutes les catégories</option>
      {categoriesEvenements.map((categorie) => (
        <option key={categorie} value={categorie}>
          {categorie}
        </option>
      ))}
    </select>

    <select
      value={periodeEvenement}
      onChange={(e) => setPeriodeEvenement(e.target.value)}
      className="rounded-lg border border-white/10 bg-[#252525] px-4 py-3 text-white"
    >
      <option value="Tous">Toutes les périodes</option>
      <option value="Avenir">Événements à venir</option>
      <option value="Passes">Événements passés</option>
    </select>
  </div>

  {chargementEvenements ? (
    <p className="mt-7 text-sm text-gray-400">
      Chargement des événements...
    </p>
  ) : evenementsFiltres.length === 0 ? (
    <div className="mt-7 bg-[#252525] p-8 text-center">
      <h3 className="font-bold">
        Aucun événement trouvé
      </h3>
      <p className="mt-2 text-sm text-gray-400">
        Aucun événement ne correspond aux filtres sélectionnés.
      </p>
    </div>
  ) : (
    <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
      {evenementsFiltres.map((evenement) => (
        <article
          key={evenement.id}
          className="overflow-hidden bg-[#252525]"
        >
          <a
            href={`/evenements/${evenement.slug}`}
            className="block transition hover:opacity-90"
            aria-label={`Voir l'événement ${evenement.titre}`}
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
          </a>

          <div className="p-5">
            <span className="text-xs font-bold uppercase text-red-500">
              {evenement.categorie || 'Autres'}
            </span>

            <h3 className="mt-3 text-lg font-bold">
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

            <a
              href={`/evenements/${evenement.slug}`}
              className="mt-5 inline-block text-sm font-bold text-red-500 hover:text-red-400"
            >
              Voir les détails →
            </a>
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