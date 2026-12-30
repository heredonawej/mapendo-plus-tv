import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  obtenirActualiteParSlug,
  type Actualite,
} from '../services/actualitesService'

// Transformer les liens YouTube et Facebook en lecteurs intégrés
const obtenirUrlVideoIntegree = (url: string) => {
  try {
    const lien = new URL(url)
    const domaine = lien.hostname.replace(/^www\./, '')

    // YOUTUBE
    if (
      domaine === 'youtube.com' ||
      domaine === 'm.youtube.com' ||
      domaine === 'youtu.be'
    ) {
      let videoId = ''

      if (domaine === 'youtu.be') {
        videoId = lien.pathname.split('/')[1] || ''
      } else if (lien.pathname === '/watch') {
        videoId = lien.searchParams.get('v') || ''
      } else {
        const parties = lien.pathname.split('/')
        const index = parties.findIndex((partie) =>
          ['embed', 'shorts', 'live'].includes(partie)
        )

        if (index !== -1) {
          videoId = parties[index + 1] || ''
        }
      }

      return videoId
        ? `https://www.youtube.com/embed/${videoId}`
        : null
    }

    // FACEBOOK
    if (
      domaine === 'facebook.com' ||
      domaine === 'm.facebook.com' ||
      domaine === 'fb.watch'
    ) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`
    }

    return null
  } catch {
    return null
  }
}

function ActualiteDetail() {
  const { slug } = useParams<{ slug: string }>()

  const [actualite, setActualite] = useState<Actualite | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const chargerActualite = async () => {
      if (!slug) {
        setErreur('Actualité introuvable.')
        setChargement(false)
        return
      }

      try {
        const donnees = await obtenirActualiteParSlug(slug)
        setActualite(donnees)
      } catch (error) {
        console.error(error)
        setErreur('Impossible de récupérer cette actualité.')
      } finally {
        setChargement(false)
      }
    }

    chargerActualite()
  }, [slug])

  if (chargement) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171717] text-white">
        Chargement de l'actualité...
      </div>
    )
  }

  if (erreur || !actualite) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#171717] px-6 text-center text-white">
        <h1 className="text-3xl font-black text-red-500">
          Actualité introuvable
        </h1>

        <p className="mt-4 text-gray-400">
          {erreur || 'Cette actualité n’existe pas.'}
        </p>

        <a
          href="/"
          className="mt-6 bg-red-700 px-6 py-3 font-bold hover:bg-red-800"
        >
          Retour à l'accueil
        </a>
      </div>
    )
  }

  const videoIntegree = actualite.video_url
    ? obtenirUrlVideoIntegree(actualite.video_url)
    : null

  return (
    <div className="min-h-screen bg-[#171717] text-white">

      {/* EN-TÊTE */}
      <header className="border-b border-white/10 bg-black px-6 py-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <a href="/" className="text-2xl font-black">
            MAPENDO<span className="text-red-500">+</span> TV
          </a>

          <a
            href="/"
            className="text-sm font-bold text-gray-300 hover:text-red-500"
          >
            Retour à l'accueil
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12">

        {/* CATÉGORIE */}
        <span className="text-sm font-black uppercase tracking-widest text-red-500">
          {actualite.categorie}
        </span>

        {/* TITRE */}
        <h1 className="mt-4 text-3xl font-black leading-tight md:text-5xl">
          {actualite.titre}
        </h1>

        {/* DATE */}
        <p className="mt-5 text-sm text-gray-500">
          MAPENDO+ TV
          {actualite.date_publication && (
            <>
              {' · '}
              {new Date(actualite.date_publication).toLocaleDateString(
                'fr-FR',
                {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                }
              )}
            </>
          )}
        </p>

        {/* IMAGE DE COUVERTURE */}
        {actualite.image_url && (
          <img
            src={actualite.image_url}
            alt={actualite.titre}
            className="mt-8 max-h-[500px] w-full rounded-xl object-cover"
          />
        )}

        {/* VIDÉO YOUTUBE OU FACEBOOK */}
        {actualite.video_url && (
          <section className="mt-8">
            <h2 className="mb-4 text-xl font-bold">
              Vidéo de l'actualité
            </h2>

            {videoIntegree ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
                <iframe
                  src={videoIntegree}
                  title={`Vidéo : ${actualite.titre}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-gray-800 p-6 text-center">
                <p className="text-gray-400">
                  Le lien vidéo fourni n'est pas reconnu.
                </p>
              </div>
            )}
          </section>
        )}

        {/* RÉSUMÉ */}
        {actualite.resume && (
          <p className="mt-8 border-l-4 border-red-600 pl-5 text-lg font-semibold leading-8 text-gray-300">
            {actualite.resume}
          </p>
        )}

        {/* CONTENU */}
        <article className="mt-8 whitespace-pre-wrap text-base leading-8 text-gray-300">
          {actualite.contenu}
        </article>

        {/* RETOUR */}
        <div className="mt-12 border-t border-white/10 pt-6">
          <a
            href="/"
            className="inline-block bg-red-700 px-6 py-3 text-sm font-bold hover:bg-red-800"
          >
            ← Retour aux actualités
          </a>
        </div>

      </main>

      {/* PIED DE PAGE */}
      <footer className="border-t border-white/10 bg-black px-6 py-8 text-center text-xs text-gray-500">
        © 2026 MAPENDO+ TV — Tous droits réservés.
      </footer>

    </div>
  )
}

export default ActualiteDetail