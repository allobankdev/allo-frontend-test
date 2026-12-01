<template>
  <div class="calendar">
    <header class="calendar__header">
      <button
        type="button"
        class="calendar__nav"
        aria-label="Previous month"
        :disabled="view.year <= minYear && view.month === 1"
        @click="shiftMonth(-1)"
      >
        <AppIcon
          :icon="mdiChevronLeft"
          motion="nudge-left"
          size="22"
        />
      </button>

      <div class="calendar__selects">
        <select
          class="calendar__select calendar__select--month"
          aria-label="Month"
          :value="view.month"
          @change="showMonth(view.year, Number(($event.target as HTMLSelectElement).value))"
        >
          <option
            v-for="(name, index) in MONTHS"
            :key="name"
            :value="index + 1"
          >
            {{ name }}
          </option>
        </select>
        <select
          class="calendar__select calendar__select--year"
          aria-label="Year"
          :value="view.year"
          @change="showMonth(Number(($event.target as HTMLSelectElement).value), view.month)"
        >
          <option
            v-for="year in years"
            :key="year"
            :value="year"
          >
            {{ year }}
          </option>
        </select>
      </div>

      <button
        type="button"
        class="calendar__nav"
        aria-label="Next month"
        :disabled="view.year >= maxYear && view.month === 12"
        @click="shiftMonth(1)"
      >
        <AppIcon
          :icon="mdiChevronRight"
          motion="slide"
          size="22"
        />
      </button>
    </header>

    <p
      class="visually-hidden"
      aria-live="polite"
    >
      {{ monthLabel }}
    </p>

    <table
      ref="grid"
      class="calendar__grid"
      role="grid"
      :aria-label="monthLabel"
      @keydown="onKeydown"
    >
      <thead>
        <tr>
          <th
            v-for="day in WEEKDAYS"
            :key="day.long"
            scope="col"
            :abbr="day.long"
          >
            {{ day.short }}
          </th>
        </tr>
      </thead>
      <!-- Keyed by month so each new month slides in from the side it came from. -->
      <tbody
        :key="monthLabel"
        :class="`calendar__month calendar__month--${direction}`"
      >
        <tr
          v-for="(week, row) in weeks"
          :key="row"
        >
          <td
            v-for="(date, column) in week"
            :key="date ?? `empty-${column}`"
            :aria-selected="date ? date === selected : undefined"
          >
            <button
              v-if="date"
              type="button"
              class="calendar__day"
              :class="{
                'calendar__day--selected': date === selected,
                'calendar__day--today': date === today,
              }"
              :data-date="date"
              :tabindex="date === focused ? 0 : -1"
              :aria-label="formatDate(date)"
              :aria-current="date === today ? 'date' : undefined"
              @click="emit('pick', date)"
            >
              {{ Number(date.slice(8)) }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <footer class="calendar__footer">
      <button
        type="button"
        class="calendar__action"
        @click="emit('pick', today)"
      >
        Today
      </button>
      <button
        type="button"
        class="calendar__action"
        :disabled="!modelValue"
        @click="emit('clear')"
      >
        Clear
      </button>
      <button
        type="button"
        class="calendar__action calendar__action--close"
        @click="emit('close')"
      >
        Close
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
  /**
   * Single date calendar, following the W3C date picker dialog pattern:
   * one tab stop in the grid, arrows move by day and week, Home / End by week
   * edge, PageUp / PageDown by month (with Shift, by year), Enter picks.
   */
  import { mdiChevronLeft, mdiChevronRight } from '@mdi/js'
  import { computed, nextTick, ref, useTemplateRef } from 'vue'
  import AppIcon from '@/components/app/AppIcon.vue'
  import { addDays, addMonths, daysInMonth, monthWeeks, parseIso, todayIso, toIso, weekday } from '@/lib/calendar'
  import { formatDate } from '@/lib/format'

  const props = withDefaults(defineProps<{
    /** `YYYY-MM-DD`, or anything else for "nothing picked". */
    modelValue?: string
    minYear?: number
    maxYear?: number
  }>(), {
    modelValue: '',
    minYear: 1950,
    maxYear: new Date().getFullYear() + 20,
  })

  const emit = defineEmits<{
    pick: [date: string]
    clear: []
    close: []
  }>()

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const WEEKDAYS = [
    ['Su', 'Sunday'], ['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'],
    ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'],
  ].map(([short, long]) => ({ short: short!, long: long! }))

  const today = todayIso()
  const selected = computed(() => (parseIso(props.modelValue) ? props.modelValue : null))

  /** The day holding the grid's tab stop. The month on screen follows it. */
  const focused = ref(selected.value ?? today)
  const direction = ref<'next' | 'previous' | 'none'>('none')
  const view = computed(() => parseIso(focused.value)!)
  const weeks = computed(() => monthWeeks(view.value.year, view.value.month))
  const monthLabel = computed(() => `${MONTHS[view.value.month - 1]} ${view.value.year}`)

  /** A typed year outside the usual range still gets an option. */
  const years = computed(() => {
    const from = Math.min(props.minYear, view.value.year)
    const to = Math.max(props.maxYear, view.value.year)
    return Array.from({ length: to - from + 1 }, (_, index) => from + index)
  })

  const grid = useTemplateRef<HTMLTableElement>('grid')

  function moveTo (date: string) {
    if (!parseIso(date)) return
    if (date.slice(0, 7) !== focused.value.slice(0, 7)) direction.value = date > focused.value ? 'next' : 'previous'
    focused.value = date
  }

  function shiftMonth (months: number) {
    moveTo(addMonths(focused.value, months))
  }

  function showMonth (year: number, month: number) {
    moveTo(toIso({ year, month, day: Math.min(view.value.day, daysInMonth(year, month)) }))
  }

  async function focusDay () {
    await nextTick()
    grid.value?.querySelector<HTMLElement>(`[data-date="${focused.value}"]`)?.focus()
  }

  function onKeydown (event: KeyboardEvent) {
    const from = focused.value
    const year = event.shiftKey ? 12 : 1
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(from, -1),
      ArrowRight: () => addDays(from, 1),
      ArrowUp: () => addDays(from, -7),
      ArrowDown: () => addDays(from, 7),
      Home: () => addDays(from, -weekday(from)),
      End: () => addDays(from, 6 - weekday(from)),
      PageUp: () => addMonths(from, -year),
      PageDown: () => addMonths(from, year),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveTo(move())
    void focusDay()
  }

  defineExpose({ focusDay })
</script>

<style scoped>
.calendar {
  display: grid;
  gap: var(--app-space-3);
  padding: var(--app-space-4);
  border: var(--app-hairline);
  border-radius: var(--app-radius-xl);
  /* Opt out of the tiny screen word breaking: an "11" must not split in two. */
  overflow-wrap: normal;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-2);
}

.calendar__selects {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--app-space-1);
}

.calendar__nav,
.calendar__select,
.calendar__action,
.calendar__day {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color var(--app-duration-fast) var(--app-ease-standard),
    color var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-instant) var(--app-ease-standard);
}

.calendar__nav {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
}

.calendar__select {
  height: 36px;
  padding-inline: var(--app-space-2);
  border-radius: var(--app-radius-sm);
  font-family: var(--app-font-display);
  font-size: 1.0625rem;
  font-weight: 650;
}

/* The popup list is drawn by the OS: give it readable theme colors. */
.calendar__select option {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.calendar__grid {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  overflow: hidden;
}

.calendar__grid th {
  padding-bottom: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface-variant));
}

.calendar__grid td {
  padding: 1px;
  text-align: center;
}

.calendar__day {
  padding: 0;
  white-space: nowrap;
  width: 100%;
  max-width: 40px;
  /* Shorter rows on short screens so all six weeks stay visible. */
  height: clamp(26px, 6dvh, 40px);
  margin-inline: auto;
  border-radius: var(--app-radius-pill);
  font-family: var(--app-font-mono);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.calendar__nav:hover:not(:disabled),
.calendar__select:hover,
.calendar__action:hover:not(:disabled),
.calendar__day:hover {
  background-color: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 7%, transparent);
}

.calendar__nav:active:not(:disabled),
.calendar__day:active {
  transform: scale(0.9);
}

.calendar__day--today {
  box-shadow: inset 0 0 0 1.5px rgb(var(--v-theme-secondary));
  color: rgb(var(--v-theme-secondary));
  font-weight: 600;
}

.calendar__day--selected,
.calendar__day--selected:hover {
  background-color: rgb(var(--v-theme-accent));
  color: rgb(var(--v-theme-on-accent));
  font-weight: 600;
  animation: calendar-pick var(--app-duration-slow) var(--app-ease-spring);
}

.calendar__month--next {
  animation: calendar-from-right var(--app-duration-base) var(--app-ease-out);
}

.calendar__month--previous {
  animation: calendar-from-left var(--app-duration-base) var(--app-ease-out);
}

.calendar__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-1);
  padding-top: var(--app-space-2);
  border-top: var(--app-hairline);
}

.calendar__action {
  min-height: 36px;
  padding-inline: var(--app-space-3);
  border-radius: var(--app-radius-sm);
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--v-theme-secondary));
}

.calendar__action--close {
  margin-inline-start: auto;
  color: rgb(var(--v-theme-on-surface-variant));
}

.calendar__nav:disabled,
.calendar__action:disabled {
  opacity: 0.4;
  cursor: default;
}

@keyframes calendar-pick {
  from { transform: scale(0.6); }
}

@keyframes calendar-from-right {
  from { opacity: 0; transform: translateX(16px); }
}

@keyframes calendar-from-left {
  from { opacity: 0; transform: translateX(-16px); }
}

/* Very narrow screens: every pixel goes to the seven columns. */
@media (max-width: 239.98px) {
  .calendar {
    gap: var(--app-space-2);
    padding: var(--app-space-2) 4px;
  }

  .calendar__nav {
    width: 28px;
    height: 28px;
  }

  .calendar__header {
    gap: 0;
  }

  .calendar__select {
    height: 28px;
    padding-inline: 0;
    font-size: 0.875rem;
  }

  .calendar__grid td {
    padding: 0;
  }

  .calendar__day {
    font-size: 0.75rem;
  }

  .calendar__action {
    padding-inline: var(--app-space-2);
  }
}
</style>
