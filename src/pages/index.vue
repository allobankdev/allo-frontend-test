<template>
  <section
    class="page"
    :class="{ 'page--mobile': isMobile }"
  >
    <header class="hero">
      <h1>SpaceX Rockets</h1>
      <p
        v-if="store.status === 'success'"
        class="hero__count"
      >
        {{ store.visible.length }} of {{ store.items.length }} shown
      </p>
    </header>

    <RocketToolbar
      :mobile="isMobile"
      @add="adding = true"
    />

    <StatusPanel
      :status="store.status"
      :message="store.error"
      what="the rocket list"
      :mobile="isMobile"
      @retry="store.load"
    />

    <template v-if="store.status === 'success'">
      <div
        v-if="store.visible.length"
        :class="isMobile ? 'list' : 'grid'"
      >
        <RocketCard
          v-for="r in store.visible"
          :key="r.id"
          :rocket="r"
          :variant="isMobile ? 'row' : 'tile'"
        />
      </div>
      <div
        v-else
        class="empty"
      >
        <h2>Nothing matches “{{ store.query }}”</h2>
        <p>Try a shorter search, or add this rocket yourself.</p>
        <v-btn
          variant="outlined"
          @click="store.query = ''"
        >
          Clear filter
        </v-btn>
      </div>
    </template>

    <v-btn
      v-if="isMobile"
      class="fab"
      icon="mdi-plus"
      color="primary"
      size="large"
      aria-label="Add rocket"
      elevation="4"
      @click="adding = true"
    />

    <AddRocketDialog
      v-model="adding"
      :mobile="isMobile"
    />
  </section>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useRocketStore } from '@/stores/rockets'
import RocketToolbar from '@/components/RocketToolbar.vue'
import RocketCard from '@/components/RocketCard.vue'
import StatusPanel from '@/components/StatusPanel.vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'

const store = useRocketStore()
const adding = ref(false)
const { smAndDown: isMobile } = useDisplay()

onMounted(() => { if (store.status !== 'success') store.load() })
</script>

<style scoped>
.page { margin: 0 auto; padding: 56px 48px 80px; }
.hero { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 28px; }
.hero h1 { font-size: clamp(2.6rem, 7vw, 5.5rem); line-height: .95; font-weight: 800; }
.hero__count { color: var(--mute); font-weight: 500; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 28px 24px; }
.list { display: grid; gap: 12px; }
.empty { background: #fff; border-radius: 22px; padding: 28px; max-width: 520px; display: grid; gap: 12px; justify-items: start; }
.empty h2 { font-size: 1.5rem; color: black;}
.empty p { color: var(--mute); color: black;}

.page--mobile { padding: 20px 16px 96px; }
.page--mobile .hero { margin-bottom: 14px; }
.page--mobile .hero h1 { font-size: 2.4rem; }
.fab { position: fixed; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index: 10; }
.fab :deep(.v-icon) { color: #fff; opacity: 1; }
</style>
