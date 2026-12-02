<!--
  pages/index.vue — rocket list screen

  Routed at `/`. Renders exactly one of the loading, error or success states
  and owns the filter input and the add-rocket dialog.
-->

<template>
  <v-container
    class="py-8"
    style="max-width: 1180px;"
  >
    <h1 class="text-h4 text-sm-h3 font-weight-bold mb-6">
      Rockets
    </h1>

    <!--
      Filter and the add action share one row at every width: both act on the
      list below, and wrapping them would read as two unrelated controls.
    -->
    <div class="d-flex align-center justify-space-between ga-3 mb-6">
      <!-- A placeholder is not announced as a label, so the name is set explicitly. -->
      <v-text-field
        aria-label="Filter rockets by name"
        class="filter-field"
        clearable
        density="comfortable"
        hide-details
        placeholder="Filter by name"
        :model-value="store.query"
        prepend-inner-icon="mdi-magnify"
        @update:model-value="store.setQuery($event ?? '')"
      />

      <!--
        The label is dropped on a small screen so the pair still fits on one
        row; `aria-label` keeps the button named for assistive tech. The icon
        is a child rather than the `icon` prop, which would impose Vuetify's
        own circular sizing and break the shared control height.
      -->
      <v-btn
        aria-label="Add rocket"
        class="text-on-accent flex-shrink-0"
        :class="{ 'add-btn--compact': isCompact }"
        color="accent"
        variant="flat"
        @click="isDialogOpen = true"
      >
        <v-icon
          :class="{ 'me-1': !isCompact }"
          icon="mdi-plus"
          :size="isCompact ? 20 : 18"
        />

        <template v-if="!isCompact">
          Add rocket
        </template>
      </v-btn>
    </div>

    <StateLoading v-if="store.status === 'loading'" />

    <StateError
      v-else-if="store.status === 'error'"
      :message="store.error"
      @retry="store.loadRockets"
    />

    <StateEmpty
      v-else-if="store.hasNoMatches"
      :message="`No rockets match “${store.query}”.`"
    >
      <v-btn
        class="text-on-accent"
        color="accent"
        variant="flat"
        @click="store.setQuery('')"
      >
        Clear filter
      </v-btn>
    </StateEmpty>

    <v-row
      v-else
      class="mt-1"
    >
      <v-col
        v-for="rocket in store.filteredRockets"
        :key="rocket.id"
        cols="12"
        md="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <AddRocketDialog
      v-model="isDialogOpen"
      @submit="handleAdd"
    />

    <!--
      Top centre rather than Vuetify's default bottom-left: the new rocket
      lands at the end of the list, so a message down there competes with the
      thing it is announcing.
    -->
    <v-snackbar
      v-model="hasAdded"
      color="success"
      location="top center"
      :timeout="3000"
    >
      Rocket added to this session.
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue'
  import { useDisplay } from 'vuetify'
  import { useRocketStore } from '@/stores/rockets'
  import type { Rocket } from '@/types/rocket'

  const store = useRocketStore()

  // Below Vuetify's `sm` (600px) the filter needs the whole row, so the add
  // button drops to its icon.
  const { smAndDown } = useDisplay()
  const isCompact = computed(() => smAndDown.value)

  const isDialogOpen = ref(false)
  const hasAdded = ref(false)

  function handleAdd (rocket: Omit<Rocket, 'id'>) {
    store.addRocket(rocket)
    hasAdded.value = true
    // Clear the filter so a new rocket the term excludes is still visible.
    store.setQuery('')
  }

  // Fetch once the screen mounts, but reuse data already in the store so
  // returning from the detail screen does not refetch.
  onMounted(() => {
    if (store.status !== 'success') store.loadRockets()
  })
</script>

<style scoped>
/*
 * Only the width and the edge are set here. Vuetify's own horizontal padding
 * is left alone — overriding it crowds the text against the icon.
 *
 * `min-width: 0` lets the field shrink below its content on a narrow screen,
 * which is what keeps it on the same row as the button instead of pushing it
 * to the next line.
 */
.filter-field {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 420px;
}

/*
 * A square of the shared control height, so the icon-only button lines up
 * with the filter instead of following Vuetify's own icon-button sizing.
 */
.v-btn.add-btn--compact {
  min-width: var(--app-control-height);
  width: var(--app-control-height);
  padding-inline: 0;
}

.filter-field :deep(.v-field) {
  border: 2px solid #f5f5f5;
}

/*
 * Vuetify floors its inputs at a taller height than the buttons, which is
 * what made the two look mismatched. Both now use the same token.
 */
.filter-field :deep(.v-field__input) {
  min-height: var(--app-control-height);
  padding-block: 0;
}

/* The icons set their own height, so they are matched too. */
.filter-field :deep(.v-field__prepend-inner),
.filter-field :deep(.v-field__append-inner) {
  align-items: center;
  padding-block: 0;
}
</style>
