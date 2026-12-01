<template>
  <div
    class="rocket-card-skeleton"
    aria-hidden="true"
  >
    <div class="rocket-card-skeleton__media app-shimmer" />
    <div class="rocket-card-skeleton__body">
      <div class="rocket-card-skeleton__line app-shimmer rocket-card-skeleton__line--eyebrow" />
      <div class="rocket-card-skeleton__line app-shimmer rocket-card-skeleton__line--title" />
      <div class="rocket-card-skeleton__line app-shimmer" />
      <div class="rocket-card-skeleton__line app-shimmer" />
      <div class="rocket-card-skeleton__line app-shimmer rocket-card-skeleton__line--short" />
      <div class="rocket-card-skeleton__meta">
        <div
          v-for="n in 3"
          :key="n"
          class="rocket-card-skeleton__line app-shimmer rocket-card-skeleton__line--meta"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.rocket-card-skeleton {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: var(--app-hairline);
  border-radius: var(--app-radius-lg);
  background: rgb(var(--v-theme-surface));
}

.rocket-card-skeleton__media {
  aspect-ratio: 4 / 3;
  border-bottom: var(--app-hairline);
}

.rocket-card-skeleton__body {
  display: grid;
  gap: var(--app-space-2);
  padding: var(--app-space-4);
}

.rocket-card-skeleton__line {
  height: 12px;
  border-radius: var(--app-radius-xs);
}

.rocket-card-skeleton__line--eyebrow {
  width: 40%;
  height: 10px;
}

.rocket-card-skeleton__line--title {
  width: 70%;
  height: 22px;
  margin-bottom: var(--app-space-1);
}

.rocket-card-skeleton__line--short {
  width: 55%;
}

.rocket-card-skeleton__meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--app-space-3);
  margin-top: var(--app-space-3);
  padding-top: var(--app-space-3);
  border-top: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity));
}

.rocket-card-skeleton__line--meta {
  height: 28px;
}
</style>
