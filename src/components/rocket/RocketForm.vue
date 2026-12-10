<template>
  <v-dialog
    v-model="open"
    max-width="560"
    scrollable
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center px-6 py-4">
        <v-icon
          class="mr-2"
          icon="mdi-rocket-launch"
        />
        Add a new rocket
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-6">
        <v-form
          id="add-rocket-form"
          ref="formRef"
          @submit.prevent="onSubmit"
        >
          <label
            class="field-label"
            for="rocket-name"
          >
            Name <span class="text-error">*</span>
          </label>
          <v-text-field
            id="rocket-name"
            v-model="form.name"
            class="mb-2"
            placeholder="e.g. Falcon 9"
            :rules="[rules.required]"
            variant="outlined"
          />

          <label
            class="field-label"
            for="rocket-description"
          >
            Description
          </label>
          <v-textarea
            id="rocket-description"
            v-model="form.description"
            auto-grow
            class="mb-2"
            placeholder="A short description of the rocket"
            rows="3"
            variant="outlined"
          />

          <label
            class="field-label"
            for="rocket-image-url"
          >
            Image URL
          </label>
          <v-text-field
            id="rocket-image-url"
            v-model="form.imageUrl"
            class="mb-2"
            placeholder="https://..."
            :rules="[rules.url]"
            variant="outlined"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <label
                class="field-label"
                for="rocket-launch-cost"
              >
                Cost per Launch (USD)
              </label>
              <v-text-field
                id="rocket-launch-cost"
                v-model="form.launchCost"
                min="0"
                placeholder="0"
                prefix="$"
                :rules="[rules.nonNegativeNumber]"
                type="number"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <label
                class="field-label"
                for="rocket-country"
              >
                Country Code
              </label>
              <v-text-field
                id="rocket-country"
                v-model="form.country"
                maxlength="3"
                placeholder="USA"
                variant="outlined"
              />
            </v-col>
          </v-row>

          <label
            class="field-label"
            for="rocket-first-flight"
          >
            First Flight
          </label>
          <v-text-field
            id="rocket-first-flight"
            v-model="form.firstFlight"
            append-inner-icon="mdi-calendar"
            class="date-field"
            :max="todayIso()"
            :rules="[rules.notInFuture]"
            type="date"
            variant="outlined"
            @click:append-inner="openDatePicker"
          />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-6 py-4">
        <v-spacer />
        <v-btn
          variant="text"
          @click="open = false"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          form="add-rocket-form"
          type="submit"
          variant="flat"
        >
          Add Rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue'
  import type { VForm } from 'vuetify/components'
  import type { NewRocketInput } from '@/types/rocket'

  const open = defineModel<boolean>({ default: false })
  const emit = defineEmits<{ submit: [rocket: NewRocketInput]}>()

  const formRef = ref<VForm | null>(null)

  const emptyForm = () => ({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '' as string | number,
    country: '',
    firstFlight: '',
  })

  const form = reactive(emptyForm())

  const rules = {
    required: (value: string) => Boolean(value?.trim()) || 'Name is required',
    url: (value: string) => {
      if (!value?.trim()) return true
      try {
        const { protocol } = new URL(value.trim())
        return ['http:', 'https:' ].includes(protocol) || 'URL must start with http:// or https://'
      } catch {
        return 'Please enter a valid URL'
      }
    },
    nonNegativeNumber: (value: string | number) =>
      value === '' || value === null || Number(value) >= 0 || 'Cost must be 0 or more',
    notInFuture: (value: string) => {
      if (!value) return true
      const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(value)
      if (!match) return 'Please enter a valid date'
      const [ , year, month, day ] = match.map(Number)
      const date = new Date(year!, month! - 1, day!)
      if (Number.isNaN(date.getTime())) return 'Please enter a valid date'
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return date <= today || 'First flight cannot be later than today'
    },
  }

  function todayIso (): string {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  }

  watch(open, isOpen => {
    if(!isOpen) return
    Object.assign(form, emptyForm())
    formRef.value?.resetValidation()
  })

  function openDatePicker () {
    const input = document.getElementById('rocket-first-flight') as HTMLInputElement | null
    if (!input) return
    input.focus()
    // showPicker is missing in older browsers; focusing the input is the fallback.
    input.showPicker?.()
  }

  const optional = (value: string) => value.trim() || null

  async function onSubmit () {
    const { valid } = await formRef.value!.validate()
    if (!valid) return

    emit('submit', {
      name: form.name.trim(),
      description: optional(form.description),
      imageUrl: optional(form.imageUrl),
      launchCost: form.launchCost === '' || form.launchCost === null ? null : Number(form.launchCost),
      country: optional(form.country)?.toUpperCase() ?? null,
      firstFlight: optional(form.firstFlight),
    })
    open.value = false
  }

</script>
<style scoped>
.field-label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Hide the browser's own calendar icon; the Vuetify icon on the right opens the picker instead. */
.date-field :deep(input[type='date']::-webkit-calendar-picker-indicator) {
  display: none;
}
</style>
