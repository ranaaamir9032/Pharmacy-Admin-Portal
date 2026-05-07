/**
 * Prisma seed entry — run: npx prisma db seed
 */
import { PrismaClient } from '@prisma/client';
import { seedCategories } from './seed/categorySeeder';
import { seedMedicines } from './seed/medicineSeeder';
import { seedProducts } from './seed/productSeeder';

const prisma = new PrismaClient();

async function main() {
  await seedCategories(prisma);
  await seedMedicines(prisma);
  await seedProducts(prisma);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
