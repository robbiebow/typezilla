import { fileURLToPath } from 'node:url';
import { USER_PREFERENCE_CATALOG } from '../repositories/userPreferenceRepository';
import { prisma } from '../db';
import { ensureCoreGroups } from './groups';

/** Idempotently creates the baseline product taxonomy. */
export async function runSeed(): Promise<void> {
  await ensureCoreGroups();
  // The 17 5.2 user-preference settings ship pre-seeded so the settings
  // surface and per-user preferences work on a fresh install.
  for (const [name, entry] of Object.entries(USER_PREFERENCE_CATALOG)) {
    await prisma.settingDefinition.upsert({
      where: { name },
      update: {},
      create: { name, defaultValue: entry.defaultValue },
    });
  }
  const classification = await prisma.classification.upsert({
    where: { name: 'Unclassified' },
    update: {},
    create: { name: 'Unclassified' },
  });
  const product = await prisma.product.upsert({
    where: { name: 'TestProduct' },
    update: {},
    create: { name: 'TestProduct', classificationId: classification.id },
  });
  await prisma.component.upsert({
    where: { productId_name: { productId: product.id, name: 'TestComponent' } },
    update: {},
    create: { name: 'TestComponent', productId: product.id, defaultAssignee: 'triage@example.com' },
  });
  await prisma.version.upsert({
    where: { productId_name: { productId: product.id, name: 'unspecified' } },
    update: {},
    create: { name: 'unspecified', productId: product.id },
  });
}

// `corepack pnpm seed` runs this file directly.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSeed()
    .then(() => prisma.$disconnect())
    .catch(async (err) => {
      console.error(err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
