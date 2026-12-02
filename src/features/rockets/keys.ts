/**
 * Query key factory. Always build keys through this so invalidation stays
 * consistent: `rocketKeys.all` matches everything rocket related.
 */
export const rocketKeys = {
  all: ['rockets'] as const,
  list: () => [...rocketKeys.all, 'list'] as const,
  local: () => [...rocketKeys.all, 'local'] as const,
  details: () => [...rocketKeys.all, 'detail'] as const,
  detail: (id: string) => [...rocketKeys.details(), id] as const,
}

export type RocketListKey = ReturnType<typeof rocketKeys.list>
export type RocketLocalKey = ReturnType<typeof rocketKeys.local>
export type RocketDetailKey = ReturnType<typeof rocketKeys.detail>
