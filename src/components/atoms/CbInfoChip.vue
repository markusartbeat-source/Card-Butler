<template>
  <!-- Kleine Angabe mit Icon, z.B. „24 Karten“. Nur Anzeige, nicht klickbar. -->
  <span
    class="cb-small-text bg-highlight/7 border-highlight/10 high-contrast:border-surface-edge inline-flex items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-2 whitespace-nowrap"
  >
    <CbIcon :name="icon" size="medium" class="text-accent" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import CbIcon from './CbIcon.vue'
import type { IconName } from './icons'

defineProps<{ icon: IconName; label: string }>()
</script>
