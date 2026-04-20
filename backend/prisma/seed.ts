import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Admin user ────────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@marketline.com' },
    update: {},
    create: {
      email: 'admin@marketline.com',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
      isActive: true,
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'Market Line',
          phone: '+54 11 1234-5678',
        },
      },
    },
  });
  console.log(`✅ Admin: ${admin.email}`);

  // ─── Customer user ────────────────────────────────────────────────────────
  const customerPwd = await bcrypt.hash('User1234!', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'cliente@ejemplo.com' },
    update: {},
    create: {
      email: 'cliente@ejemplo.com',
      passwordHash: customerPwd,
      role: 'CUSTOMER',
      isActive: true,
      profile: {
        create: {
          firstName: 'Juan',
          lastName: 'García',
          phone: '+54 11 9876-5432',
        },
      },
    },
  });
  console.log(`✅ Customer: ${customer.email}`);

  // ─── Categories ────────────────────────────────────────────────────────────
  const catRopa = await prisma.category.upsert({
    where: { slug: 'ropa' },
    update: {},
    create: {
      name: 'Ropa',
      slug: 'ropa',
      description: 'Indumentaria para hombre, mujer y niños',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    },
  });

  const catCalzado = await prisma.category.upsert({
    where: { slug: 'calzado' },
    update: {},
    create: {
      name: 'Calzado',
      slug: 'calzado',
      description: 'Zapatillas, botas y sandalias',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    },
  });

  const catCamisetas = await prisma.category.upsert({
    where: { slug: 'camisetas' },
    update: {},
    create: {
      name: 'Camisetas',
      slug: 'camisetas',
      description: 'Remeras y camisetas de todo tipo',
      parentId: catRopa.id,
    },
  });

  const catZapatillas = await prisma.category.upsert({
    where: { slug: 'zapatillas' },
    update: {},
    create: {
      name: 'Zapatillas',
      slug: 'zapatillas',
      description: 'Zapatillas deportivas y urbanas',
      parentId: catCalzado.id,
    },
  });

  console.log('✅ Categorías creadas');

  // ─── Products ──────────────────────────────────────────────────────────────

  const products = [
    {
      name: 'Camiseta Básica Premium',
      slug: 'camiseta-basica-premium',
      description:
        'Camiseta de algodón 100% peinado, corte regular fit. Ideal para uso diario con un look casual y cómodo.',
      categoryId: catCamisetas.id,
      isFeatured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
          altText: 'Camiseta blanca',
          position: 0,
        },
      ],
      variants: [
        { sku: 'CBP-BL-S', price: 15990, stock: 20, attributes: { color: 'Blanco', talle: 'S' } },
        { sku: 'CBP-BL-M', price: 15990, stock: 15, attributes: { color: 'Blanco', talle: 'M' } },
        { sku: 'CBP-BL-L', price: 15990, stock: 12, attributes: { color: 'Blanco', talle: 'L' } },
        { sku: 'CBP-NG-M', price: 15990, stock: 18, attributes: { color: 'Negro', talle: 'M' } },
        { sku: 'CBP-NG-L', price: 15990, stock: 10, attributes: { color: 'Negro', talle: 'L' } },
      ],
    },
    {
      name: 'Camiseta Oversize Urbana',
      slug: 'camiseta-oversize-urbana',
      description:
        'Corte oversized con caída perfecta. Algodón heavyweight 220gsm. Un básico del streetwear moderno.',
      categoryId: catCamisetas.id,
      isFeatured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600',
          altText: 'Camiseta oversize gris',
          position: 0,
        },
      ],
      variants: [
        { sku: 'COU-GR-S', price: 19990, stock: 8, attributes: { color: 'Gris', talle: 'S' } },
        { sku: 'COU-GR-M', price: 19990, stock: 14, attributes: { color: 'Gris', talle: 'M' } },
        { sku: 'COU-GR-L', price: 19990, stock: 11, attributes: { color: 'Gris', talle: 'L' } },
        { sku: 'COU-GR-XL', price: 19990, stock: 6, attributes: { color: 'Gris', talle: 'XL' } },
      ],
    },
    {
      name: 'Camiseta Polo Piqué',
      slug: 'camiseta-polo-pique',
      description:
        'Polo clásico en tela piqué, cuello con 2 botones. Elegante sin dejar de ser casual. Disponible en varios colores.',
      categoryId: catCamisetas.id,
      isFeatured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600',
          altText: 'Polo azul marino',
          position: 0,
        },
      ],
      variants: [
        { sku: 'CPP-AZ-S', price: 24990, stock: 9, attributes: { color: 'Azul marino', talle: 'S' } },
        { sku: 'CPP-AZ-M', price: 24990, stock: 13, attributes: { color: 'Azul marino', talle: 'M' } },
        { sku: 'CPP-AZ-L', price: 24990, stock: 7, attributes: { color: 'Azul marino', talle: 'L' } },
        { sku: 'CPP-RJ-M', price: 24990, stock: 5, attributes: { color: 'Rojo', talle: 'M' } },
      ],
    },
    {
      name: 'Zapatillas Running Pro',
      slug: 'zapatillas-running-pro',
      description:
        'Zapatillas de running con suela de goma de alto rendimiento, amortiguación EVA y capellada de mesh transpirable. Ideales para entrenamiento y uso diario.',
      categoryId: catZapatillas.id,
      isFeatured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
          altText: 'Zapatillas running blancas',
          position: 0,
        },
        {
          url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
          altText: 'Zapatillas running lateral',
          position: 1,
        },
      ],
      variants: [
        { sku: 'ZRP-BL-38', price: 94990, stock: 4, attributes: { color: 'Blanco', talle: '38' } },
        { sku: 'ZRP-BL-39', price: 94990, stock: 6, attributes: { color: 'Blanco', talle: '39' } },
        { sku: 'ZRP-BL-40', price: 94990, stock: 8, attributes: { color: 'Blanco', talle: '40' } },
        { sku: 'ZRP-BL-41', price: 94990, stock: 5, attributes: { color: 'Blanco', talle: '41' } },
        { sku: 'ZRP-NG-39', price: 94990, stock: 3, attributes: { color: 'Negro', talle: '39' } },
        { sku: 'ZRP-NG-40', price: 94990, stock: 7, attributes: { color: 'Negro', talle: '40' } },
      ],
    },
    {
      name: 'Zapatillas Urbanas Classic',
      slug: 'zapatillas-urbanas-classic',
      description:
        'Diseño retro de los 80s reinterpretado. Cuero vegano con detalles en gamuza. La zapatilla urbana que nunca pasa de moda.',
      categoryId: catZapatillas.id,
      isFeatured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
          altText: 'Zapatillas urbanas',
          position: 0,
        },
      ],
      variants: [
        { sku: 'ZUC-CR-38', price: 84990, stock: 5, attributes: { color: 'Crema', talle: '38' } },
        { sku: 'ZUC-CR-39', price: 84990, stock: 7, attributes: { color: 'Crema', talle: '39' } },
        { sku: 'ZUC-CR-40', price: 84990, stock: 4, attributes: { color: 'Crema', talle: '40' } },
        { sku: 'ZUC-GR-40', price: 84990, stock: 3, attributes: { color: 'Gris', talle: '40' } },
        { sku: 'ZUC-GR-41', price: 84990, stock: 2, attributes: { color: 'Gris', talle: '41' } },
      ],
    },
    {
      name: 'Zapatillas Skate Low',
      slug: 'zapatillas-skate-low',
      description:
        'Suela vulcanizada de goma, capellada en canvas resistente. Diseñada para el skate pero perfecta para el día a día urbano.',
      categoryId: catZapatillas.id,
      isFeatured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600',
          altText: 'Zapatillas skate negras',
          position: 0,
        },
      ],
      variants: [
        { sku: 'ZSL-NG-38', price: 79990, stock: 10, attributes: { color: 'Negro', talle: '38' } },
        { sku: 'ZSL-NG-39', price: 79990, stock: 9, attributes: { color: 'Negro', talle: '39' } },
        { sku: 'ZSL-NG-40', price: 79990, stock: 11, attributes: { color: 'Negro', talle: '40' } },
        { sku: 'ZSL-NG-41', price: 79990, stock: 6, attributes: { color: 'Negro', talle: '41' } },
        { sku: 'ZSL-BL-39', price: 79990, stock: 8, attributes: { color: 'Blanco', talle: '39' } },
      ],
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      console.log(`⏭  Producto ya existe: ${p.slug}`);
      continue;
    }

    const { variants, images, ...productData } = p;
    const created = await prisma.product.create({
      data: {
        ...productData,
        isActive: true,
        images: { create: images },
        variants: { create: variants },
      },
    });
    console.log(`✅ Producto: ${created.name}`);
  }

  // ─── Coupon de prueba ─────────────────────────────────────────────────────
  await prisma.coupon.upsert({
    where: { code: 'BIENVENIDO10' },
    update: {},
    create: {
      code: 'BIENVENIDO10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderAmount: 20000,
      maxUses: 100,
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
    },
  });
  console.log('✅ Cupón: BIENVENIDO10 (10% off, mín $5000)');

  console.log('\n🎉 Seed completado!');
  console.log('   Admin:    admin@marketline.com  /  Admin123!');
  console.log('   Cliente:  cliente@ejemplo.com   /  User1234!');
  console.log('   Cupón:    BIENVENIDO10');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
