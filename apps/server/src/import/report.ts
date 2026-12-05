export interface ImportWarning {
  code: string;
  entity: string;
  sourceId: number;
  message: string;
}

export interface EntityCounts {
  read: number;
  written: number;
  skipped: number;
}

export interface ImportReport {
  dryRun: boolean;
  entities: Record<string, EntityCounts>;
  warnings: ImportWarning[];
  warningCounts: Record<string, number>;
}

export class ReportBuilder {
  private entities: Record<string, EntityCounts> = {};
  private warnings: ImportWarning[] = [];

  constructor(private readonly opts: { dryRun: boolean }) {}

  private bump(entity: string, key: keyof EntityCounts, n: number): void {
    let counts = this.entities[entity];
    if (!counts) {
      counts = { read: 0, written: 0, skipped: 0 };
      this.entities[entity] = counts;
    }
    counts[key] += n;
  }

  read(entity: string, n = 1): void {
    this.bump(entity, 'read', n);
  }
  written(entity: string, n = 1): void {
    this.bump(entity, 'written', n);
  }
  skipped(entity: string, n = 1): void {
    this.bump(entity, 'skipped', n);
  }
  warn(w: ImportWarning): void {
    this.warnings.push({ ...w });
  }

  build(): ImportReport {
    const warningCounts: Record<string, number> = {};
    for (const w of this.warnings) warningCounts[w.code] = (warningCounts[w.code] ?? 0) + 1;
    return {
      dryRun: this.opts.dryRun,
      entities: Object.fromEntries(Object.entries(this.entities).map(([k, v]) => [k, { ...v }])),
      warnings: this.warnings.map((w) => ({ ...w })),
      warningCounts,
    };
  }
}
