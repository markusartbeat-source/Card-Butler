<template>
  <CbInteractive
    class="cb-regular-text-gold flex flex-col items-center justify-center gap-2 border-2 border-dashed border-accent p-3 text-center"
  >
    <!-- Gestrichelte Goldkachel zum Hinzufügen. Größe, Ecken und Klick kommen
         vom Aufrufer. Kein Kommentar vor der Wurzel: Ark legt sich per
         as-child darauf. -->
    <CbIcon :name="icon" />
    <span>{{ label }}</span>
    <span v-if="description" class="cb-small-text-muted">{{ description }}</span>
  </CbInteractive>
</template>

<script setup lang="ts">
import CbIcon from './CbIcon.vue'
import CbInteractive from './CbInteractive.vue'
import type { IconName } from './icons'

defineProps<{ icon: IconName; label: string; description?: string }>()
</script>
