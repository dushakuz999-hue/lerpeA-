const productService = require('../services/productService');
const { NotFoundError } = require('../utils/errors');

async function getProducts(req, res) {
  const {
    search,
    categoryId,
    brandId,
    sizeId,
    minPrice,
    maxPrice,
    sortBy,
    sortOrder,
    page,
    limit
  } = req.query;

  const includeInactive = req.user ? true : false;

  const filters = {
    search,
    categoryId,
    brandId,
    sizeId,
    minPrice,
    maxPrice,
    sortBy,
    sortOrder,
    page,
    limit,
    includeInactive
  };

  const result = await productService.findProducts(filters);

  res.json(result);
}

async function getProductById(req, res) {
  const { id } = req.params;

  const product = await productService.findProductById(id);

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  res.json(product);
}

async function createProduct(req, res) {
  const productData = req.body;
  
  if (req.files && req.files.length > 0) {
    const fileService = require('../services/fileService');
    
    const mainImageIndex = parseInt(req.body.mainImageIndex) || 0;
    
    const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
    
    productData.mainImage = imageUrls[mainImageIndex] || imageUrls[0];
    
    productData.images = imageUrls.map((url, index) => ({
      imageUrl: url,
      sortOrder: index
    }));
  }

  const product = await productService.createProduct(productData);

  res.status(201).json(product);
}

async function updateProduct(req, res) {
  const { id } = req.params;
  const productData = req.body;

  const existingProduct = await productService.findProductById(id);
  if (!existingProduct) {
    throw new NotFoundError('Product not found');
  }

  if (req.files && req.files.length > 0) {
    const fileService = require('../services/fileService');
    
    const newImageUrls = req.files.map(file => `/uploads/${file.filename}`);
    
    let existingImages = [];
    if (productData.existingImages) {
      existingImages = Array.isArray(productData.existingImages) 
        ? productData.existingImages 
        : [];
    }
    
    const allImages = [...existingImages, ...newImageUrls.map((url, index) => ({
      imageUrl: url,
      sortOrder: existingImages.length + index
    }))];
    
    productData.images = allImages;
    
    if (productData.mainImageIndex !== undefined) {
      const mainImageIndex = parseInt(productData.mainImageIndex);
      const mainImageUrl = newImageUrls[mainImageIndex - existingImages.length];
      if (mainImageUrl) {
        productData.mainImage = mainImageUrl;
      }
    } else if (!productData.mainImage && allImages.length > 0) {
      productData.mainImage = allImages[0].imageUrl;
    }
  }
  const product = await productService.updateProduct(id, productData);

  res.json(product);
}

async function deleteProduct(req, res) {
  const { id } = req.params;

  const existingProduct = await productService.findProductById(id);
  if (!existingProduct) {
    throw new NotFoundError('Product not found');
  }

  await productService.deleteProduct(id);

  res.status(204).send();
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
