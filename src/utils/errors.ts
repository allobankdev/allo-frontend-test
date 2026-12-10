export function getErrorMessage (error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}