const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../services/categoryService')

const { uploadImage } = require('../services/imageService')

const asyncHandler = require('../middlewares/asyncHandler')

const getCategories = asyncHandler(async (req, res) => {
  const categories = await getAllCategories()

  res.json(categories)
})

const addCategory = asyncHandler(async (req, res) => {
  const category = await createCategory(req.body)

  res.status(201).json(category)
})

const updateExistingCategory = asyncHandler(async (req, res) => {
  const { id } = req.params

  const updatedCategory = await updateCategory(id, req.body)

  res.json(updatedCategory)
})

const deleteExistingCategory = asyncHandler(async (req, res) => {
  const { id } = req.params

  const deletedCategory = await deleteCategory(id)

  res.json(deletedCategory)
})

const uploadCategoryImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please select an image' })
  }

  const result = await uploadImage(req.file.buffer, 'ecommerce-categories')

  res.json({
    imageUrl: result.secure_url,
  })
})

module.exports = {
  getCategories,
  addCategory,
  updateExistingCategory,
  deleteExistingCategory,
  uploadCategoryImage,
}
