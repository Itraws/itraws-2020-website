export function lookupOwn<T>(record: Record<string, T> | undefined, key: string): T | undefined {
  return record != null && Object.hasOwn(record, key) ? record[key] : undefined
}
