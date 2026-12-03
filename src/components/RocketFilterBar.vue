<template>
  <v-card
    border
    class="mb-6 pa-4"
    elevation="0"
    rounded="lg"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="6"
      >
        <v-text-field
          clearable
          density="comfortable"
          hide-details
          label="Search rockets by name, description, or country"
          :model-value="searchQuery"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @click:clear="emit('update:searchQuery', '')"
          @update:model-value="emit('update:searchQuery', $event ?? '')"
        />
      </v-col>

      <v-col
        class="d-flex align-center flex-wrap ga-2"
        cols="12"
        md="4"
      >
        <v-chip-group
          mandatory
          :model-value="statusFilter"
          selected-class="text-primary"
          @update:model-value="emit('update:statusFilter', $event)"
        >
          <v-chip
            filter
            value="all"
            variant="outlined"
          >
            All
          </v-chip>
          <v-chip
            filter
            value="active"
            variant="outlined"
          >
            Active
          </v-chip>
          <v-chip
            filter
            value="retired"
            variant="outlined"
          >
            Retired
          </v-chip>
        </v-chip-group>
      </v-col>

      <v-col
        class="d-flex justify-md-end"
        cols="12"
        md="2"
      >
        <v-btn
          block
          color="primary"
          prepend-icon="mdi-plus"
          @click="emit('add-rocket')"
        >
          Add Rocket
        </v-btn>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts" setup>
  import type { StatusFilter } from '@/types/rocket'

  defineProps<{
    searchQuery: string
    statusFilter: StatusFilter
  }>()

  const emit = defineEmits<{
    'update:searchQuery': [value: string]
    'update:statusFilter': [value: StatusFilter]
    'add-rocket': []
  }>()
</script>
