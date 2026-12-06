const cloudinary = require('../config/cloudinary')

const uploadImage = (fileBuffer, folder = 'ecommerce-products') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        resolve(result)
      },
    )

    uploadStream.end(fileBuffer)
  })
}

module.exports = {
  uploadImage,
}
