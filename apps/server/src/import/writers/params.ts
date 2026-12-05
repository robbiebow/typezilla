import { validateParameterValue } from '@typezilla/shared/params';
import { invalidateParameterCache } from '../../repositories/systemParameterRepository';
import type { WriterContext } from './context';

/** Upserts each parameter by name; a value the registry rejects is skipped with PARAM_VALUE_SKIPPED. */
export async function writeParameters(
  ctx: WriterContext,
  input: { parameters: { name: string; value: string }[] },
): Promise<void> {
  const { prisma, report } = ctx;
  for (const { name, value } of input.parameters) {
    const result = validateParameterValue(name, value);
    if (!result.ok) {
      report.warn({
        code: 'PARAM_VALUE_SKIPPED',
        entity: 'parameter',
        sourceId: 0,
        message: `${name}: ${result.error}`,
      });
      continue;
    }
    // Store the canonical string, not the validator's coerced boolean.
    await prisma.systemParameter.upsert({
      where: { name },
      create: { name, value },
      update: { value },
    });
    report.written('parameter');
  }
  // The site-params hook reads through the cache; imported values must apply at once.
  invalidateParameterCache();
}
