<template>
  <v-card
    class="rocket-card"
    :to="`/rockets/${rocket.id}`"
    rounded="xl"
    variant="flat"
  >
    <div class="rocket-image">
      <v-img
        v-if="rocket.imageUrl"
        alt=""
        class="rocket-photo"
        cover
        :src="rocket.imageUrl"
      >
        <template #error>
          <div class="image-fallback">
            <v-icon icon="mdi-rocket-launch-outline" />
          </div>
        </template>
      </v-img>
      <div
        v-else
        class="image-fallback"
      >
        <v-icon icon="mdi-rocket-launch-outline" />
      </div>
      <span class="image-label">SPACEX VEHICLE</span>
    </div>
    <v-card-text class="card-content">
      <div class="card-title-row">
        <h3>{{ rocket.name }}</h3>
        <v-icon
          class="card-arrow"
          icon="mdi-arrow-top-right"
        />
      </div>
      <p>{{ rocket.description || 'Description not available for this vehicle.' }}</p>
      <span class="card-country">{{ rocket.country || 'COUNTRY N/A' }}</span>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Rocket } from '@/stores/rockets'

defineProps<{ rocket: Rocket }>()
</script>

<style scoped lang="scss">
.rocket-card {
  height: 100%;
  overflow: hidden;
  border: 1px solid #e5e9ef;
  background: #fff;
  color: #172235;
  transition: transform .2s ease, box-shadow .2s ease;
}

.rocket-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 34px rgba(29, 49, 78, .1);
}

.rocket-image {
  position: relative;
  height: 220px;
  overflow: hidden;
  background: linear-gradient(145deg, #eaf0f8, #dce5f1);
}

.rocket-photo { height: 100%; }
.image-fallback { display: grid; width: 100%; height: 100%; place-items: center; color: #7190b7; }
.image-fallback .v-icon { font-size: 54px; }
.image-label {
  position: absolute;
  left: 16px;
  bottom: 14px;
  padding: 7px 9px;
  border: 1px solid rgba(255, 255, 255, .38);
  border-radius: 5px;
  background: rgba(18, 30, 48, .68);
  color: white;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: .14em;
}

.card-content { padding: 20px; }
.card-title-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
h3 { overflow: hidden; margin: 0; font-size: 19px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.card-arrow { color: #3677d5; font-size: 20px; }
.card-content p {
  display: -webkit-box;
  min-height: 44px;
  overflow: hidden;
  margin: 11px 0 16px;
  color: #758093;
  font-size: 13px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card-country { color: #718198; font-size: 9px; font-weight: 700; letter-spacing: .14em; }
</style>
