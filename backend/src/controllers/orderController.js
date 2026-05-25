const orderService = require('../services/orderService');
const { NotFoundError, ValidationError } = require('../utils/errors');

async function createOrder(req, res) {
  const { customerName, phone, email, address, comment, items } = req.body;

  const orderData = {
    clientId: req.user?.id || null,
    customerName,
    phone,
    email,
    address,
    comment
  };

  const order = await orderService.createOrder(orderData, items);

  res.status(201).json(order);
}

async function getOrders(req, res) {
  const {
    status,
    page,
    limit,
    sortBy,
    sortOrder
  } = req.query;

  const filters = {
    status,
    page,
    limit,
    sortBy,
    sortOrder
  };

  const result = await orderService.findOrders(filters);

  res.json(result);
}

async function getOrderById(req, res) {
  const { id } = req.params;

  const order = await orderService.findOrderById(id);

  if (!order) {
    throw new NotFoundError('Order not found');
  }

  res.json(order);
}

async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    throw new ValidationError('Status is required');
  }

  const existingOrder = await orderService.findOrderById(id);
  if (!existingOrder) {
    throw new NotFoundError('Order not found');
  }

  const order = await orderService.updateOrderStatus(id, status);

  res.json(order);
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};
