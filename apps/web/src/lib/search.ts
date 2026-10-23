export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function firstParam(params: SearchParams, name: string): Promise<string | undefined> {
  const value = (await params)[name];
  return Array.isArray(value) ? value[0] : value;
}
