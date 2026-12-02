<!--
  AddRocketDialog.vue

  Form for adding a rocket to the running app. The API is read-only, so the
  dialog reports the new rocket to its parent and never posts anywhere.

  Every field is optional, including the name. A rocket saved with fields left
  blank is exactly the sparse record the list and detail screens must handle,
  so the form can produce one.
-->

<template>
  <v-dialog
    content-class="add-dialog"
    max-width="600"
    :model-value="modelValue"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card class="add-card">
      <v-card-title class="text-h6 font-weight-bold add-card__title pt-5 pb-3">
        Add rocket
      </v-card-title>

      <!--
        `scrollable` moves the overflow into this element, and Vuetify draws
        the dividers above and below it only once it actually scrolls.
      -->
      <v-card-text class="add-card__body py-2">
        <!--
          One gap governs every space between fields, including the pair, so
          nothing depends on a per-field margin that can drift out of step.
        -->
        <v-form
          ref="formRef"
          class="form-stack"
          validate-on="submit"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.name"
            hide-details="auto"
            label="Name"
            placeholder="Falcon 9"
          />

          <v-textarea
            v-model="form.description"
            auto-grow
            hide-details="auto"
            label="Description"
            :max-rows="8"
            rows="3"
          />

          <v-text-field
            v-model="form.imageUrl"
            hide-details="auto"
            label="Image URL"
            placeholder="https://…"
            :rules="urlRules"
          />

          <!-- Side by side while there is room, stacked once there is not. -->
          <div class="field-pair">
            <v-text-field
              v-model="form.launchCost"
              hide-details="auto"
              label="Cost per launch (USD)"
              placeholder="52000000"
              :rules="costRules"
              type="number"
            />

            <v-select
              v-model="form.country"
              clearable
              hide-details="auto"
              item-title="name"
              item-value="code"
              :items="COUNTRY_OPTIONS"
              label="Country"
            />
          </div>

          <!--
            The native date input brings the browser's own `dd/mm/yyyy` styling,
            which ignores the theme and only opens from its small icon. Vuetify's
            picker matches every other control here and opens from the whole field.
          -->
          <v-menu
            v-model="isDateMenuOpen"
            :close-on-content-click="false"
          >
            <template #activator="{ props: activatorProps }">
              <v-text-field
                v-bind="activatorProps"
                append-inner-icon="mdi-calendar"
                class="date-field"
                hide-details="auto"
                label="First flight"
                :model-value="displayDate"
                placeholder="Select a date"
                readonly
              />
            </template>

            <v-date-picker
              color="accent"
              hide-header
              :model-value="pickedDate"
              @update:model-value="setDate"
            />
          </v-menu>
        </v-form>
      </v-card-text>

      <!--
        No divider here: `scrollable` makes Vuetify draw one above the actions
        only while the content above is actually scrolling.
      -->
      <v-card-actions class="add-card__actions pt-3 pb-5">
        <v-spacer />

        <v-btn
          variant="text"
          @click="close"
        >
          Cancel
        </v-btn>

        <v-btn
          class="text-on-accent"
          color="accent"
          variant="flat"
          @click="submit"
        >
          Add rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { computed, reactive, ref, watch } from 'vue'
  import { COUNTRY_OPTIONS } from '@/constants/countries'
  import type { Rocket } from '@/types/rocket'
  import { formatDate } from '@/utils/format'

  const props = defineProps<{ modelValue: boolean }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    submit: [rocket: Omit<Rocket, 'id'>]
  }>()

  /** Every field is a string here; the form owns raw input, not domain types. */
  function emptyForm () {
    return {
      name: '',
      description: '',
      imageUrl: '',
      launchCost: '',
      country: null as string | null,
      maidenFlight: '',
    }
  }

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
  const form = reactive(emptyForm())

  // Nothing is required, so the rules only reject input that is actually
  // malformed — never input that is simply absent.
  const costRules = [
    (value: string) => !value || Number(value) >= 0 || 'Cost cannot be negative',
  ]

  const urlRules = [
    (value: string) => !value || /^https?:\/\/\S+$/.test(value.trim()) || 'Enter a valid URL',
  ]

  /** Blank optional inputs become `null`, matching how absent API fields are modelled. */
  function optional (value: string | null): string | null {
    const trimmed = value?.trim()
    return trimmed ? trimmed : null
  }

  const isDateMenuOpen = ref(false)

  /** The picker works in `Date`; the form keeps the API's `YYYY-MM-DD` string. */
  const pickedDate = computed(() => {
    if (!form.maidenFlight) return null
    // The `T00:00:00` suffix parses as local midnight, so the calendar never
    // lands on the previous day in a negative-offset timezone.
    const date = new Date(`${form.maidenFlight}T00:00:00`)
    return Number.isNaN(date.getTime()) ? null : date
  })

  /** Shown in the field in the same long form as the detail screen. */
  const displayDate = computed(() => formatDate(form.maidenFlight || null) ?? '')

  function setDate (value: unknown) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      // Built from the local parts rather than `toISOString`, which would shift
      // the date across the UTC boundary.
      const month = String(value.getMonth() + 1).padStart(2, '0')
      const day = String(value.getDate()).padStart(2, '0')
      form.maidenFlight = `${value.getFullYear()}-${month}-${day}`
    }

    isDateMenuOpen.value = false
  }

  async function submit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) return

    const cost = Number(form.launchCost)

    emit('submit', {
      // The list needs something to show, so an unnamed rocket gets a label
      // rather than an empty heading.
      name: optional(form.name) ?? 'Unnamed rocket',
      description: optional(form.description),
      imageUrl: optional(form.imageUrl),
      launchCost: form.launchCost.trim() && Number.isFinite(cost) ? cost : null,
      country: optional(form.country),
      maidenFlight: optional(form.maidenFlight),
    })

    close()
  }

  function close () {
    emit('update:modelValue', false)
  }

  // Reset once the dialog is fully closed, so the next open starts clean
  // without the fields visibly clearing mid-animation.
  watch(() => props.modelValue, isOpen => {
    if (!isOpen) Object.assign(form, emptyForm())
  })
</script>

<style>
/*
 * Not scoped: `content-class` lands on the overlay element, which Vuetify
 * renders outside this component's tree.
 *
 * Vuetify reserves a 24px margin on every side of a dialog. On a narrow phone
 * that is 48px of the screen spent on nothing, which is what squeezed the
 * form. Below `sm` it is cut to 8px.
 */
@media (max-width: 599px) {
  .add-dialog.v-overlay__content {
    width: calc(100% - 16px);
    max-width: calc(100% - 16px);
    margin: 8px;
  }
}

/*
 * One horizontal inset for the title, the fields and the actions, so the
 * three stay on a common edge. It tightens on a small screen to give the
 * fields more room.
 *
 * The full chain is spelled out because Vuetify pads the dialog's body
 * through `.v-dialog > .v-overlay__content > .v-card > .v-card-text`. A
 * scoped class cannot reach that weight, which is what left the fields at
 * 24px while the title and the actions moved.
 */
.v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__title,
.v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__body,
.v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__actions {
  padding-inline: 24px;
}

@media (max-width: 599px) {
  .v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__title,
  .v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__body,
  .v-dialog > .add-dialog.v-overlay__content > .v-card > .add-card__actions {
    padding-inline: 12px;
  }
}
</style>

<style scoped>
/*
 * The same pattern the detail screen carries, down the left edge. It sits in
 * a pseudo-element rather than on the card itself, so its opacity can be
 * lowered without fading the form on top of it, and it is inverted because
 * the artwork is near-white shapes drawn for a dark surface.
 */
.add-card::before {
  content: '';
  position: absolute;
  /* The lower-left quarter: it starts halfway down and runs halfway across. */
  inset: 50% auto 0 0;
  width: 50%;
  background-image: url('@/assets/grafic-milestone.png');
  background-position: left bottom;
  background-repeat: no-repeat;
  /* `contain` keeps the whole motif in frame; `cover` would crop it to a
     flat patch at this size. */
  background-size: contain;
  filter: invert(1);
  opacity: 0.7;
  pointer-events: none;
  /* Behind the form, but still above the card's own background. */
  z-index: 0;
}

/*
 * Vuetify stacks the card's sections in the normal flow, so they need an
 * explicit layer to stay above the artwork.
 */
.add-card > * {
  position: relative;
  z-index: 1;
}

/*
 * One gap for the whole form. Vuetify's own grid adds negative margins that
 * pull the paired fields past the edge the other fields sit on, which is what
 * made the row look wider than the rest.
 */
.form-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-pair {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* Both halves share the row evenly and stack below ~240px each. */
.field-pair > * {
  flex: 1 1 200px;
  min-width: 0;
}

/*
 * Vuetify indents the last button in a card's actions. The form edge is the
 * reference here, so that indent is removed.
 */
.add-card :deep(.v-card-actions .v-btn:last-child) {
  margin-inline-end: 0;
}

/* The field opens a picker rather than accepting typing, so it reads as a button. */
.date-field :deep(input) {
  cursor: pointer;
}
</style>

