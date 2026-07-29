import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifySync() {
  console.log('--- STARTING ADMIN <-> STOREFRONT LIVE SYNC VERIFICATION ---');

  // 1. Fetch category
  let category = await prisma.category.findUnique({
    where: { slug: 'heavyweight-crewneck' },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        name: '240 GSM Heavyweight',
        slug: 'heavyweight-crewneck',
      },
    });
  }

  const testSku = `SYNC-TEST-${Date.now()}`;
  const testSlug = `proven-sync-tee-${Date.now()}`;

  // 2. Admin write: Create Product
  console.log(`[Admin Action] Creating published test product (SKU: ${testSku})...`);
  const createdProduct = await prisma.product.create({
    data: {
      title: 'Proven Sync 240 GSM Heavyweight Tee',
      slug: testSlug,
      description: 'Test product created to prove admin to storefront real-time data sync.',
      basePrice: 99.00,
      discountPrice: 89.00,
      sku: testSku,
      stockQuantity: 42,
      status: 'PUBLISHED',
      isFeatured: true,
      categoryId: category.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000',
            altText: 'Sync Test Tee',
            displayOrder: 0,
          },
        ],
      },
    },
    include: {
      category: true,
      images: true,
    },
  });

  console.log(`[Admin Action] Product created successfully! ID: ${createdProduct.id}`);

  // 3. Storefront read: Query published products as Storefront Home Page does
  console.log('[Storefront Read] Executing live Storefront Home query (prisma.product.findMany)...');
  const storefrontProducts = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { createdAt: 'desc' },
    include: { category: true, images: true },
  });

  const foundOnStorefront = storefrontProducts.some((p) => p.id === createdProduct.id);
  if (!foundOnStorefront) {
    throw new Error('FAIL: Product added by Admin did NOT appear on Storefront query!');
  }
  console.log('SUCCESS: Admin-created product instantly appeared in Storefront home query!');

  // 4. Admin update: Update stock & price
  console.log('[Admin Action] Updating stock quantity to 150 and price to $79.00...');
  await prisma.product.update({
    where: { id: createdProduct.id },
    data: {
      stockQuantity: 150,
      discountPrice: 79.00,
    },
  });

  // 5. Storefront PDP read: Query product detail as Storefront PDP does
  console.log('[Storefront Read] Executing PDP query (prisma.product.findUnique)...');
  const pdpProduct = await prisma.product.findUnique({
    where: { slug: testSlug, status: 'PUBLISHED' },
  });

  if (!pdpProduct || pdpProduct.stockQuantity !== 150 || Number(pdpProduct.discountPrice) !== 79) {
    throw new Error('FAIL: Storefront PDP failed to reflect live updated stock & price!');
  }
  console.log('SUCCESS: Storefront PDP instantly reflected updated price ($79.00) and stock (150)!');

  // 6. Cleanup
  console.log('[Cleanup] Deleting test product...');
  await prisma.product.delete({
    where: { id: createdProduct.id },
  });

  const finalCheck = await prisma.product.findUnique({
    where: { id: createdProduct.id },
  });

  if (finalCheck) {
    throw new Error('FAIL: Product deletion was not reflected in database!');
  }
  console.log('SUCCESS: Product deleted and removed from database!');
  console.log('--- SYNC VERIFICATION COMPLETE: ALL TESTS PASSED SUCCESSFULLY! ---');
}

verifySync()
  .catch((e) => {
    console.error('SYNC VERIFICATION ERROR:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
