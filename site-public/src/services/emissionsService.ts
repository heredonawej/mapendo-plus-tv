import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

export interface Emission {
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

export async function obtenirEmissions(): Promise<Emission[]> {
  const response = await axios.get(`${API_URL}/emissions`)
  return response.data.emissions
}

export async function obtenirEmissionParSlug(
  slug: string
): Promise<Emission> {
  const response = await axios.get(`${API_URL}/emissions/${slug}`)
  return response.data.emission
}