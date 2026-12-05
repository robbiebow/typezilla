export interface ImportMap {
  lookup(entity: string, sourceId: number): Promise<number | null>;
  has(entity: string, sourceId: number): Promise<boolean>;
  record(entity: string, sourceId: number, targetId: number): Promise<void>;
  loadAll(entity: string): Promise<Map<number, number>>;
}

export class InMemoryImportMap implements ImportMap {
  private readonly byEntity = new Map<string, Map<number, number>>();

  async lookup(entity: string, sourceId: number): Promise<number | null> {
    return this.byEntity.get(entity)?.get(sourceId) ?? null;
  }

  async has(entity: string, sourceId: number): Promise<boolean> {
    return this.byEntity.get(entity)?.has(sourceId) ?? false;
  }

  async record(entity: string, sourceId: number, targetId: number): Promise<void> {
    let m = this.byEntity.get(entity);
    if (!m) {
      m = new Map();
      this.byEntity.set(entity, m);
    }
    m.set(sourceId, targetId);
  }

  async loadAll(entity: string): Promise<Map<number, number>> {
    return new Map(this.byEntity.get(entity));
  }
}
