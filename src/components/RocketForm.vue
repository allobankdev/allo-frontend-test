<template>
  <v-dialog
    v-model="open"
    :fullscreen="mobile"
    max-width="520"
    scrollable
  >
    <v-card title="Add rocket">
      <v-card-text>
        <v-form
          id="rocket-form"
          ref="form"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="fields.name"
            label="Name"
            required
            :rules="[required]"
          />
          <v-textarea
            v-model="fields.description"
            label="Description"
            rows="3"
          />
          <v-text-field
            v-model="fields.imageUrl"
            label="Image URL"
            :rules="[validUrl]"
          />
          <v-text-field
            v-model.number="fields.launchCost"
            label="Cost per launch (USD)"
            min="0"
            type="number"
          />
          <v-text-field
            v-model="fields.country"
            label="Country"
          />
          <v-text-field
            v-model="fields.maidenFlight"
            label="First flight"
            type="date"
          />
          <v-select
            v-model="fields.active"
            :items="statusItems"
            label="Status"
          />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="open = false">
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          form="rocket-form"
          type="submit"
          variant="flat"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue'
  import { useDisplay } from 'vuetify'
  import type { RocketInput } from '@/types/rocket'

  type Fields = Omit<RocketInput, 'launchCost'> & { launchCost: number | string }
  const statusItems = [
    { title: 'Unknown', value: null },
    { title: 'Active', value: true },
    { title: 'Retired', value: false },
  ]

  const { mobile } = useDisplay()

  const open = defineModel<boolean>({ required: true })
  const emit = defineEmits<{ submit: [input: RocketInput] }>()

  const form = ref<{ validate: () => Promise<{ valid: boolean }>, reset: () => void } | null>(null)

  const emptyFields = (): Fields => ({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    country: '',
    maidenFlight: '',
    active: null,
  })
  const fields = reactive<Fields>(emptyFields())

  const required = (value: string) => !!value?.trim() || 'Required'
  const validUrl = (value: string) => {
    if (!value) {
      return true
    }
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol) || 'Must be an http(s) URL'
    } catch {
      return 'Must be a valid URL'
    }
  }

  watch(open, isOpen => {
    if (isOpen) {
      Object.assign(fields, emptyFields())
      form.value?.reset()
    }
  })

  async function submit () {
    const { valid } = (await form.value?.validate()) ?? { valid: false }
    if (!valid) {
      return
    }
    const cost = fields.launchCost === '' ? null : Number(fields.launchCost)
    emit('submit', { ...fields, launchCost: Number.isFinite(cost) ? cost : null })
    open.value = false
  }
</script>
