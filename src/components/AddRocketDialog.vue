<!--
  "Add rocket" button and form dialog. Emits `save` with the new rocket;
  the parent decides what to do with it.
-->
<template>
  <v-dialog
    v-model="open"
    max-width="640"
    scrollable
  >
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        color="primary"
        prepend-icon="mdi-plus"
      >
        Add rocket
      </v-btn>
    </template>

    <v-card title="Add a rocket">
      <v-card-text>
        <v-form
          ref="formRef"
          @submit.prevent="save"
        >
          <v-text-field
            v-model="form.name"
            label="Name *"
            :rules="[rules.required]"
            autofocus
          />
          <v-combobox
            v-model="form.family"
            :items="families"
            label="Family"
          />
          <v-textarea
            v-model="form.description"
            label="Description *"
            :rules="[rules.required]"
            rows="3"
            auto-grow
          />
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            placeholder="https://"
            :rules="[rules.imageUrl]"
          />
          <v-row>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.costPerLaunch"
                label="Cost per launch (USD)"
                type="number"
                min="0"
                :rules="[rules.cost]"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country"
                placeholder="USA"
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="form.firstFlight"
            label="First flight"
            type="date"
          />
          <!-- Lets Enter in a field submit the form. -->
          <button
            type="submit"
            hidden
          />
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          @click="open = false"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          @click="save"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  import type { VForm } from 'vuetify/components'
  import { emptyRocketForm, rules, toNewRocket } from '@/utils/rocketForm'
  import type { NewRocket } from '@/types/rocket'

  defineProps<{
    /** Existing families to suggest; the user can also type a new one. */
    families: string[]
  }>()

  const emit = defineEmits<{
    save: [rocket: NewRocket]
  }>()

  const open = ref(false)
  const form = ref(emptyRocketForm())
  const formRef = ref<VForm>()

  // Start with an empty form every time the dialog opens.
  watch(open, isOpen => {
    if (isOpen) {
      form.value = emptyRocketForm()
    }
  })

  async function save () {
    const result = await formRef.value?.validate()
    if (!result?.valid) {
      return
    }
    emit('save', toNewRocket(form.value))
    open.value = false
  }
</script>
