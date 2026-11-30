import { Request, Response, NextFunction } from 'express'
import { timingSafeEqual } from 'crypto'

export function authentifierDepartement(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const cleRecue = req.headers['x-api-key']
  const cleSecrete = process.env.DEPARTEMENTS_API_KEY

  if (!cleSecrete) {
    console.error('DEPARTEMENTS_API_KEY est absent du fichier .env')

    return res.status(500).json({
      success: false,
      message: 'Configuration de communication incorrecte.',
    })
  }

  if (typeof cleRecue !== 'string') {
    return res.status(401).json({
      success: false,
      message: 'Authentification du département requise.',
    })
  }

  const bufferRecu = Buffer.from(cleRecue)
  const bufferSecret = Buffer.from(cleSecrete)

  if (
    bufferRecu.length !== bufferSecret.length ||
    !timingSafeEqual(bufferRecu, bufferSecret)
  ) {
    return res.status(403).json({
      success: false,
      message: 'Clé de communication invalide.',
    })
  }

  next()
}