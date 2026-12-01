/** Id for a rocket added in the app. The prefix keeps it apart from API ids. */
export const LOCAL_ID_PREFIX = 'local-'

export function createLocalId (): string {
  const unique = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  return `${LOCAL_ID_PREFIX}${unique}`
}
