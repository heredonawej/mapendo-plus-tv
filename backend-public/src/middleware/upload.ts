import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../cloudinary.js'

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'mapendo-tv/actualites',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
  } as any,
})

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith('image/')) {
      callback(null, true)
    } else {
      callback(new Error('Seules les images sont autorisées.'))
    }
  },
})

export default upload