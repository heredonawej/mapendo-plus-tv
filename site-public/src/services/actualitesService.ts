import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

export interface Actualite {
  id: number
  titre: string
  slug: string
  resume: string
  contenu: string
  image_url: string | null
  video_url: string | null
  categorie: string
  a_la_une: boolean
  date_publication: string | null
}

export async function obtenirActualites(): Promise<Actualite[]> {
  const response = await axios.get(`${API_URL}/actualites`)
  return response.data.actualites
}

export async function obtenirActualiteParSlug(
  slug: string
): Promise<Actualite> {
  const response = await axios.get(
    `${API_URL}/actualites/${slug}`
  )

  return response.data.actualite
}