<template>
  <v-dialog
    v-model="isOpen"
    max-width="640"
    scrollable
  >
    <v-card title="Add new rocket">
      <v-form
        ref="formRef"
        @submit.prevent="submit"
      >
        <v-card-text>
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                label="Name *"
                :rules="[rules.required]"
                variant="outlined"
                autofocus
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Description"
                variant="outlined"
                rows="3"
                auto-grow
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.imageUrl"
                label="Image URL"
                placeholder="https://..."
                :rules="[rules.url]"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                label="Cost per launch (USD)"
                type="number"
                min="0"
                :rules="[rules.positiveNumber]"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.countryCode"
                label="Country code"
                placeholder="USA"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.firstFlight"
                label="First flight"
                type="date"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.family"
                label="Family"
                placeholder="Falcon"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="6"
            >
              <v-checkbox
                v-model="form.active"
                label="Active"
                hide-details
              />
            </v-col>
            <v-col
              cols="6"
            >
              <v-checkbox
                v-model="form.reusable"
                label="Reusable"
                hide-details
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="isOpen = false"
          >
            Cancel
          </v-btn>
          <v-btn
            type="submit"
            color="primary"
            variant="flat"
          >
            Add rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  import type { NewRocketInput } from '@/types/rocket'

  interface FormState {
    name: string
    description: string
    imageUrl: string
    launchCost: string
    countryCode: string
    firstFlight: string
    family: string
    active: boolean
    reusable: boolean
  }

  const emit = defineEmits<{
    submit: [rocket: NewRocketInput]
  }>()

  const isOpen = defineModel<boolean>({ default: false })

  const createEmptyForm = (): FormState => ({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    countryCode: '',
    firstFlight: '',
    family: '',
    active: true,
    reusable: false,
  })

  const form = ref<FormState>(createEmptyForm())
  const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

  const rules = {
    required: (value: string) => Boolean(value?.trim()) || 'This field is required',
    url: (value: string) => {
      if (!value) return true
      try {
        const url = new URL(value)
        return ['http:', 'https:'].includes(url.protocol) || 'URL must start with http(s)://'
      } catch {
        return 'Please enter a valid URL'
      }
    },
    positiveNumber: (value: string) =>
      value === '' || value === null || Number(value) >= 0 || 'Must be a positive number',
  }

  // Start from a clean form every time the dialog is opened.
  watch(isOpen, open => {
    if (open) form.value = createEmptyForm()
  })

  const emptyToNull = (value: string): string | null => value.trim() || null

  async function submit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) return

    const { value } = form
    emit('submit', {
      name: value.name.trim(),
      description: emptyToNull(value.description),
      imageUrl: emptyToNull(value.imageUrl),
      launchCost: value.launchCost === '' || value.launchCost === null ? null : Number(value.launchCost),
      countryCode: emptyToNull(value.countryCode)?.toUpperCase() ?? null,
      firstFlight: emptyToNull(value.firstFlight),
      family: emptyToNull(value.family),
      active: value.active,
      reusable: value.reusable,
    })
    isOpen.value = false
  }
</script>
