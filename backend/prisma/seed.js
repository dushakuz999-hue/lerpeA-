require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const bcrypt = require('bcrypt');

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'perseus_db',
  connectionLimit: 5,
});

const prisma = new PrismaClient({
  adapter,
  log: ['error', 'warn'],
});

const dataPath = path.join(__dirname, '..', 'mock', 'mock-data.ru.json');
const mockData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

async function upsertReferenceData() {
  console.log('→ Создание администратора, категорий, брендов и размеров...');
  const adminPasswordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'admin123', 10);

  await prisma.admin.upsert({
    where: { login: 'admin' },
    update: { passwordHash: adminPasswordHash },
    create: {
      login: 'admin',
      passwordHash: adminPasswordHash,
    },
  });

  for (const category of mockData.categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: {
        name: category.name,
        slug: category.slug,
      },
    });
  }

  for (const brand of mockData.brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name },
      create: {
        name: brand.name,
        slug: brand.slug,
      },
    });
  }

  for (const sizeValue of mockData.sizes) {
    await prisma.size.upsert({
      where: { value: sizeValue },
      update: {},
      create: { value: sizeValue },
    });
  }
}

async function seedProducts() {
  console.log('→ Создание 50 товаров, изображений и остатков...');
  const categories = await prisma.category.findMany();
  const brands = await prisma.brand.findMany();
  const sizes = await prisma.size.findMany();

  const categoryMap = new Map(categories.map((item) => [item.slug, item.id]));
  const brandMap = new Map(brands.map((item) => [item.slug, item.id]));
  const sizeMap = new Map(sizes.map((item) => [item.value, item.id]));

  for (const product of mockData.products) {
    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        price: product.price,
        mainImage: product.main_image,
        isActive: product.is_active,
        brandId: brandMap.get(product.brand_slug),
        categoryId: categoryMap.get(product.category_slug),
        updatedAt: new Date(),
      },
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        mainImage: product.main_image,
        isActive: product.is_active,
        brandId: brandMap.get(product.brand_slug),
        categoryId: categoryMap.get(product.category_slug),
        updatedAt: new Date(),
      },
    });

    await prisma.productImage.deleteMany({
      where: { productId: saved.id },
    });

    await prisma.productVariant.deleteMany({
      where: { productId: saved.id },
    });

    await prisma.productImage.createMany({
      data: product.images.map((imageUrl, index) => ({
        productId: saved.id,
        imageUrl,
        sortOrder: index,
      })),
    });

    await prisma.productVariant.createMany({
      data: product.sizes.map((sizeValue) => ({
        productId: saved.id,
        sizeId: sizeMap.get(sizeValue),
        stock: product.stock_by_size[sizeValue] ?? 0,
      })),
    });
  }
}

async function seedClientsAndOrders() {
  console.log('→ Создание клиентов, логов профиля и заказов...');
  const clientPasswordHash = await bcrypt.hash(process.env.SEED_CLIENT_PASSWORD || 'client123', 10);

  const demoEmails = mockData.clients.map((client) => client.email);
  const existingClients = await prisma.client.findMany({
    where: { email: { in: demoEmails } },
    select: { id: true, email: true },
  });

  if (existingClients.length) {
    const existingIds = existingClients.map((item) => item.id);

    await prisma.order.deleteMany({
      where: {
        OR: [
          { email: { in: demoEmails } },
          { clientId: { in: existingIds } },
        ],
      },
    });

    await prisma.profileLog.deleteMany({
      where: { clientId: { in: existingIds } },
    });
  }

  const clients = [];
  for (const client of mockData.clients) {
    const saved = await prisma.client.upsert({
      where: { email: client.email },
      update: {
        passwordHash: clientPasswordHash,
        firstName: client.first_name,
        lastName: client.last_name,
        phone: client.phone,
        address: client.address,
        avatarUrl: client.avatar_url || null,
        isActive: client.is_active,
        failedLoginAttempts: 0,
        lastFailedLogin: null,
        updatedAt: new Date(),
      },
      create: {
        email: client.email,
        passwordHash: clientPasswordHash,
        firstName: client.first_name,
        lastName: client.last_name,
        phone: client.phone,
        address: client.address,
        avatarUrl: client.avatar_url || null,
        isActive: client.is_active,
        failedLoginAttempts: 0,
        lastFailedLogin: null,
        updatedAt: new Date(),
      },
    });
    clients.push(saved);
  }

  const clientMap = new Map(clients.map((client) => [client.email, client]));
  const products = await prisma.product.findMany({
    select: { id: true, slug: true, name: true, price: true },
  });
  const productMap = new Map(products.map((item) => [item.slug, item]));

  for (const log of mockData.profileLogs) {
    const client = clientMap.get(log.client_email);
    if (!client) continue;

    await prisma.profileLog.create({
      data: {
        clientId: client.id,
        action: log.action,
        changes: log.changes,
        createdAt: new Date(log.created_at),
      },
    });
  }

  for (const order of mockData.orders) {
    const client = clientMap.get(order.client_email) || null;
    const created = await prisma.order.create({
      data: {
        clientId: client?.id || null,
        customerName: order.customer_name,
        phone: order.phone,
        email: order.email,
        address: order.address,
        comment: order.comment ? `${order.comment} [${order.marker}]` : `[${order.marker}]`,
        totalAmount: order.total_amount,
        status: order.status,
        createdAt: new Date(order.created_at),
      },
    });

    for (const item of order.items) {
      const product = productMap.get(item.product_slug);
      if (!product) continue;

      await prisma.orderItem.create({
        data: {
          orderId: created.id,
          productId: product.id,
          productName: item.product_name,
          sizeValue: item.size_value,
          price: item.price,
          quantity: item.quantity,
          subtotal: item.subtotal,
        },
      });
    }
  }
}

async function main() {
  console.log('Запуск расширенного русского сида Perseus...');
  await upsertReferenceData();
  await seedProducts();
  await seedClientsAndOrders();
  console.log('✓ Сидирование завершено успешно.');
  console.log('Логин администратора: admin / пароль по умолчанию: admin123');
  console.log('Логин клиентов: любой email из mock-data.ru.json / пароль по умолчанию: client123');
}

main()
  .catch((error) => {
    console.error('Ошибка при сидировании:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
