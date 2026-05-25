const prisma = require('../config/database');
const { NotFoundError, ValidationError } = require('../utils/errors');

async function getProductVariants(req, res) {
  const { productId } = req.params;

  const product = await prisma.product.findUnique({
    where: { id: parseInt(productId) }
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  const variants = await prisma.productVariant.findMany({
    where: { productId: parseInt(productId) },
    include: {
      size: true
    },
    orderBy: {
      size: {
        value: 'asc'
      }
    }
  });

  res.json(variants);
}

async function upsertVariant(req, res) {
  const { productId } = req.params;
  const { sizeId, stock } = req.body;

  const product = await prisma.product.findUnique({
    where: { id: parseInt(productId) }
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  const size = await prisma.size.findUnique({
    where: { id: parseInt(sizeId) }
  });

  if (!size) {
    throw new NotFoundError('Size not found');
  }

  const existingVariant = await prisma.productVariant.findUnique({
    where: {
      productId_sizeId: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      }
    }
  });

  let variant;
  if (existingVariant) {
    variant = await prisma.productVariant.update({
      where: {
        productId_sizeId: {
          productId: parseInt(productId),
          sizeId: parseInt(sizeId)
        }
      },
      data: {
        stock: parseInt(stock)
      },
      include: {
        size: true
      }
    });
  } else {
    variant = await prisma.productVariant.create({
      data: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId),
        stock: parseInt(stock)
      },
      include: {
        size: true
      }
    });
  }

  res.json(variant);
}

async function updateVariantStock(req, res) {
  const { productId, sizeId } = req.params;
  const { stock } = req.body;

  if (stock === undefined || stock < 0) {
    throw new ValidationError('Stock must be a non-negative number');
  }

  const variant = await prisma.productVariant.findUnique({
    where: {
      productId_sizeId: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      }
    }
  });

  if (!variant) {
    throw new NotFoundError('Variant not found');
  }

  const updatedVariant = await prisma.productVariant.update({
    where: {
      productId_sizeId: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      }
    },
    data: {
      stock: parseInt(stock)
    },
    include: {
      size: true,
      product: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });

  res.json(updatedVariant);
}

async function deleteVariant(req, res) {
  const { productId, sizeId } = req.params;

  const variant = await prisma.productVariant.findUnique({
    where: {
      productId_sizeId: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      }
    }
  });

  if (!variant) {
    throw new NotFoundError('Variant not found');
  }

  await prisma.productVariant.delete({
    where: {
      productId_sizeId: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      }
    }
  });

  res.status(204).send();
}

async function bulkUpdateVariants(req, res) {
  const { productId } = req.params;
  const { variants } = req.body;

  if (!Array.isArray(variants)) {
    throw new ValidationError('Variants must be an array');
  }

  const product = await prisma.product.findUnique({
    where: { id: parseInt(productId) }
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.productVariant.deleteMany({
      where: { productId: parseInt(productId) }
    });

    if (variants.length > 0) {
      await tx.productVariant.createMany({
        data: variants.map(v => ({
          productId: parseInt(productId),
          sizeId: parseInt(v.sizeId),
          stock: parseInt(v.stock)
        }))
      });
    }

    return await tx.productVariant.findMany({
      where: { productId: parseInt(productId) },
      include: {
        size: true
      },
      orderBy: {
        size: {
          value: 'asc'
        }
      }
    });
  });

  res.json(result);
}

async function getAllSizes(req, res) {
  const sizes = await prisma.size.findMany({
    orderBy: {
      value: 'asc'
    }
  });

  res.json(sizes);
}

module.exports = {
  getProductVariants,
  upsertVariant,
  updateVariantStock,
  deleteVariant,
  bulkUpdateVariants,
  getAllSizes
};
