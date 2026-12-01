<template>
  <v-dialog
    v-model="open"
    max-width="560"
    scrollable
  >
    <v-card>
      <v-card-title class="pt-4">
        Add a rocket
      </v-card-title>
      <v-card-subtitle class="text-wrap">
        Only the name is required. The rocket lives in this session and disappears on reload.
      </v-card-subtitle>

      <v-card-text>
        <v-form
          id="add-rocket-form"
          ref="form"
          @submit.prevent="onSubmit"
        >
          <v-text-field
            v-model="fields.name"
            :counter="FIELD_LIMITS.name"
            label="Name *"
            :rules="rules.name"
          />
          <v-textarea
            v-model="fields.description"
            :counter="FIELD_LIMITS.description"
            label="Description"
            rows="3"
            :rules="rules.description"
          />
          <v-text-field
            v-model="fields.imageUrl"
            hint="Link to an image, for example https://..."
            label="Image URL"
            :rules="rules.imageUrl"
          />
          <v-text-field
            v-model="fields.cost"
            label="Cost per launch (USD)"
            min="0"
            :rules="rules.cost"
            step="any"
            type="number"
          />
          <v-text-field
            v-model="fields.country"
            label="Country"
            :rules="rules.country"
          />
          <v-text-field
            v-model="fields.firstFlight"
            label="First flight"
            :rules="rules.firstFlight"
            type="date"
          />
        </v-form>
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
          form="add-rocket-form"
          type="submit"
          variant="flat"
        >
          Add rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  import type { VForm } from 'vuetify/components'
  import { FIELD_LIMITS, useAddRocketForm } from '../composables/useAddRocketForm'
  import type { NewRocketInput } from '../types'

  const open = defineModel<boolean>({ required: true })
  const emit = defineEmits<{ submit: [input: NewRocketInput] }>()

  const form = ref<InstanceType<typeof VForm> | null>(null)
  const { fields, rules, reset, toInput } = useAddRocketForm()

  // Start every opening with an empty, unvalidated form.
  watch(open, isOpen => {
    if (isOpen) {
      reset()
      form.value?.resetValidation()
    }
  })

  async function onSubmit (): Promise<void> {
    const result = await form.value?.validate()
    if (!result?.valid) {
      return
    }
    emit('submit', toInput())
    open.value = false
  }
</script>
