const prisma = require('../config/database');
const { NotFoundError } = require('../utils/errors');

async function getBrands(req, res) {
  const brands = await prisma.brand.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  res.json(brands);
}

async function createBrand(req, res) {
  const { name, slug } = req.body;

  const brand = await prisma.brand.create({
    data: {
      name,
      slug
    }
  });

  res.status(201).json(brand);
}

async function updateBrand(req, res) {
  const { id } = req.params;
  const { name, slug } = req.body;

  const existingBrand = await prisma.brand.findUnique({
    where: { id: parseInt(id) }
  });

  if (!existingBrand) {
    throw new NotFoundError('Brand not found');
  }

  const brand = await prisma.brand.update({
    where: { id: parseInt(id) },
    data: {
      name,
      slug
    }
  });

  res.json(brand);
}

async function deleteBrand(req, res) {
  const { id } = req.params;

  const existingBrand = await prisma.brand.findUnique({
    where: { id: parseInt(id) }
  });

  if (!existingBrand) {
    throw new NotFoundError('Brand not found');
  }

  await prisma.brand.delete({
    where: { id: parseInt(id) }
  });

  res.status(204).send();
}

module.exports = {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand
};
