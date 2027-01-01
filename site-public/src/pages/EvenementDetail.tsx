import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarDays, MapPin, ArrowLeft } from 'lucide-react'
import { obtenirEvenementParSlug, type Evenement } from '../services/evenementsService'

export default function EvenementDetail() {
  const { slug } = useParams<{ slug: string }>()
  const [evenement, setEvenement] = useState<Evenement | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    if (!slug) return
    obtenirEvenementParSlug(slug)
      .then(setEvenement)
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : 'Événement introuvable.'))
      .finally(() => setChargement(false))
  }, [slug])

  const date = evenement ? new Date(evenement.date_evenement) : null
  const periode = date
    ? (date.getTime() < Date.now() ? 'Événement passé' : 'Événement à venir')
    : ''

  return (
    <main className="min-h-screen bg-[#171717] px-5 py-10 text-white">
      <article className="mx-auto max-w-4xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-red-400">
          <ArrowLeft size={17} /> Retour au site
        </Link>
        {chargement ? <p className="py-20 text-center text-gray-400">Chargement de l'événement...</p>
          : erreur || !evenement ? <div className="py-20 text-center text-red-400">{erreur || 'Événement introuvable.'}</div>
          : <>
              {evenement.image_url && <img src={evenement.image_url} alt={evenement.titre} className="mb-8 max-h-[480px] w-full rounded-xl object-cover" />}
              <span className="inline-flex rounded-full bg-red-700 px-3 py-1 text-xs font-bold">{evenement.categorie || 'Autres'}</span>
              <h1 className="mt-4 text-3xl font-black md:text-5xl">{evenement.titre}</h1>
              <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-400">
                <span className="inline-flex items-center gap-2"><CalendarDays size={16} />{date?.toLocaleString('fr-FR')}</span>
                {evenement.lieu && <span className="inline-flex items-center gap-2"><MapPin size={16} />{evenement.lieu}</span>}
                <span>{periode}</span>
              </div>
              <p className="mt-8 whitespace-pre-line text-base leading-8 text-gray-300">{evenement.description}</p>
            </>}
      </article>
    </main>
  )
}