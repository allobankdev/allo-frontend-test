<template>
  <v-dialog v-model="open" :fullscreen="smAndDown" max-width="640" persistent scrollable>
    <v-card>
      <v-card-title class="pt-4 px-6">Add a rocket</v-card-title>
      <v-card-subtitle class="px-6 text-wrap">
        The API is read-only, so the rocket is saved in this browser only.
      </v-card-subtitle>

      <v-card-text class="px-6">
        <v-form ref="form" @submit.prevent="submit">
          <v-text-field
            v-model="draft.name"
            :counter="NAME_MAX_LENGTH"
            label="Name *"
            :rules="nameRules"
            autofocus
          />
          <v-textarea
            v-model="draft.description"
            auto-grow
            :counter="DESCRIPTION_MAX_LENGTH"
            label="Description"
            rows="3"
            :rules="descriptionRules"
          />
          <v-text-field
            v-model="draft.imageUrl"
            hint="An http or https link to a picture"
            label="Image URL"
            placeholder="https://example.com/rocket.jpg"
            :rules="[imageUrl]"
            type="url"
          />
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="draft.costPerLaunch"
                label="Cost per launch"
                min="0"
                prefix="$"
                :rules="[cost]"
                type="number"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="draft.countryCode"
                label="Country code"
                maxlength="3"
                placeholder="USA"
                :rules="[countryCode]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="draft.firstFlight"
                label="First flight"
                :rules="[flightDate]"
                type="date"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-combobox v-model="draft.family" :items="families" label="Family" />
            </v-col>
          </v-row>
          <v-switch v-model="draft.active" color="primary" inset label="Active rocket" />
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-4">
        <v-spacer />
        <v-btn variant="text" @click="open = false">Cancel</v-btn>
        <v-btn color="primary" variant="flat" @click="submit">Add rocket</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
/**
 * RocketFormDialog is the "Add a rocket" form. It validates every field and emits
 * the clean values on submit. It fills the screen on phones. Cancel keeps the draft, so closing by mistake loses nothing;
 * the form only resets after a successful submit.
 *
 * @example
 * <RocketFormDialog v-model="isOpen" :existing-names="names" :families="families" @submit="store.addRocket" />
 */
import { ref, useTemplateRef } from 'vue'
import { useDisplay } from 'vuetify'
import type { NewRocketInput } from '@/types/rocket'
import { emptyDraft, toNewRocketInput, type RocketDraft } from '@/utils/rocketDraft'
import {
  cost,
  countryCode,
  DESCRIPTION_MAX_LENGTH,
  flightDate,
  imageUrl,
  maxLength,
  NAME_MAX_LENGTH,
  required,
  uniqueName,
} from '@/utils/rocketValidation'

const props = defineProps<{
  existingNames: string[]
  families: string[]
}>()

const emit = defineEmits<{ submit: [input: NewRocketInput] }>()

const open = defineModel<boolean>({ required: true })
const { smAndDown } = useDisplay()
const form = useTemplateRef('form')
const draft = ref<RocketDraft>(emptyDraft())

const nameRules = [
  required('Name'),
  maxLength('Name', NAME_MAX_LENGTH),
  uniqueName(() => props.existingNames),
]
const descriptionRules = [maxLength('Description', DESCRIPTION_MAX_LENGTH)]

function focusFirstError(id: string | number | undefined): void {
  if (id === undefined) return
  const field = document.getElementById(String(id))
  field?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  field?.focus({ preventScroll: true })
}

async function submit(): Promise<void> {
  const result = await form.value?.validate()
  if (!result?.valid) {
    focusFirstError(result?.errors[0]?.id)
    return
  }

  emit('submit', toNewRocketInput(draft.value))
  draft.value = emptyDraft()
  form.value?.resetValidation()
  open.value = false
}
</script>
