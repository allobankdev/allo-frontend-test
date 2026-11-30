<template>
  <v-dialog
    v-model="open"
    max-width="520"
  >
    <v-card title="Add a rocket">
      <v-card-text>
        <v-form
          ref="formRef"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.name"
            label="Name *"
            :rules="[required]"
          />
          <v-textarea
            v-model="form.description"
            label="Description"
            rows="3"
          />
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
          />
          <v-text-field
            v-model.number="form.launchCost"
            label="Cost per launch (USD)"
            type="number"
            min="0"
          />
          <v-text-field
            v-model="form.country"
            label="Country code (e.g. USA)"
          />
          <v-text-field
            v-model="form.firstFlight"
            label="First flight"
            type="date"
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
          variant="flat"
          @click="submit"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { NewRocketInput } from '@/types/rocket'

const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ save: [input: NewRocketInput] }>()

const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

function emptyForm() {
  return {
    name: '',
    description: '',
    imageUrl: '',
    launchCost: null as number | null,
    country: '',
    firstFlight: '',
  }
}

const form = reactive(emptyForm())

watch(open, (isOpen) => {
  if (isOpen) Object.assign(form, emptyForm())
})

const required = (value: string) => !!value?.trim() || 'Name is required'

async function submit() {
  const result = await formRef.value?.validate()
  if (!result?.valid) return
  emit('save', { ...form })
  open.value = false
}
</script>