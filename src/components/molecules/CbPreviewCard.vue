<template>
  <!-- Eine echte Karte als schwebende Vorschau, mit feinem Rand und Schatten. -->
  <CbFloating
    :path="path"
    class="relative"
    :class="path === 'front' ? 'front-shadow' : 'side-shadow'"
    :style="{ borderRadius: cornerRadiiStyle(cardSet.data.cornerRadii, zoom) }"
  >
    <CbCard
      :id="card.id"
      :elements="cardSet.elements"
      :card-set="cardSet"
      :values="card.values"
      :zoom="zoom"
    />
    <div class="edge border-tile-edge absolute inset-0 border" />
  </CbFloating>
</template>

<script setup lang="ts">
import { cornerRadiiStyle } from '../../card/cornerRadii'
import type { Card, CardSet } from '../../cardSets/cardSets'
import CbCard from '../atoms/CbCard.vue'
import CbFloating, { type FloatingPath } from '../atoms/CbFloating.vue'

defineProps<{ card: Card; cardSet: CardSet; zoom: number; path: FloatingPath }>()
</script>

<style scoped>
.front-shadow {
  box-shadow: 0 10px 20px var(--color-preview-card-shadow);
}

.side-shadow {
  box-shadow: 0 6px 14px var(--color-preview-card-shadow);
}

/* Der feine Rand liegt über der Karte und folgt ihren Ecken. */
.edge {
  border-radius: inherit;
}
</style>
