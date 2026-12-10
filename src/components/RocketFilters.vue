<!-- Search box and family select for the rocket list. The parent owns the values (v-model). -->
<template>
  <v-row dense>
    <v-col
      cols="12"
      sm="8"
    >
      <v-text-field
        v-model="search"
        label="Search by name or description"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
      />
    </v-col>
    <v-col
      cols="12"
      sm="4"
    >
      <v-select
        v-model="family"
        :items="families"
        label="Family"
        placeholder="All families"
        persistent-placeholder
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  defineProps<{
    families: string[]
  }>()

  // Clearing a Vuetify field sets it to null; keep search a string.
  const search = defineModel<string>('search', {
    required: true,
    set: value => value ?? '',
  })
  const family = defineModel<string | null>('family', { required: true })
</script>
