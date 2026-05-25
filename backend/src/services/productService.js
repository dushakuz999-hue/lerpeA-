const prisma = require('../config/database');

async function findProducts(filters = {}) {
  const {
    search,
    categoryId,
    brandId,
    sizeId,
    minPrice,
    maxPrice,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 20,
    includeInactive = false
  } = filters;

  const where = {};

  if (!includeInactive) {
    where.isActive = true;
  }

  if (search) {
    where.name = {
      contains: search
    };
  }

  if (categoryId) {
    where.categoryId = parseInt(categoryId);
  }

  if (brandId) {
    where.brandId = parseInt(brandId);
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) {
      where.price.gte = parseFloat(minPrice);
    }
    if (maxPrice !== undefined) {
      where.price.lte = parseFloat(maxPrice);
    }
  }

  if (sizeId) {
    where.variants = {
      some: {
        sizeId: parseInt(sizeId)
      }
    };
  }

  const orderBy = {};
  if (sortBy === 'price') {
    orderBy.price = sortOrder;
  } else if (sortBy === 'name') {
    orderBy.name = sortOrder;
  } else {
    orderBy.createdAt = sortOrder;
  }

  const skip = (page - 1) * limit;
  const take = parseInt(limit);

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        brand: true,
        category: true,
        variants: {
          include: {
            size: true
          }
        }
      },
      orderBy,
      skip,
      take
    }),
    prisma.product.count({ where })
  ]);

  return {
    products,
    pagination: {
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      limit: parseInt(limit)
    }
  };
}

async function findProductById(id) {
  const product = await prisma.product.findUnique({
    where: {
      id: parseInt(id)
    },
    include: {
      brand: true,
      category: true,
      variants: {
        include: {
          size: true
        },
        orderBy: {
          size: {
            value: 'asc'
          }
        }
      },
      images: {
        orderBy: {
          sortOrder: 'asc'
        }
      }
    }
  });

  return product;
}

async function createProduct(data) {
  const {
    name,
    slug,
    brandId,
    categoryId,
    description,
    price,
    mainImage,
    isActive = true,
    variants = [],
    images = []
  } = data;

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      brandId: parseInt(brandId),
      categoryId: parseInt(categoryId),
      description,
      price: parseFloat(price),
      mainImage,
      isActive,
      variants: {
        create: variants.map(v => ({
          sizeId: parseInt(v.sizeId),
          stock: parseInt(v.stock)
        }))
      },
      images: {
        create: images.map((img, index) => ({
          imageUrl: img.imageUrl,
          sortOrder: img.sortOrder !== undefined ? parseInt(img.sortOrder) : index
        }))
      }
    },
    include: {
      brand: true,
      category: true,
      variants: {
        include: {
          size: true
        }
      },
      images: true
    }
  });

  return product;
}

async function updateProduct(id, data) {
  const {
    name,
    slug,
    brandId,
    categoryId,
    description,
    price,
    mainImage,
    isActive,
    variants,
    images
  } = data;

  const updateData = {};
  
  if (name !== undefined) updateData.name = name;
  if (slug !== undefined) updateData.slug = slug;
  if (brandId !== undefined) updateData.brandId = parseInt(brandId);
  if (categoryId !== undefined) updateData.categoryId = parseInt(categoryId);
  if (description !== undefined) updateData.description = description;
  if (price !== undefined) updateData.price = parseFloat(price);
  if (mainImage !== undefined) updateData.mainImage = mainImage;
  if (isActive !== undefined) updateData.isActive = isActive;

  const product = await prisma.$transaction(async (tx) => {
    const updatedProduct = await tx.product.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    if (variants && Array.isArray(variants)) {
      await tx.productVariant.deleteMany({
        where: { productId: parseInt(id) }
      });

      if (variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map(v => ({
            productId: parseInt(id),
            sizeId: parseInt(v.sizeId),
            stock: parseInt(v.stock)
          }))
        });
      }
    }

    if (images && Array.isArray(images)) {
      await tx.productImage.deleteMany({
        where: { productId: parseInt(id) }
      });

      if (images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((img, index) => ({
            productId: parseInt(id),
            imageUrl: img.imageUrl,
            sortOrder: img.sortOrder !== undefined ? parseInt(img.sortOrder) : index
          }))
        });
      }
    }

    return await tx.product.findUnique({
      where: { id: parseInt(id) },
      include: {
        brand: true,
        category: true,
        variants: {
          include: {
            size: true
          }
        },
        images: {
          orderBy: {
            sortOrder: 'asc'
          }
        }
      }
    });
  });

  return product;
}

async function deleteProduct(id) {
  const product = await prisma.product.delete({
    where: {
      id: parseInt(id)
    }
  });

  return product;
}

module.exports = {
  findProducts,
  findProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
