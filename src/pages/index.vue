<template>
  <section>
    <header class="d-flex flex-column flex-sm-row align-sm-end justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">
          Rockets
        </h1>
        <p
          v-if="listStatus === 'success'"
          class="text-medium-emphasis"
        >
          {{ summaryText }}
        </p>
      </div>
      <div
        v-if="listStatus === 'success'"
        class="d-flex flex-column flex-sm-row align-sm-center ga-3"
      >
        <div class="rocket-list__search">
          <RocketSearchField v-model="searchQuery" />
        </div>
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          size="large"
          variant="flat"
          @click="isCreateDialogOpen = true"
        >
          Add rocket
        </v-btn>
      </div>
    </header>
    <RocketFormDialog
      v-model="isCreateDialogOpen"
      @submit="handleCreateRocket"
    />
    <ErrorState
      v-if="listStatus === 'error'"
      :message="listError"
      @retry="loadRockets"
    />
    <RocketListSkeleton v-else-if="listStatus !== 'success'" />
    <v-empty-state
      v-else-if="filteredRockets.length === 0"
      headline="No rockets match your search"
      icon="mdi-magnify-remove-outline"
      :text="`No results for &quot;${searchQuery}&quot;.`"
    >
      <template #actions>
        <v-btn
          variant="tonal"
          @click="clearSearch"
        >
          Clear search
        </v-btn>
      </template>
    </v-empty-state>
    <v-row v-else>
      <v-col
        v-for="rocket in filteredRockets"
        :key="rocket.id"
        cols="12"
        lg="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>
  </section>
</template>

<script lang="ts" setup>
  import { storeToRefs } from 'pinia'
  import { computed, onMounted, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useAbortController } from '@/composables/useAbortController'
  import { useRocketStore } from '@/stores/rockets'
  import { getQueryString } from '@/utils/query'
  import { filterRocketsByName } from '@/utils/rocketFilter'
  import type { RocketDraft } from '@/types/rocket'

  const route = useRoute('/')
  const router = useRouter()
  const rocketStore = useRocketStore()
  const { rockets, listStatus, listError } = storeToRefs(rocketStore)
  const { nextSignal } = useAbortController()

  const isCreateDialogOpen = ref(false)

  const searchQuery = computed({
    get: () => getQueryString(route.query.search),
    set: (value: string) => {
      router.replace({ query: { ...route.query, search: value || undefined } })
    },
  })

  const filteredRockets = computed(() => filterRocketsByName(rockets.value, searchQuery.value))

  const summaryText = computed(() => {
    const total = rockets.value.length

    if (!searchQuery.value.trim()) {
      return `${total} rockets`
    }

    return `Showing ${filteredRockets.value.length} of ${total} rockets`
  })

  function clearSearch () {
    searchQuery.value = ''
  }

  function handleCreateRocket (draft: RocketDraft) {
    rocketStore.addRocket(draft)
    clearSearch()
  }

  function loadRockets () {
    rocketStore.fetchRockets(nextSignal())
  }

  onMounted(() => {
    if (listStatus.value !== 'success') {
      loadRockets()
    }
  })
</script>

<style scoped>
@media (min-width: 600px) {
  .rocket-list__search {
    width: 360px;
  }
}
</style>
