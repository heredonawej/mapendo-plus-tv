import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../cloudinary.js'

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'mapendo-tv/podcasts-audio',
    resource_type: 'video',
    allowed_formats: ['mp3'],
  } as any,
})

const uploadAudio = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 Mo maximum
  },
  fileFilter: (_req, file, callback) => {
    const extension = file.originalname.toLowerCase().endsWith('.mp3')

    if (file.mimetype === 'audio/mpeg' && extension) {
      callback(null, true)
    } else {
      callback(new Error('Seuls les fichiers MP3 sont autorisés.'))
    }
  },
})

export default uploadAudio