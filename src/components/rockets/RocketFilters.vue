<template>
  <DefineGroups>
    <div class="filter-groups">
      <div
        v-if="families.length > 0 || loading"
        class="filter-group"
        role="group"
        aria-labelledby="filter-label-family"
      >
        <span
          id="filter-label-family"
          class="filter-group__label"
        >Family</span>
        <!-- Reserve the row while rockets load so the other groups do not jump. -->
        <span
          v-if="families.length === 0"
          class="filter-group__placeholder"
          aria-hidden="true"
        >
          <span class="filter-chip-skeleton app-shimmer" />
          <span class="filter-chip-skeleton app-shimmer" />
        </span>
        <v-chip-group
          v-else
          :model-value="filters.family"
          multiple
          filter
          selected-class="filter-chip--selected"
          @update:model-value="onFamilies"
        >
          <v-chip
            v-for="option in families"
            :key="option.value"
            :value="option.value"
            role="button"
            :aria-pressed="filters.family.includes(option.value)"
            class="filter-chip"
            size="small"
            variant="outlined"
            :filter-icon="mdiCheck"
          >
            {{ option.label }}
            <span class="filter-chip__count">{{ option.count }}</span>
          </v-chip>
        </v-chip-group>
      </div>

      <div
        class="filter-group"
        role="group"
        aria-labelledby="filter-label-status"
      >
        <span
          id="filter-label-status"
          class="filter-group__label"
        >Status</span>
        <v-chip-group
          :model-value="filters.status ?? ANY"
          role="radiogroup"
          aria-labelledby="filter-label-status"
          mandatory
          filter
          selected-class="filter-chip--selected"
          @update:model-value="onStatus"
        >
          <v-chip
            v-for="option in statusOptions"
            :key="option.value"
            :value="option.value"
            role="radio"
            :aria-checked="(filters.status ?? ANY) === option.value"
            class="filter-chip"
            size="small"
            variant="outlined"
            :filter-icon="mdiCheck"
          >
            {{ option.label }}
          </v-chip>
        </v-chip-group>
      </div>

      <div
        class="filter-group"
        role="group"
        aria-labelledby="filter-label-reusable"
      >
        <span
          id="filter-label-reusable"
          class="filter-group__label"
        >Reusability</span>
        <v-chip-group
          :model-value="filters.reusable ?? ANY"
          role="radiogroup"
          aria-labelledby="filter-label-reusable"
          mandatory
          filter
          selected-class="filter-chip--selected"
          @update:model-value="onReusable"
        >
          <v-chip
            v-for="option in reusableOptions"
            :key="option.value"
            :value="option.value"
            role="radio"
            :aria-checked="(filters.reusable ?? ANY) === option.value"
            class="filter-chip"
            size="small"
            variant="outlined"
            :filter-icon="mdiCheck"
          >
            {{ option.label }}
          </v-chip>
        </v-chip-group>
      </div>

      <div
        class="filter-group"
        role="group"
        aria-labelledby="filter-label-has"
      >
        <span
          id="filter-label-has"
          class="filter-group__label"
        >Data</span>
        <v-chip-group
          :model-value="filters.has"
          multiple
          filter
          selected-class="filter-chip--selected"
          @update:model-value="onHas"
        >
          <v-chip
            v-for="option in hasOptions"
            :key="option.value"
            :value="option.value"
            role="button"
            :aria-pressed="filters.has.includes(option.value)"
            class="filter-chip"
            size="small"
            variant="outlined"
            :filter-icon="mdiCheck"
          >
            {{ option.label }}
          </v-chip>
        </v-chip-group>
      </div>
    </div>
  </DefineGroups>

  <div
    class="rocket-filters"
    role="search"
    aria-label="Filter rockets"
  >
    <div class="rocket-filters__top">
      <div
        ref="searchWrap"
        class="rocket-filters__search"
      >
        <v-text-field
          :model-value="controller.search.value"
          :label="xs ? 'Search' : 'Search rockets'"
          placeholder="Name, family, description"
          :clear-icon="mdiCloseCircle"
          clearable
          hide-details
          density="compact"
          autocomplete="off"
          spellcheck="false"
          @update:model-value="controller.setSearch($event ?? '')"
          @click:clear="controller.clearSearch()"
          @keydown.esc="onSearchEscape"
          @focus="searchFocused = true"
          @blur="searchFocused = false"
        >
          <template #prepend-inner>
            <AppIcon
              :icon="mdiMagnify"
              motion="swing"
            />
          </template>
          <template
            v-if="!xs && !searchFocused && !controller.search.value"
            #append-inner
          >
            <kbd
              class="rocket-filters__kbd"
              title="Press / to search"
            >/</kbd>
          </template>
        </v-text-field>
      </div>

      <v-btn
        v-if="xs"
        class="rocket-filters__sheet-btn"
        variant="outlined"
        :aria-label="`Filters, ${controller.activeCount.value} active`"
        @click="sheetOpen = true"
      >
        <template #prepend>
          <AppIcon
            :icon="mdiTuneVariant"
            motion="slide"
          />
        </template>
        Filters
        <!-- Decorative count; the accessible name spells it out and still starts with the visible "Filters". -->
        <span
          class="rocket-filters__count"
          :class="{ 'rocket-filters__count--active': controller.activeCount.value > 0 }"
          aria-hidden="true"
        >{{ controller.activeCount.value }}</span>
      </v-btn>

      <v-menu location="bottom end">
        <template #activator="{ props: menuProps }">
          <v-btn
            v-bind="menuProps"
            class="rocket-filters__sort"
            variant="outlined"
            :icon="xs"
            :aria-label="`Sort by ${currentSort.label}`"
          >
            <AppIcon
              v-if="xs"
              :icon="mdiSortVariant"
              motion="slide"
            />
            <template v-else>
              <AppIcon
                :icon="mdiSortVariant"
                class="rocket-filters__sort-icon"
                motion="slide"
              />
              <span class="rocket-filters__sort-label">Sort by</span>
              <span class="rocket-filters__sort-value">{{ currentSort.label }}</span>
            </template>
          </v-btn>
        </template>
        <v-list
          density="compact"
          nav
          aria-label="Sort rockets"
          class="rocket-filters__sort-list"
        >
          <v-list-item
            v-for="option in SORT_OPTIONS"
            :key="option.value"
            :active="filters.sort === option.value"
            color="secondary"
            :title="option.label"
            @click="controller.setSort(option.value)"
          >
            <template #append>
              <AppIcon
                v-if="filters.sort === option.value"
                :icon="mdiCheck"
                size="18"
              />
            </template>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <div
      v-if="!xs"
      class="rocket-filters__groups"
    >
      <ReuseGroups />
    </div>
  </div>

  <v-bottom-sheet
    v-if="xs"
    v-model="sheetOpen"
    aria-label="Filters"
  >
    <v-card
      class="rocket-filters__sheet"
      rounded="t-xl"
    >
      <div class="rocket-filters__sheet-head">
        <h2 class="rocket-filters__sheet-title">
          Filters
        </h2>
        <v-btn
          v-if="controller.hasActive.value"
          variant="text"
          size="small"
          @click="controller.reset()"
        >
          Clear all
        </v-btn>
      </div>
      <ReuseGroups />
      <v-btn
        block
        color="primary"
        variant="flat"
        size="large"
        class="mt-4"
        @click="sheetOpen = false"
      >
        Show {{ resultCount }} {{ resultCount === 1 ? 'rocket' : 'rockets' }}
      </v-btn>
    </v-card>
  </v-bottom-sheet>
</template>

<script setup lang="ts">
  import {
    mdiCheck,
    mdiCloseCircle,
    mdiMagnify,
    mdiSortVariant,
    mdiTuneVariant,
  } from '@mdi/js'
  import { createReusableTemplate, onKeyStroke } from '@vueuse/core'
  import { computed, ref, useTemplateRef } from 'vue'
  import { useDisplay } from 'vuetify'
  import {
    type FamilyOption,
    HAS_LABELS,
    HAS_VALUES,
    type HasFilter,
    REUSABLE_LABELS,
    REUSABLE_VALUES,
    type ReusableFilter,
    SORT_OPTIONS,
    STATUS_LABELS,
    STATUS_VALUES,
    type StatusFilter,
  } from '@/features/rockets/filters'
  import type { RocketFiltersController } from '@/features/rockets/useRocketFilters'
  import AppIcon from '@/components/app/AppIcon.vue'

  const props = withDefaults(defineProps<{
    controller: RocketFiltersController
    families?: readonly FamilyOption[]
    resultCount?: number
    /** Rockets still loading: keep the family row's space. */
    loading?: boolean
  }>(), {
    families: () => [],
    resultCount: 0,
    loading: false,
  })

  const ANY = 'any'

  const [DefineGroups, ReuseGroups] = createReusableTemplate()
  const { xs } = useDisplay()

  const sheetOpen = ref(false)
  const searchFocused = ref(false)
  const searchWrap = useTemplateRef<HTMLElement>('searchWrap')

  const filters = computed(() => props.controller.filters.value)
  const currentSort = computed(() =>
    SORT_OPTIONS.find(option => option.value === filters.value.sort) ?? SORT_OPTIONS[0]!,
  )

  const statusOptions = [
    { value: ANY, label: 'Any' },
    ...STATUS_VALUES.map(value => ({ value, label: STATUS_LABELS[value] })),
  ]
  const reusableOptions = [
    { value: ANY, label: 'Any' },
    ...REUSABLE_VALUES.map(value => ({ value, label: REUSABLE_LABELS[value] })),
  ]
  const hasOptions = HAS_VALUES.map(value => ({ value, label: HAS_LABELS[value] }))

  const asList = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

  function onFamilies (value: unknown) {
    void props.controller.setFamilies(asList(value))
  }

  function onHas (value: unknown) {
    void props.controller.setHas(asList(value) as HasFilter[])
  }

  function onStatus (value: unknown) {
    void props.controller.setStatus(
      (STATUS_VALUES as readonly unknown[]).includes(value) ? (value as StatusFilter) : null,
    )
  }

  function onReusable (value: unknown) {
    void props.controller.setReusable(
      (REUSABLE_VALUES as readonly unknown[]).includes(value) ? (value as ReusableFilter) : null,
    )
  }

  function searchInput (): HTMLInputElement | null {
    return searchWrap.value?.querySelector('input') ?? null
  }

  function onSearchEscape () {
    if (props.controller.search.value) void props.controller.clearSearch()
    else searchInput()?.blur()
  }

  function isEditable (target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  }

  // "/" focuses search from anywhere on the page (like GitHub, MDN).
  onKeyStroke('/', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    if (isEditable(event.target)) return
    const input = searchInput()
    if (!input) return
    event.preventDefault()
    input.focus()
    input.select()
  })
</script>

<style scoped>
.rocket-filters {
  position: sticky;
  top: var(--app-header-height);
  z-index: 4;
  display: grid;
  gap: var(--app-space-3);
  margin-inline: calc(var(--app-gutter) * -1);
  padding: var(--app-space-3) var(--app-gutter);
  border-block: var(--app-hairline);
  background: color-mix(in srgb, rgb(var(--v-theme-background)) 92%, transparent);
  backdrop-filter: saturate(1.4) blur(12px);
}

.rocket-filters__top {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
}

.rocket-filters__search {
  flex: 1;
  min-width: 0;
  max-width: 480px;
}

/* Narrow phones: search gets its own row. Not wider: at 400px and up one row
   still leaves search 200px, and a second row there cost mobile LCP. */
@media (max-width: 399.98px) {
  .rocket-filters__top {
    flex-wrap: wrap;
  }

  .rocket-filters__search {
    flex-basis: 100%;
    max-width: none;
  }
}

/* A pinned two row bar would cover a short screen. */
@media (max-height: 500px) {
  .rocket-filters {
    position: static;
  }
}

.rocket-filters__kbd {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding-inline: 6px;
  border: var(--app-hairline);
  border-bottom-width: 2px;
  border-radius: var(--app-radius-xs);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

/* One control height across search, filters and sort (compact field is 40px). */
.rocket-filters__top .v-btn {
  height: 40px;
}

.rocket-filters__top .v-btn.v-btn--icon {
  width: 40px;
  border-radius: var(--app-radius-lg);
}

.rocket-filters__sort {
  margin-inline-start: auto;
  border-color: rgba(var(--v-border-color), calc(var(--v-border-opacity) * 2));
  text-transform: none;
}

.rocket-filters__sheet-btn {
  border-color: rgba(var(--v-border-color), calc(var(--v-border-opacity) * 2));
}

.rocket-filters__count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  margin-inline-start: var(--app-space-2);
  padding-inline: 6px;
  border-radius: var(--app-radius-pill);
  background: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 8%, transparent);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  transition: background-color var(--app-duration-fast) var(--app-ease-standard), color var(--app-duration-fast) var(--app-ease-standard);
}

.rocket-filters__count--active {
  background: rgb(var(--v-theme-accent));
  color: rgb(var(--v-theme-on-accent));
}

.rocket-filters__sort-icon {
  margin-inline-end: var(--app-space-2);
}

.rocket-filters__sort-label {
  color: rgb(var(--v-theme-on-surface-variant));
  margin-inline-end: 6px;
}

.rocket-filters__sort-value {
  font-weight: 600;
}

.rocket-filters__groups {
  overflow-x: auto;
  scrollbar-width: thin;
  mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent);
}

.filter-groups {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-2) var(--app-space-5);
}

.rocket-filters__groups .filter-groups {
  flex-wrap: nowrap;
  width: max-content;
  padding-inline-end: var(--app-space-6);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
}

.filter-group :deep(.v-chip-group) {
  flex-wrap: nowrap;
  padding: 0;
}

.rocket-filters__sheet .filter-groups {
  flex-direction: column;
  gap: var(--app-space-4);
}

.rocket-filters__sheet .filter-group {
  flex-direction: column;
  align-items: flex-start;
}

.rocket-filters__sheet .filter-group :deep(.v-chip-group) {
  max-width: 100%;
}

.rocket-filters__sheet .filter-group :deep(.v-slide-group__content) {
  flex-wrap: wrap;
  white-space: normal;
}

.filter-group__label {
  flex: none;
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.filter-chip {
  border-color: rgba(var(--v-border-color), calc(var(--v-border-opacity) * 2.2));
  transition:
    background-color var(--app-duration-fast) var(--app-ease-standard),
    border-color var(--app-duration-fast) var(--app-ease-standard),
    color var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-instant) var(--app-ease-standard);
}

.filter-chip:active {
  transform: scale(0.96);
}

.filter-chip--selected {
  border-color: color-mix(in srgb, rgb(var(--v-theme-secondary)) 60%, transparent);
  background: color-mix(in srgb, rgb(var(--v-theme-secondary)) 12%, transparent);
  color: rgb(var(--v-theme-secondary));
}

.filter-group__placeholder {
  display: inline-flex;
  gap: var(--app-space-2);
}

/* Fixed width: a content sized menu is re-measured by Vuetify's position
   observer, which loops in WebKit ("ResizeObserver loop ... undelivered"). */
.rocket-filters__sort-list {
  width: min(14rem, calc(100vw - 24px));
}

.filter-chip-skeleton {
  display: inline-block;
  width: 72px;
  height: 24px;
  border-radius: var(--app-radius-pill);
}

.filter-chip__count {
  margin-inline-start: 6px;
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  opacity: 0.7;
}

.rocket-filters__sheet {
  overflow-y: auto;
  padding: var(--app-space-5) var(--app-space-4) calc(var(--app-space-4) + env(safe-area-inset-bottom));
}

.rocket-filters__sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--app-space-4);
}

.rocket-filters__sheet-title {
  font-size: 1.25rem;
}
</style>
