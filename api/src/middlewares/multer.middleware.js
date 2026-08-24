import multer, { MulterError } from "multer"
import fs from "fs"
import { resolve } from "path"
import { randomFillSync } from "crypto"
import { ApiError } from "../utils/ApiError.js"
import { Event } from "../models/event.model.js"

const uploadDir = resolve('./public/temp')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir)

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, `${randomFillSync(Buffer.alloc(15)).toString('hex')}.${file.mimetype.split('/')[1]}`)
  }
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true)
  } else {
    cb(new ApiError(400, "Only image files are allowed!"), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB limit
  }
})

const uploadCustomFormFields = async (req, res, next) => {

  const { eventId } = req.params

  const event = await Event.findById(eventId)

  if (!event) {
    throw new ApiError(400, "Something went wrong, please retry")
  }

  const fileFields = event.registrationform.filter(field => field.datatype === "File")

  if (fileFields.length === 0) {
    upload.none()(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          next(new ApiError(400, `Unexpected file named ${err.field}`))
        } else {
          next(new ApiError(500, `Failed to upload ${err.field}, please retry`))
        }
      } else {
        next()
      }
    })
  } else {
    const arr = []
    fileFields.forEach(field => {
      arr.push({ name: field.name, maxCount: 1 })
    })

    upload.fields(arr)(req, res, (err) => {
      if (err) {
        if (err instanceof MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            next(new ApiError(400, `${err.field} file is too large, maximum 5MB is allowed`))
          } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
            next(new ApiError(400, `Unexpected file named ${err.field}`))
          } else {
            next(new ApiError(500, `Failed to upload ${err.field}, please retry`))
          }
        } else {
          next(new ApiError(500, `Failed to upload a file, please retry`))
        }
      } else {
        next()
      }
    })
  }
}

export {
  upload,
  uploadCustomFormFields
}