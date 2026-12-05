import { prisma } from '../db';
import { ValidationError } from '../errors';
import {
  deleteOrphanedRows,
  everconfirmedMismatchWhere,
  findMissingGroupControls,
  nonTerminalStatuses,
} from './queries';

async function repairEverconfirmed(): Promise<number> {
  const open = (await nonTerminalStatuses()).filter((s) => s !== 'UNCONFIRMED');
  const unconfirmed = await prisma.bug.updateMany({
    where: { status: 'UNCONFIRMED', everconfirmed: true },
    data: { everconfirmed: false },
  });
  const confirmed = await prisma.bug.updateMany({
    where: { status: { in: open }, everconfirmed: false },
    data: { everconfirmed: true },
  });
  return unconfirmed.count + confirmed.count;
}

async function createMissingGroupControls(): Promise<number> {
  const missing = await findMissingGroupControls();
  const keys = new Map(missing.map((m) => [`${m.productId}:${m.groupId}`, m]));
  const created = await prisma.productGroupControl.createMany({
    data: [...keys.values()].map((m) => ({
      productId: m.productId,
      groupId: m.groupId,
      memberControl: 'Shown' as const,
      otherControl: 'NA' as const,
    })),
    skipDuplicates: true,
  });
  return created.count;
}

const REPAIRS: Record<string, () => Promise<number>> = {
  remove_invalid_bug_references: deleteOrphanedRows,
  repair_everconfirmed: repairEverconfirmed,
  createmissinggroupcontrolmapentries: createMissingGroupControls,
};

/** Runs a named repair; returns the number of rows repaired (0 when already clean). */
export async function runSanityRepair(action: string): Promise<number> {
  if (!Object.hasOwn(REPAIRS, action))
    throw new ValidationError(`unknown repair action: ${action}`);
  return REPAIRS[action]();
}
