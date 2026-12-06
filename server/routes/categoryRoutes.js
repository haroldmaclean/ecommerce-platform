const express = require('express')

const router = express.Router()

const {
  getCategories,
  addCategory,
  updateExistingCategory,
  deleteExistingCategory,
  uploadCategoryImage,
} = require('../controllers/categoryController')

const authenticate = require('../middlewares/authMiddleware')
const authorize = require('../middlewares/authorizationMiddleware')

const validate = require('../middlewares/validationMiddleware')

const upload = require('../middlewares/uploadMiddleware')

const categorySchema = require('../validators/categoryValidator')

router.get('/', getCategories)

router.post(
  '/upload-image',
  authenticate,
  authorize('admin'),
  upload.single('image'),
  uploadCategoryImage,
)

router.post(
  '/',
  authenticate,
  authorize('admin'),
  validate(categorySchema),
  addCategory,
)

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validate(categorySchema),
  updateExistingCategory,
)

router.delete('/:id', authenticate, authorize('admin'), deleteExistingCategory)

module.exports = router
