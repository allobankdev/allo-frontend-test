<script setup lang="ts">
const isOpen = defineModel<boolean>({ default: false })

defineProps<{
  title?: string
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="backdrop" @click.self="isOpen = false">
      
      <div class="modal-box">
        <div class="modal-header">
          <h3>{{ title }}</h3>
          <button type="button" @click="isOpen = false">✕</button>
        </div>

        <div class="modal-body">
          <slot />
        </div>
      </div>

    </div>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background: white;
  padding: 20px;
  border-radius: 10px;
  width: 90%;
  max-width: 450px;
  color: black;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
</style>