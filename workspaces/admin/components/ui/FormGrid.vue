<template>
  <div class="u-form-grid">
    <slot />
  </div>
</template>

<style scoped>
.u-form-grid {
  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.u-form-grid > :slotted(.is-wide) {
  grid-column: 1 / -1;
}

@container (max-width: 420px) {
  .u-form-grid > :slotted(*) {
    grid-column: 1 / -1;
  }
}
</style>
