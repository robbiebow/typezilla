import type { Prisma } from "../generated/prisma/client";

/** Builds a `BugActivity` row; non-null values are stringified. */
export function activityEntry(
  bugId: number,
  actorEmail: string,
  field: string,
  oldValue: unknown,
  newValue: unknown,
): Prisma.BugActivityUncheckedCreateInput {
  return {
    bugId,
    actorEmail,
    field,
    oldValue: oldValue == null ? null : String(oldValue),
    newValue: newValue == null ? null : String(newValue),
  };
}
