<template>
  <div class="u-kv-frame">
    <dl class="u-kv">
      <template v-for="(item, index) in items" :key="index">
        <dt class="u-kv__term">{{ item.label }}</dt>
        <dd class="u-kv__value">
          <slot :name="`value-${index}`" :item="item">{{ item.value ?? '—' }}</slot>
        </dd>
      </template>
    </dl>
  </div>
</template>

<script setup lang="ts">
import type { KeyValueItem } from '~/types/ui'

defineProps<{ items: KeyValueItem[] }>()
</script>

<style scoped>
.u-kv-frame {
  container-type: inline-size;
  min-width: 0;
}

.u-kv {
  display: grid;
  grid-template-columns: fit-content(45%) minmax(0, 1fr);
  gap: 10px 20px;
  margin: 0;
  font-size: var(--u-t-md);
}

.u-kv__term {
  color: var(--u-ink-2);
  overflow-wrap: anywhere;
}

.u-kv__value {
  min-width: 0;
  margin: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}

@container (max-width: 360px) {
  .u-kv {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px 0;
  }

  .u-kv__value {
    margin-bottom: 10px;
  }
}
</style>
