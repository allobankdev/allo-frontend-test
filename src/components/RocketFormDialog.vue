<template>
  <v-dialog
    v-model="open"
    max-width="560"
    @after-leave="resetForm"
  >
    <v-card
      rounded="lg"
      title="Add rocket"
    >
      <v-form
        ref="form"
        @submit.prevent="submit"
      >
        <v-card-text class="d-flex flex-column ga-2">
          <v-text-field
            v-model="values.name"
            autofocus
            label="Name *"
            :rules="rules.name"
            variant="outlined"
          />
          <v-textarea
            v-model="values.description"
            auto-grow
            label="Description"
            rows="3"
            :rules="rules.description"
            variant="outlined"
          />
          <v-text-field
            v-model="values.imageUrl"
            label="Image URL"
            placeholder="https://"
            :rules="rules.imageUrl"
            type="url"
            variant="outlined"
          />
          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="values.costPerLaunch"
                label="Cost per launch (USD)"
                min="0"
                prefix="$"
                :rules="rules.costPerLaunch"
                type="number"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="values.country"
                label="Country"
                :rules="rules.country"
                variant="outlined"
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="values.firstFlight"
            label="First flight"
            :rules="rules.firstFlight"
            type="date"
            variant="outlined"
          />
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn
            variant="text"
            @click="open = false"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            type="submit"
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
  import { reactive, useTemplateRef } from 'vue'
  import { toRocketDraft } from '@/mappers/rocket'
  import { maxLength, optionalDate, optionalNonNegativeNumber, optionalUrl, required } from '@/utils/validation'
  import type { VForm } from 'vuetify/components'
  import type { RocketDraft, RocketFormValues } from '@/types/rocket'

  const open = defineModel<boolean>({ required: true })

  const emit = defineEmits<{
    submit: [draft: RocketDraft]
  }>()

  const form = useTemplateRef<InstanceType<typeof VForm>>('form')

  const rules = {
    name: [required('Name is required.'), maxLength(100)],
    description: [maxLength(1000)],
    imageUrl: [optionalUrl, maxLength(2048)],
    costPerLaunch: [optionalNonNegativeNumber],
    country: [maxLength(60)],
    firstFlight: [optionalDate],
  }

  function createEmptyValues (): RocketFormValues {
    return {
      name: '',
      description: '',
      imageUrl: '',
      costPerLaunch: '',
      country: '',
      firstFlight: '',
    }
  }

  const values = reactive<RocketFormValues>(createEmptyValues())

  function resetForm () {
    Object.assign(values, createEmptyValues())
    form.value?.resetValidation()
  }

  async function submit () {
    const result = await form.value?.validate()

    if (!result?.valid) {
      return
    }

    emit('submit', toRocketDraft(values))
    open.value = false
  }
</script>
