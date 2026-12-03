<template>
  <div
    aria-busy="true"
    aria-live="polite"
    role="status"
  >
    <template v-if="variant === 'list'">
      <v-row>
        <v-col
          v-for="item in count"
          :key="item"
          cols="12"
          md="4"
          sm="6"
        >
          <v-card
            border
            class="overflow-hidden"
            rounded="lg"
            variant="flat"
          >
            <v-skeleton-loader type="image, article" />
          </v-card>
        </v-col>
      </v-row>
    </template>

    <template v-else>
      <v-card
        border
        class="pa-4 pa-md-6"
        rounded="xl"
        variant="flat"
      >
        <v-row>
          <v-col
            cols="12"
            md="5"
          >
            <v-skeleton-loader
              class="rounded-lg overflow-hidden"
              height="360"
              type="image"
            />
          </v-col>

          <v-col
            cols="12"
            md="7"
          >
            <v-skeleton-loader type="heading, chip, paragraph, paragraph" />
            <v-row class="mt-4">
              <v-col
                v-for="metric in 3"
                :key="metric"
                cols="12"
                sm="4"
              >
                <v-skeleton-loader type="list-item-two-line" />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card>
    </template>
  </div>
</template>

<script setup lang="ts">
  interface Props {
    variant?: 'list' | 'detail'
    count?: number
  }

  withDefaults(defineProps<Props>(), {
    variant: 'list',
    count: 6,
  })
</script>
