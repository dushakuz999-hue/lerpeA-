const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Perseus Online Store API',
      version: '1.0.0',
      description: 'REST API для интернет-магазина спортивной обуви Perseus',
      contact: {
        name: 'Perseus Team',
      },
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT токен для аутентификации администратора',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Nike Air Max 270' },
            slug: { type: 'string', example: 'nike-air-max-270' },
            brandId: { type: 'integer', example: 1 },
            categoryId: { type: 'integer', example: 1 },
            description: { type: 'string', example: 'Удобные кроссовки для бега' },
            price: { type: 'number', format: 'decimal', example: 12999.99 },
            mainImage: { type: 'string', nullable: true, example: '/uploads/product1.jpg' },
            isActive: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            brand: { $ref: '#/components/schemas/Brand' },
            category: { $ref: '#/components/schemas/Category' },
            variants: {
              type: 'array',
              items: { $ref: '#/components/schemas/ProductVariant' },
            },
            images: {
              type: 'array',
              items: { $ref: '#/components/schemas/ProductImage' },
            },
          },
        },
        ProductVariant: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            productId: { type: 'integer', example: 1 },
            sizeId: { type: 'integer', example: 1 },
            stock: { type: 'integer', example: 10 },
            size: { $ref: '#/components/schemas/Size' },
          },
        },
        Size: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            value: { type: 'string', example: '42' },
          },
        },
        ProductImage: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            productId: { type: 'integer', example: 1 },
            imageUrl: { type: 'string', example: '/uploads/product1-1.jpg' },
            sortOrder: { type: 'integer', example: 0 },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Кроссовки' },
            slug: { type: 'string', example: 'krossovki' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Brand: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Nike' },
            slug: { type: 'string', example: 'nike' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            customerName: { type: 'string', example: 'Иван Иванов' },
            phone: { type: 'string', example: '+79991234567' },
            email: { type: 'string', example: 'ivan@example.com' },
            address: { type: 'string', example: 'г. Москва, ул. Ленина, д. 1' },
            comment: { type: 'string', nullable: true, example: 'Позвонить за час' },
            totalAmount: { type: 'number', format: 'decimal', example: 25999.98 },
            status: { type: 'string', example: 'New' },
            createdAt: { type: 'string', format: 'date-time' },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
            },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            orderId: { type: 'integer', example: 1 },
            productId: { type: 'integer', example: 1 },
            productName: { type: 'string', example: 'Nike Air Max 270' },
            sizeValue: { type: 'string', example: '42' },
            price: { type: 'number', format: 'decimal', example: 12999.99 },
            quantity: { type: 'integer', example: 2 },
            subtotal: { type: 'number', format: 'decimal', example: 25999.98 },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Validation error' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Invalid email format' },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/**/*.js'], // Path to the API routes
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
