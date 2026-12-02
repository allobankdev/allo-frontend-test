<template>
  <Transition name="active-filters">
    <div
      v-if="chips.length > 0"
      class="active-filters"
      role="group"
      aria-label="Active filters"
    >
      <TransitionGroup
        tag="ul"
        role="list"
        class="active-filters__list"
        name="active-filters-chip"
      >
        <li
          v-for="chip in chips"
          :key="chip.key"
        >
          <v-chip
            size="small"
            variant="tonal"
            color="secondary"
            closable
            :close-label="`Remove filter ${chip.label}`"
            :close-icon="mdiClose"
            @click:close="remove(chip)"
          >
            {{ chip.label }}
          </v-chip>
        </li>
      </TransitionGroup>
      <v-btn
        size="small"
        variant="text"
        class="active-filters__clear"
        @click="controller.reset()"
      >
        Clear all
      </v-btn>
    </div>
  </Transition>
</template>

<script setup lang="ts">
  import { mdiClose } from '@mdi/js'
  import { computed } from 'vue'
  import { type ActiveFilterChip, activeFilterChips, type FamilyOption } from '@/features/rockets/filters'
  import type { RocketFiltersController } from '@/features/rockets/useRocketFilters'

  const props = withDefaults(defineProps<{
    controller: RocketFiltersController
    families?: readonly FamilyOption[]
  }>(), {
    families: () => [],
  })

  const chips = computed(() => activeFilterChips(props.controller.filters.value, props.families))

  function remove (chip: ActiveFilterChip) {
    void props.controller.setFilters(chip.remove(props.controller.filters.value))
  }
</script>

<style scoped>
.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--app-space-2);
}

.active-filters__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.active-filters__clear {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

.active-filters-enter-active,
.active-filters-leave-active {
  transition:
    opacity var(--app-duration-base) var(--app-ease-standard),
    transform var(--app-duration-base) var(--app-ease-out);
}

.active-filters-enter-from,
.active-filters-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.active-filters-chip-enter-active,
.active-filters-chip-leave-active {
  transition:
    opacity var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-fast) var(--app-ease-spring);
}

.active-filters-chip-enter-from,
.active-filters-chip-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.active-filters-chip-leave-active {
  position: absolute;
}

.active-filters-chip-move {
  transition: transform var(--app-duration-base) var(--app-ease-out);
}
</style>
