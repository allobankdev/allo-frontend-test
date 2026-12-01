<template>
  <article>
    <v-row>
      <v-col
        cols="12"
        md="6"
      >
        <RocketImage
          :alt="rocket.name"
          :aspect-ratio="4 / 3"
          :src="rocket.imageUrl"
        />
      </v-col>

      <v-col
        cols="12"
        md="6"
      >
        <div class="d-flex flex-wrap ga-2 mb-3">
          <v-chip
            label
            size="small"
          >
            {{ rocket.family }}
          </v-chip>
          <v-chip
            :color="rocket.active ? 'success' : undefined"
            label
            size="small"
          >
            {{ rocket.active ? 'Active' : 'Retired' }}
          </v-chip>
          <v-chip
            v-if="rocket.isUserAdded"
            color="secondary"
            label
            size="small"
          >
            Added by you
          </v-chip>
        </div>

        <h1 class="text-h4 text-md-h3 mb-4">
          {{ rocket.name }}
        </h1>

        <p class="text-body-1 text-medium-emphasis mb-6">
          {{ rocket.description }}
        </p>

        <dl class="specs">
          <div class="spec">
            <dt>Cost per launch</dt>
            <dd>{{ rocket.costPerLaunch }}</dd>
          </div>
          <div class="spec">
            <dt>Country</dt>
            <dd>{{ rocket.country }}</dd>
          </div>
          <div class="spec">
            <dt>First flight</dt>
            <dd>{{ rocket.firstFlight }}</dd>
          </div>
        </dl>
      </v-col>
    </v-row>
  </article>
</template>

<script lang="ts" setup>
  import type { Rocket } from '../types'
  import RocketImage from './RocketImage.vue'

  defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.specs {
  display: grid;
  gap: 1px;
  margin: 0;
  overflow: hidden;
  border: 1px solid rgb(var(--v-theme-surface-variant));
  border-radius: 12px;
  background: rgb(var(--v-theme-surface-variant));
}

.spec {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 16px;
  padding: 14px 16px;
  background: rgb(var(--v-theme-surface));
}

dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

dd {
  margin: 0;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
</style>
