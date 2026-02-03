const express = require('express');
const router = express.Router();
const {
  getProduct,
  getAllProducts,
  createProduct,
  updateProduct
} = require('../controller/productController');

router.get('/', getAllProducts);
router.post('/', createProduct);
router.get('/:id', getProduct);
router.put('/:id', updateProduct);

module.exports = router;
