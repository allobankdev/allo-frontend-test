<!--
  pages/rockets/[id].vue — rocket detail screen

  Routed at `/rockets/:id` by file-based routing. Reached by clicking a card,
  but also valid as a direct URL: the store fetches the rocket on its own when
  the list has not been loaded.
-->

<template>
  <!--
    The pattern is a background on the page itself rather than an `<img>`: it
    carries no meaning, so it should not reach the accessibility tree or the
    document flow.
  -->
  <div class="detail-page">
    <v-container
      class="py-8 position-relative"
      style="max-width: 1180px;"
    >
      <v-btn
        class="mb-6 ps-2"
        prepend-icon="mdi-arrow-left"
        variant="text"
        @click="goBack"
      >
        Back to rockets
      </v-btn>

      <!-- A bad address is not a failure to retry, so it gets the empty state. -->
      <StateEmpty
        v-if="hasInvalidId"
        message="That rocket address is not valid."
      >
        <v-btn
          variant="tonal"
          @click="goBack"
        >
          Back to rockets
        </v-btn>
      </StateEmpty>

      <v-row v-else-if="store.detailStatus === 'loading'">
        <v-col
          cols="12"
          md="6"
        >
          <v-skeleton-loader type="image" />
        </v-col>
        <v-col
          cols="12"
          md="6"
        >
          <v-skeleton-loader type="article, paragraph" />
        </v-col>
      </v-row>

      <StateError
        v-else-if="store.detailStatus === 'error'"
        :message="store.detailError"
        title="Could not load this rocket"
        @retry="load"
      />

      <!--
        Image and text hold an even half of the row on desktop and stack on
        mobile, where `align="center"` keeps the shorter column centred against
        the taller one instead of stranded at the top.
      -->
      <v-row
        v-else-if="rocket"
        align="center"
      >
        <v-col
          cols="12"
          md="6"
        >
          <!--
            The image fills its half but is capped in height, so a very wide
            desktop does not turn it into a banner.
          -->
          <RocketImage
            :alt="rocket.name"
            class="rounded-lg detail-image"
            :max-height="440"
            :min-height="280"
            :src="rocket.imageUrl"
          />
        </v-col>

        <v-col
          cols="12"
          md="6"
        >
          <h1 class="text-h4 font-weight-bold mb-4">
            {{ rocket.name }}
          </h1>

          <p
            v-if="rocket.description"
            class="text-body-1 detail-description mb-6"
          >
            {{ rocket.description }}
          </p>
          <p
            v-else
            class="text-body-1 text-disabled font-italic mb-6"
          >
            No description available for this rocket.
          </p>

          <!-- One list rather than three boxes: the specs read as a single block. -->
          <div class="spec-list">
            <RocketField
              label="Cost per launch"
              :value="formattedCost"
            />

            <RocketField
              label="Country"
              :value="rocket.country"
            />

            <RocketField
              label="First flight"
              :value="formattedMaidenFlight"
            />
          </div>
        </v-col>
      </v-row>

      <!--
        Hidden when the list holds nothing else to show, so the heading never
        sits above an empty row.
      -->
      <section
        v-if="rocket && relatedRockets.length > 0"
        class="mt-12"
      >
        <h2 class="text-h6 font-weight-bold mb-4">
          More rockets
        </h2>

        <v-row>
          <v-col
            v-for="related in relatedRockets"
            :key="related.id"
            cols="12"
            md="4"
            sm="6"
          >
            <RocketCard :rocket="related" />
          </v-col>
        </v-row>
      </section>
    </v-container>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketStore } from '@/stores/rockets'
  import { formatCurrency, formatDate } from '@/utils/format'

  const route = useRoute()
  const router = useRouter()
  const store = useRocketStore()

  /** Route params are strings; in-app rockets use negative ids, so allow them. */
  const rocketId = computed(() => {
    const parsed = Number(route.params.id)
    return Number.isInteger(parsed) ? parsed : null
  })

  const hasInvalidId = computed(() => rocketId.value === null)
  const rocket = computed(() => store.selectedRocket)

  const formattedCost = computed(() => formatCurrency(rocket.value?.launchCost ?? null))
  const formattedMaidenFlight = computed(() => formatDate(rocket.value?.maidenFlight ?? null))

  /**
   * Three other rockets already in the store, in list order.
   *
   * Taken from state rather than fetched: the API allows 15 requests an hour,
   * and list order is stable, so returning to a rocket shows the same three
   * rather than a different set each visit.
   */
  const relatedRockets = computed(() => store.allRockets
    .filter(candidate => candidate.id !== rocket.value?.id)
    .slice(0, 3),
  )

  function load () {
    if (rocketId.value === null) return

    store.loadRocket(rocketId.value)

    // Opening this URL directly leaves the list unloaded, which would leave
    // the strip below with nothing to show. `loading` is excluded so moving
    // between rockets cannot start a second request over the first.
    if (store.status === 'idle' || store.status === 'error') store.loadRockets()
  }

  function goBack () {
    router.push('/')
  }

  onMounted(load)

  // Keep the screen correct if the id changes while the component stays mounted.
  watch(rocketId, load)
</script>

<style scoped>
.detail-page {
  position: relative;
  overflow-x: clip;
}

/*
 * A band across the head of the page, edge to edge. It is inverted because
 * the artwork is near-white shapes drawn for a dark surface; on this white
 * page they would not show at all.
 */
.detail-page::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  aspect-ratio: 1600 / 279;
  background-image: url('@/assets/rocket-detail-watermark.png');
  background-position: center top;
  background-repeat: no-repeat;
  background-size: cover;
  filter: invert(1);
  opacity: 0.7;
  pointer-events: none;
}

/* The page's own content sits above the pattern. */
.detail-page > * {
  position: relative;
  z-index: 1;
}

.detail-image {
  border: 2px solid #f5f5f5;
}

/* Softer than the heading above it, so the name stays the entry point. */
.detail-description {
  color: #333333b3;
}

/* The list is bounded top and bottom; `RocketField` draws the rules between. */
.spec-list {
  border-top: 2px solid #f5f5f5;
  border-bottom: 2px solid #f5f5f5;
}
</style>
