import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import { v4 as uuidv4 } from 'uuid'

let storage

try {
  if (process.env.CLOUDINARY_CLOUD_NAME) {
    storage = new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'demonz',
        public_id: () => uuidv4(),
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'ai', 'eps', 'pdf'],
      },
    })
  }
} catch {
  // fallback to disk
}

if (!storage) {
  storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'server/uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
  })
}

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
  if (allowed.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type. Only images allowed.'), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
})

export default upload
