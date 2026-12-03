<template>
  <div
    v-if="status === 'loading'"
    :class="mobile ? 'list' : 'grid'"
    aria-busy="true"
    aria-live="polite"
  >
    <v-skeleton-loader
      v-for="n in 6"
      :key="n"
      :type="mobile ? 'rocket-row' : 'rocket-card'"
      :types="skeletonTypes"
      class="sk-card"
      :class="{ 'sk-card--row': mobile }"
      aria-hidden="true"
    />
    <span class="sr-only">Loading…</span>
  </div>
  <div
    v-else-if="status === 'error'"
    class="panel"
    role="alert"
  >
    <h2>Couldn’t load {{ what }}</h2>
    <p>{{ message }}</p>
    <v-btn
      color="primary"
      :prepend-icon="mdiRefresh"
      @click="$emit('retry')"
    >
      Retry
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
import { mdiRefresh } from '@mdi/js'
import type { LoadStatus } from '@/types/rocket'

defineProps<{ status: LoadStatus, message?: string, what: string, mobile?: boolean }>()
defineEmits<{ retry: [] }>()

const skeletonTypes = {
  'rocket-card': 'image, rocket-card-body',
  'rocket-row': 'avatar, rocket-row-body',
  'rocket-card-body': 'heading, text@4, rocket-meta',
  'rocket-row-body': 'heading, text@2, rocket-meta',
  'rocket-meta': 'chip@3',
}
</script>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 28px 24px; }
.list { display: grid; gap: 12px; }
.sk-card { background: #fff; border-radius: 22px; border-bottom: 4px solid var(--ink); overflow: hidden; }
.sk-card--row { border-radius: 16px; border-bottom-width: 3px; }
.sk-card :deep(.v-skeleton-loader__rocket-card),
.sk-card :deep(.v-skeleton-loader__rocket-row) { display: flex; flex: 1 1 100%; }
.sk-card :deep(.v-skeleton-loader__rocket-card) { flex-direction: column; padding: 16px; }
.sk-card :deep(.v-skeleton-loader__rocket-row) { align-items: center; gap: 14px; padding: 10px; }
.sk-card :deep(.v-skeleton-loader__image) { width: 100%; height: auto; aspect-ratio: 4 / 3; border-radius: 18px; flex: 0 0 auto; }
.sk-card--row :deep(.v-skeleton-loader__avatar) { width: 96px; height: 96px; min-width: 96px; min-height: 96px; max-width: 96px; max-height: 96px; margin: 0; border-radius: 18px; flex: 0 0 auto; }
.sk-card :deep(.v-skeleton-loader__rocket-card-body),
.sk-card :deep(.v-skeleton-loader__rocket-row-body) { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; }
.sk-card :deep(.v-skeleton-loader__rocket-card-body) { padding-top: 16px; }
.sk-card :deep(.v-skeleton-loader__heading) { width: 70%; height: 26px; margin: 0 0 8px; border-radius: 6px; flex: 0 0 auto; }
.sk-card :deep(.v-skeleton-loader__rocket-card-body > .v-skeleton-loader__text),
.sk-card :deep(.v-skeleton-loader__rocket-row-body > .v-skeleton-loader__text) { height: 18px; margin: 3px 0; flex: 0 0 auto; }
.sk-card :deep(.v-skeleton-loader__rocket-meta) { display: flex; flex: 0 0 auto; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 16px; }
.sk-card :deep(.v-skeleton-loader__rocket-meta > .v-skeleton-loader__chip) { width: 96px; height: 22px; max-width: none; margin: 0; border-radius: 999px; flex: 0 0 auto; }
.sk-card :deep(.v-skeleton-loader__bone) { background: #e2e8f0; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.panel { background: #fff; border-radius: 22px; padding: 28px; max-width: 520px; display: grid; gap: 12px; justify-items: start; }
.panel h2 { font-size: 1.5rem; }
.panel p { color: var(--mute); }
</style>
