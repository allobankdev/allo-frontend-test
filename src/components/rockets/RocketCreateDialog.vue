<template>
  <v-dialog
    v-model="open"
    :fullscreen="fullscreen"
    :max-width="640"
    scrollable
    transition="rocket-dialog"
    content-class="rocket-dialog"
    @after-enter="focusNameIfOutside"
  >
    <v-card
      tag="form"
      class="rcd"
      :class="{ 'rcd--shake': shaking }"
      :rounded="fullscreen ? 0 : 'xl'"
      novalidate
      :aria-labelledby="ids.title"
      :aria-describedby="ids.lede"
      data-testid="rocket-create-form"
      @submit.prevent="onSubmit"
      @animationend="shaking = false"
    >
      <header class="rcd__header">
        <div class="rcd__heading">
          <p class="rcd__eyebrow">
            new entry
          </p>
          <h2
            :id="ids.title"
            class="rcd__title"
          >
            Add a rocket
          </h2>
          <p
            :id="ids.lede"
            class="rcd__lede"
          >
            It joins your list right away and stays saved on this device.
          </p>
        </div>
        <v-btn
          icon
          variant="text"
          size="small"
          class="rcd__close"
          aria-label="Close"
          @click="close"
        >
          <AppIcon
            :icon="mdiClose"
            motion="turn"
            size="20"
          />
        </v-btn>
      </header>

      <v-card-text class="rcd__body">
        <p class="rcd__required-note">
          <span
            class="rcd__required-mark"
            aria-hidden="true"
          >*</span> Required field
        </p>

        <fieldset class="rcd__group">
          <legend class="rcd__legend">
            basics
          </legend>

          <v-text-field
            :id="ids.name"
            v-model="form.name"
            label="Name"
            placeholder="Falcon 10"
            autocomplete="off"
            :counter="NAME_MAX"
            :error-messages="fieldError('name')"
            required
            @update:focused="onFocusChange('name', $event)"
          >
            <template #label>
              <RequiredLabel text="Name" />
            </template>
          </v-text-field>

          <v-textarea
            :id="ids.description"
            v-model="form.description"
            label="Description"
            placeholder="What makes it fly? A sentence or two is plenty."
            rows="3"
            auto-grow
            :counter="DESCRIPTION_MAX"
            persistent-counter
            :error-messages="fieldError('description')"
            required
            @update:focused="onFocusChange('description', $event)"
          >
            <template #label>
              <RequiredLabel text="Description" />
            </template>
          </v-textarea>
        </fieldset>

        <fieldset class="rcd__group">
          <legend class="rcd__legend">
            picture
          </legend>

          <v-text-field
            :id="ids.imageUrl"
            v-model="form.imageUrl"
            label="Image link"
            :placeholder="URL_PLACEHOLDER"
            type="url"
            inputmode="url"
            autocomplete="off"
            :hint="imageHint"
            persistent-hint
            :error-messages="fieldError('imageUrl')"
            @update:focused="onFocusChange('imageUrl', $event)"
          >
            <template #append-inner>
              <span
                class="rcd__thumb"
                :class="{ 'rcd__thumb--ready': previewState === 'loaded' }"
                aria-hidden="true"
                data-testid="image-preview"
              >
                <img
                  v-if="previewUrl && previewState !== 'error'"
                  :key="previewUrl"
                  :src="previewUrl"
                  alt=""
                  referrerpolicy="no-referrer"
                  @load="previewState = 'loaded'"
                  @error="previewState = 'error'"
                >
                <AppIcon
                  v-else
                  :icon="previewState === 'error' ? mdiImageBrokenVariant : mdiImageOutline"
                  size="18"
                  motion="pulse"
                />
              </span>
            </template>
          </v-text-field>
        </fieldset>

        <fieldset class="rcd__group">
          <legend class="rcd__legend">
            specs
          </legend>

          <div class="rcd__grid">
            <v-text-field
              :id="ids.cost"
              v-model="form.cost"
              label="Cost per launch"
              placeholder="62000000"
              inputmode="decimal"
              autocomplete="off"
              class="rcd__mono rcd__cost"
              :hint="costHint"
              persistent-hint
              :error-messages="fieldError('cost')"
              @update:focused="onFocusChange('cost', $event)"
            >
              <template #prepend-inner>
                <span class="rcd__affix">USD</span>
              </template>
            </v-text-field>

            <v-autocomplete
              :id="ids.countryCode"
              v-model="form.countryCode"
              label="Country"
              :items="countryItems"
              clearable
              auto-select-first
              :error-messages="fieldError('countryCode')"
              @update:focused="onFocusChange('countryCode', $event)"
            >
              <template #item="{ props: itemProps, item }">
                <v-list-item v-bind="itemProps">
                  <template #append>
                    <span class="rcd__code">{{ (item as CountryItem).value }}</span>
                  </template>
                </v-list-item>
              </template>
            </v-autocomplete>

            <!-- Typed as text: one look in every browser, with our own calendar beside it. -->
            <v-text-field
              :id="ids.firstFlight"
              v-model="form.firstFlight"
              label="First flight"
              placeholder="YYYY-MM-DD"
              inputmode="numeric"
              autocomplete="off"
              maxlength="10"
              class="rcd__mono rcd__date"
              :error-messages="fieldError('firstFlight')"
              @update:model-value="onDateTyped"
              @update:focused="onFocusChange('firstFlight', $event)"
            >
              <template #append-inner>
                <button
                  ref="calendarButton"
                  type="button"
                  class="rcd__calendar"
                  aria-label="Open calendar"
                  aria-haspopup="dialog"
                  @click.stop="calendarOpen = true"
                >
                  <AppIcon
                    :icon="mdiCalendarBlankOutline"
                    motion="swing"
                    size="20"
                  />
                </button>
              </template>
            </v-text-field>

            <v-combobox
              :id="ids.family"
              v-model="form.family"
              label="Family"
              :items="familyItems"
              clearable
              :hint="familyItems.length ? 'Pick one or type a new family.' : undefined"
              :error-messages="fieldError('family')"
              @update:focused="onFocusChange('family', $event)"
            />
          </div>
        </fieldset>

        <fieldset class="rcd__group rcd__group--flags">
          <legend class="rcd__legend">
            status
          </legend>

          <v-switch
            v-model="form.active"
            color="secondary"
            inset
            hide-details
            density="compact"
            label="Still flying"
          />
          <v-switch
            v-model="form.reusable"
            color="secondary"
            inset
            hide-details
            density="compact"
            label="Reusable first stage"
          />
        </fieldset>
      </v-card-text>

      <footer class="rcd__footer">
        <p
          class="rcd__status"
          aria-live="polite"
        >
          <template v-if="attempted && !validation.success">
            {{ errorCount === 1 ? 'One field needs a fix.' : `${errorCount} fields need a fix.` }}
          </template>
        </p>
        <div class="rcd__actions">
          <v-btn
            variant="text"
            @click="close"
          >
            Cancel
          </v-btn>
          <v-btn
            type="submit"
            color="primary"
            variant="flat"
            class="rcd__submit"
            :class="{ 'rcd__submit--blocked': !validation.success }"
            :aria-disabled="!validation.success"
            data-testid="rocket-create-submit"
          >
            Add rocket
          </v-btn>
        </div>
      </footer>
    </v-card>
  </v-dialog>

  <v-dialog
    v-model="calendarOpen"
    max-width="344"
    content-class="date-dialog"
    aria-label="Choose first flight date"
    @after-enter="calendar?.focusDay()"
    @after-leave="calendarButton?.focus()"
  >
    <CalendarPicker
      ref="calendar"
      :model-value="form.firstFlight"
      @pick="setDate"
      @clear="setDate('')"
      @close="calendarOpen = false"
    />
  </v-dialog>
</template>

<script setup lang="ts">
  import { mdiCalendarBlankOutline, mdiClose, mdiImageBrokenVariant, mdiImageOutline } from '@mdi/js'
  import { useMediaQuery } from '@vueuse/core'
  import { computed, nextTick, reactive, ref, useId, useTemplateRef, watch } from 'vue'
  import { useDisplay } from 'vuetify'
  import CalendarPicker from '@/components/form/CalendarPicker.vue'
  import RequiredLabel from '@/components/form/RequiredLabel.vue'
  import { useCreateRocket } from '@/features/rockets/mutations'
  import { useRocketsQuery } from '@/features/rockets/queries'
  import {
    COUNTRY_CODES,
    DESCRIPTION_MAX,
    emptyRocketForm,
    NAME_MAX,
    parseCost,
    type RocketFormField,
    validateRocketForm,
  } from '@/features/rockets/rocketInput.schema'
  import { formatTypedDate } from '@/lib/calendar'
  import { countryName, formatUsdCompact } from '@/lib/format'
  import { useReducedMotion } from '@/lib/motion'
  import AppIcon from '@/components/app/AppIcon.vue'

  interface CountryItem {
    title: string
    value: string
  }

  // In script, not the template: vue-tsc misreads "//" inside static attributes.
  const URL_PLACEHOLDER = 'https://'

  const open = defineModel<boolean>({ default: false })

  const { xs } = useDisplay()
  const shortScreen = useMediaQuery('(max-height: 500px)')
  const fullscreen = computed(() => xs.value || shortScreen.value)
  const reducedMotion = useReducedMotion()
  const { rockets } = useRocketsQuery()
  const { create } = useCreateRocket()

  const uid = useId()
  const ids = {
    title: `${uid}-title`,
    lede: `${uid}-lede`,
    name: `${uid}-name`,
    description: `${uid}-description`,
    imageUrl: `${uid}-image`,
    cost: `${uid}-cost`,
    countryCode: `${uid}-country`,
    firstFlight: `${uid}-first-flight`,
    family: `${uid}-family`,
  } as const

  /* ---------------------------------------------------------------- form */

  const form = reactive(emptyRocketForm())
  const touched = reactive(new Set<RocketFormField>())
  const attempted = ref(false)
  const shaking = ref(false)

  const existingNames = computed(() => rockets.value.map(rocket => rocket.name))
  const validation = computed(() => validateRocketForm(form, existingNames.value))
  const errorCount = computed(() => Object.keys(validation.value.errors).length)

  /** Errors appear after a field is left once, or after a submit attempt. */
  function fieldError (field: RocketFormField): string | undefined {
    if (!attempted.value && !touched.has(field)) return undefined
    return validation.value.errors[field]
  }

  function onFocusChange (field: RocketFormField, focused: boolean) {
    if (!focused && hasValue(field)) touched.add(field)
  }

  /** Leaving an empty optional field untouched should not shout at anyone. */
  function hasValue (field: RocketFormField): boolean {
    const value = form[field]
    return typeof value === 'string' ? value.trim() !== '' : value !== null
  }

  function reset () {
    Object.assign(form, emptyRocketForm())
    touched.clear()
    attempted.value = false
    shaking.value = false
  }

  /* ------------------------------------------------------------- options */

  const countryItems: CountryItem[] = COUNTRY_CODES
    .map(code => ({ value: code, title: countryName(code) }))
    .sort((a, b) => a.title.localeCompare(b.title))

  const familyItems = computed(() => {
    const families = new Set<string>()
    for (const rocket of rockets.value) if (rocket.family) families.add(rocket.family)
    return [...families].sort((a, b) => a.localeCompare(b))
  })

  /* --------------------------------------------------------------- hints */

  const costHint = computed(() => {
    const value = parseCost(form.cost)
    if (value !== null && !validation.value.errors.cost) return `About ${formatUsdCompact(value)} per launch`
    return 'Optional, in US dollars.'
  })

  const previewUrl = computed(() => {
    const value = form.imageUrl.trim()
    return value && !validation.value.errors.imageUrl ? value : null
  })
  const previewState = ref<'idle' | 'loaded' | 'error'>('idle')
  watch(previewUrl, () => {
    previewState.value = 'idle'
  })

  const imageHint = computed(() => {
    if (previewState.value === 'error') return 'Could not load a preview. The link still saves.'
    if (previewState.value === 'loaded') return 'Looks good.'
    return 'Optional. A direct link to a JPG, PNG or WebP.'
  })

  /* ------------------------------------------------------------- actions */

  /** Focus a field; the overlay may mount its content a frame or two after opening. */
  async function focusField (field: keyof typeof ids) {
    await nextTick()
    for (let attempt = 0; attempt < 10; attempt++) {
      const element = document.getElementById(ids[field])
      if (element) {
        element.focus()
        return
      }
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
  }

  const FIELD_ORDER: RocketFormField[] = ['name', 'description', 'imageUrl', 'cost', 'countryCode', 'firstFlight', 'family']

  const calendarOpen = ref(false)
  const calendar = useTemplateRef<InstanceType<typeof CalendarPicker>>('calendar')
  const calendarButton = useTemplateRef<HTMLButtonElement>('calendarButton')

  function onDateTyped (value: string) {
    form.firstFlight = formatTypedDate(value ?? '')
  }

  function setDate (date: string) {
    form.firstFlight = date
    touched.add('firstFlight')
    calendarOpen.value = false
  }

  function onSubmit () {
    attempted.value = true
    const result = validation.value
    if (!result.success) {
      if (!reducedMotion.value) {
        shaking.value = false
        // Restart the animation even when it is already running.
        void nextTick(() => {
          shaking.value = true
        })
      }
      const firstInvalid = FIELD_ORDER.find(field => result.errors[field])
      if (firstInvalid) void focusField(firstInvalid as keyof typeof ids)
      return
    }
    open.value = false
    create(result.data)
    reset()
  }

  function close () {
    open.value = false
  }

  // Fresh form every time the dialog opens.
  watch(open, value => {
    if (!value) return
    reset()
    // Focus the name right away (after the content mounts), not after the
    // enter animation, so keystrokes typed while it plays are not lost.
    void focusField('name')
  }, { immediate: true }) // the list page mounts this lazily, already open

  /** Fallback once the dialog settled, only if focus is not already in the form. */
  function focusNameIfOutside () {
    const form = document.querySelector('[data-testid="rocket-create-form"]')
    if (form && form.contains(document.activeElement)) return
    void focusField('name')
  }
</script>

<style scoped>
.rcd {
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-surface));
  border: var(--app-hairline);
}

.rcd--shake {
  animation: rcd-shake 360ms var(--app-ease-standard);
}

@keyframes rcd-shake {
  0%, 100% { transform: none; }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(2px); }
}

.rcd__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--app-space-4);
  padding: var(--app-space-5) var(--app-space-5) var(--app-space-4);
  border-bottom: var(--app-hairline);
}

.rcd__eyebrow {
  margin: 0 0 var(--app-space-1);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.02em;
  color: rgb(var(--v-theme-accent));
}

.rcd__title {
  margin: 0;
  font-family: var(--app-font-display);
  font-size: clamp(1.5rem, 1.2rem + 1vw, 1.875rem);
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.rcd__lede {
  margin: var(--app-space-2) 0 0;
  max-width: 44ch;
  font-size: 0.9375rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__close {
  margin: -6px -6px 0 0;
}

.rcd__body {
  display: grid;
  gap: var(--app-space-5);
  padding: var(--app-space-5) !important;
}

.rcd__group {
  display: grid;
  gap: var(--app-space-2);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.rcd__legend {
  display: flex;
  align-items: center;
  gap: var(--app-space-3);
  width: 100%;
  margin-bottom: var(--app-space-3);
  padding: 0;
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__legend::after {
  content: '';
  flex: 1;
  border-top: var(--app-hairline);
}

.rcd__grid {
  display: grid;
  grid-template-columns: 1fr;
  /* A taller neighbour must not stretch a field's box. */
  align-items: start;
  column-gap: var(--app-space-4);
  row-gap: var(--app-space-2);
}

@media (min-width: 600px) {
  .rcd__grid {
    grid-template-columns: 1fr 1fr;
  }
}

/* Air around the cost hint: off its own field, and clear of the field below
   (First flight's floating label rides above its box). */
.rcd__cost {
  margin-bottom: var(--app-space-4);
}

.rcd__cost :deep(.v-input__details) {
  padding-top: var(--app-space-3);
}

.rcd__group--flags {
  gap: 0;
}

.rcd__mono :deep(input) {
  font-family: var(--app-font-mono);
  font-variant-numeric: tabular-nums;
}

.rcd__required-note {
  margin: 0 0 calc(var(--app-space-3) * -1);
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__required-mark {
  color: rgb(var(--v-theme-error));
  font-weight: 700;
}

.rcd__calendar {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  margin-inline-end: -6px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: rgb(var(--v-theme-on-surface-variant));
  cursor: pointer;
}

/* The narrowest screens: the whole date has to stay readable. */
@media (max-width: 199.98px) {
  .rcd__date :deep(input) {
    padding-inline-start: var(--app-space-2);
    font-size: 0.75rem;
  }
}

.rcd__affix,
.rcd__code {
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__affix {
  padding-right: var(--app-space-1);
}

.rcd__thumb {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border: var(--app-hairline);
  border-radius: var(--app-radius-sm);
  background: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 4%, transparent);
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--app-duration-base) var(--app-ease-standard);
}

.rcd__thumb--ready img {
  opacity: 1;
}

.rcd__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-3);
  padding: var(--app-space-4) var(--app-space-5);
  border-top: var(--app-hairline);
}

.rcd__status {
  margin: 0;
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rcd__actions {
  display: flex;
  gap: var(--app-space-2);
  margin-left: auto;
}

/* Phones: equal width buttons that stack when they no longer fit side by side. */
@media (max-width: 599.98px) {
  .rcd__footer {
    padding-bottom: calc(var(--app-space-4) + env(safe-area-inset-bottom));
  }

  .rcd__actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(7.5rem, 100%), 1fr));
    width: 100%;
    margin: 0;
  }

  .rcd__actions .v-btn {
    min-width: 0;
    min-height: 44px;
  }

  .rcd__status:empty {
    display: none;
  }
}

/* Very narrow or short screens: shrink the frame so the fields keep their room. */
@media (max-width: 239.98px), (max-height: 500px) {
  .rcd__header,
  .rcd__footer {
    padding: var(--app-space-2) var(--app-space-3);
  }

  .rcd__body {
    padding: var(--app-space-3) !important;
  }

  .rcd__eyebrow {
    display: none;
  }

  /* Still read out: the dialog is described by it. */
  .rcd__lede {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .rcd__title {
    font-size: 1.125rem;
  }
}

.rcd__submit {
  transition:
    opacity var(--app-duration-fast) var(--app-ease-standard),
    transform var(--app-duration-instant) var(--app-ease-standard);
}

.rcd__submit:active {
  transform: scale(0.97);
}

.rcd__submit--blocked {
  opacity: 0.72;
}
</style>

<style>
/* Teleported overlay content: these classes are not reachable from scoped styles. */
@media (max-width: 399.98px) {
  .v-dialog > .v-overlay__content.date-dialog {
    width: calc(100% - 16px);
    max-width: 344px;
    margin: 8px;
  }
}

.rocket-dialog-enter-active {
  transition:
    opacity var(--app-duration-base) var(--app-ease-out),
    transform var(--app-duration-slow) var(--app-ease-spring);
}

.rocket-dialog-leave-active {
  transition:
    opacity var(--app-duration-fast) var(--app-ease-in),
    transform var(--app-duration-fast) var(--app-ease-in);
}

.rocket-dialog-enter-from,
.rocket-dialog-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}
</style>
