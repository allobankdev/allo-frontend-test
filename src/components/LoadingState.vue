<template>
  <div class="state-container" role="status" aria-live="polite">
    <v-progress-circular indeterminate color="primary" size="48" />
    <p>Loading rocket data...</p>
  </div>
</template>

<style scoped>
.state-container { display: flex; min-height: 300px; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
</style>
