const prisma = require('../config/database');

async function checkStockAvailability(items) {
  const unavailableItems = [];

  for (const item of items) {
    const { productId, sizeId, quantity } = item;

    const variant = await prisma.productVariant.findFirst({
      where: {
        productId: parseInt(productId),
        sizeId: parseInt(sizeId)
      },
      include: {
        product: {
          select: {
            name: true
          }
        },
        size: {
          select: {
            value: true
          }
        }
      }
    });

    if (!variant) {
      unavailableItems.push({
        productId,
        sizeId,
        reason: 'Product variant not found'
      });
    } else if (variant.stock < parseInt(quantity)) {
      unavailableItems.push({
        productId,
        sizeId,
        productName: variant.product.name,
        sizeValue: variant.size.value,
        requestedQuantity: parseInt(quantity),
        availableStock: variant.stock,
        reason: 'Insufficient stock'
      });
    }
  }

  return {
    available: unavailableItems.length === 0,
    unavailableItems
  };
}

async function createOrder(orderData, items) {
  const { clientId, customerName, phone, email, address, comment } = orderData;

  const stockCheck = await checkStockAvailability(items);
  if (!stockCheck.available) {
    throw new Error(`Insufficient stock: ${JSON.stringify(stockCheck.unavailableItems)}`);
  }

  const order = await prisma.$transaction(async (tx) => {
    const orderItemsData = [];
    let totalAmount = 0;

    for (const item of items) {
      const { productId, sizeId, quantity } = item;

      const product = await tx.product.findUnique({
        where: { id: parseInt(productId) },
        select: {
          id: true,
          name: true,
          price: true
        }
      });

      const size = await tx.size.findUnique({
        where: { id: parseInt(sizeId) },
        select: {
          value: true
        }
      });

      if (!product || !size) {
        throw new Error(`Product or size not found for item: productId=${productId}, sizeId=${sizeId}`);
      }

      const itemQuantity = parseInt(quantity);
      const itemPrice = parseFloat(product.price);
      const subtotal = itemPrice * itemQuantity;
      totalAmount += subtotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        sizeValue: size.value,
        price: itemPrice,
        quantity: itemQuantity,
        subtotal
      });

      await tx.productVariant.updateMany({
        where: {
          productId: parseInt(productId),
          sizeId: parseInt(sizeId)
        },
        data: {
          stock: {
            decrement: itemQuantity
          }
        }
      });
    }

    const createdOrder = await tx.order.create({
      data: {
        clientId,
        customerName,
        phone,
        email,
        address,
        comment: comment || null,
        totalAmount,
        status: 'New',
        items: {
          create: orderItemsData
        }
      },
      include: {
        items: true
      }
    });

    return createdOrder;
  });

  return order;
}

async function findOrders(filters = {}) {
  const {
    status,
    page = 1,
    limit = 20,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = filters;

  const where = {};

  if (status) {
    where.status = status;
  }

  const orderBy = {};
  if (sortBy === 'totalAmount') {
    orderBy.totalAmount = sortOrder;
  } else {
    orderBy.createdAt = sortOrder;
  }

  const skip = (page - 1) * limit;
  const take = parseInt(limit);

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: true
      },
      orderBy,
      skip,
      take
    }),
    prisma.order.count({ where })
  ]);

  return {
    orders,
    pagination: {
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      limit: parseInt(limit)
    }
  };
}

async function findOrderById(id) {
  const order = await prisma.order.findUnique({
    where: {
      id: parseInt(id)
    },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              mainImage: true
            }
          }
        }
      }
    }
  });

  return order;
}

async function updateOrderStatus(id, status) {
  const validStatuses = ['New', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Invalid status: ${status}. Must be one of: ${validStatuses.join(', ')}`);
  }

  const order = await prisma.order.update({
    where: {
      id: parseInt(id)
    },
    data: {
      status
    },
    include: {
      items: true
    }
  });

  return order;
}

module.exports = {
  checkStockAvailability,
  createOrder,
  findOrders,
  findOrderById,
  updateOrderStatus
};
