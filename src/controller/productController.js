const Product = require('../models/Product');
const { getCache, setCache, deleteCache } = require('../utils/cache');
const mongoose = require('mongoose');

// GET PRODUCT BY ID
exports.getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Product ID format' });
    }

    const cacheKey = `product:${id}`;

    // Check Redis
    const cachedProduct = await getCache(cacheKey);
    if (cachedProduct) {
      console.log('From Redis');
      return res.json(cachedProduct);
    }

    // Fetch from DB
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Save to Redis
    await setCache(cacheKey, product);

    console.log('From MongoDB');
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// CREATE PRODUCT
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Product ID format' });
    }

    const product = await Product.findByIdAndUpdate(id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Invalidate cache
    await deleteCache(`product:${id}`);

    res.json(product);
  } catch (error) {
    next(error);
  }
};
// GET ALL PRODUCTS
exports.getAllProducts = async (req, res, next) => {
  try {
    const cacheKey = 'products:all';

    // Check Redis
    const cachedProducts = await getCache(cacheKey);
    if (cachedProducts) {
      console.log('From Redis (All Products)');
      return res.json(cachedProducts);
    }

    // Fetch from DB
    const products = await Product.find();

    // Save to Redis
    await setCache(cacheKey, products);

    console.log('From MongoDB (All Products)');
    res.json(products);
  } catch (error) {
    next(error);
  }
};

//delete method
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      product
    });

  } catch (error) {
    next(error);
  }
};

