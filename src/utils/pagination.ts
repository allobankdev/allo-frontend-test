const PAGE_PATTERN = /^[1-9]\d*$/

export function getPageCount (itemCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(itemCount / pageSize))
}

export function parsePage (value: string, pageCount: number): number {
  return PAGE_PATTERN.test(value) ? Math.min(Number(value), pageCount) : 1
}

export function paginate<T> (items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize

  return items.slice(start, start + pageSize)
}
