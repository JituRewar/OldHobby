import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial categories into PostgreSQL database...');

  const categories = [
    {
      name: '240 GSM Heavyweight',
      slug: 'heavyweight-crewneck',
    },
    {
      name: 'Oversized Fits',
      slug: 'oversized-fits',
    },
    {
      name: 'Graphic Tees',
      slug: 'graphic-tees',
    },
    {
      name: 'Plain Tees',
      slug: 'plain-tees',
    },
    {
      name: 'Signature Colorways',
      slug: 'signature-colorways',
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: {
        name: cat.name,
        slug: cat.slug,
      },
    });
  }

  // Create whitelisted admin user record if missing
  const adminEmail = 'jiturewar9@gmail.com';
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN' },
    create: {
      email: adminEmail,
      name: 'Jitu Rewar (Admin)',
      role: 'ADMIN',
    },
  });

  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
