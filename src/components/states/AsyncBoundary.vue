<template>
  <div
    class="async-boundary"
    :aria-busy="status === 'pending'"
  >
    <Transition
      name="async-boundary"
      mode="out-in"
    >
      <div
        v-if="status === 'pending'"
        key="pending"
      >
        <slot name="loading">
          <div
            class="async-boundary__loading"
            role="status"
          >
            <v-progress-circular
              indeterminate
              color="secondary"
              size="32"
              width="3"
            />
            <span class="visually-hidden">Loading</span>
          </div>
        </slot>
      </div>
      <div
        v-else-if="status === 'error'"
        key="error"
      >
        <slot
          name="error"
          :message="message"
          :retry="retry"
        >
          <ErrorState
            :message="message"
            :retrying="isRetrying"
            @retry="retry"
          />
        </slot>
      </div>
      <div
        v-else-if="isEmpty"
        key="empty"
      >
        <slot name="empty">
          <EmptyState title="Nothing to show yet" />
        </slot>
      </div>
      <div
        v-else
        key="success"
      >
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { toUserMessage } from '@/api/http'
  import EmptyState from './EmptyState.vue'
  import ErrorState from './ErrorState.vue'

  export type AsyncStatus = 'pending' | 'error' | 'success'

  const props = withDefaults(defineProps<{
    status: AsyncStatus
    error?: unknown
    isEmpty?: boolean
    isRetrying?: boolean
  }>(), {
    error: undefined,
    isEmpty: false,
    isRetrying: false,
  })

  const emit = defineEmits<{
    retry: []
  }>()

  defineSlots<{
    loading?: () => unknown
    error?: (props: { message: string, retry: () => void }) => unknown
    empty?: () => unknown
    default?: () => unknown
  }>()

  const message = computed(() => toUserMessage(props.error))

  function retry () {
    emit('retry')
  }
</script>

<style scoped>
.async-boundary__loading {
  display: grid;
  place-items: center;
  padding: var(--app-space-8) 0;
}

.async-boundary-enter-active,
.async-boundary-leave-active {
  transition: opacity var(--app-duration-fast) var(--app-ease-standard);
}

.async-boundary-enter-from,
.async-boundary-leave-to {
  opacity: 0;
}
</style>
