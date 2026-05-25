const prisma = require('../config/database');
const { NotFoundError } = require('../utils/errors');

async function getCategories(req, res) {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  res.json(categories);
}

async function createCategory(req, res) {
  const { name, slug } = req.body;

  const category = await prisma.category.create({
    data: {
      name,
      slug
    }
  });

  res.status(201).json(category);
}

async function updateCategory(req, res) {
  const { id } = req.params;
  const { name, slug } = req.body;

  const existingCategory = await prisma.category.findUnique({
    where: { id: parseInt(id) }
  });

  if (!existingCategory) {
    throw new NotFoundError('Category not found');
  }

  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: {
      name,
      slug
    }
  });

  res.json(category);
}

async function deleteCategory(req, res) {
  const { id } = req.params;

  const existingCategory = await prisma.category.findUnique({
    where: { id: parseInt(id) }
  });

  if (!existingCategory) {
    throw new NotFoundError('Category not found');
  }

  await prisma.category.delete({
    where: { id: parseInt(id) }
  });

  res.status(204).send();
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
