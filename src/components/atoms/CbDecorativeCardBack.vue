<template>
  <!-- Nur Deko: eine gezeichnete Kartenrückseite, nicht die gestaltete Rückseite
       einer echten Karte (die zeichnet CbCard). Füllt ihren Rahmen, der das
       Kartenformat vorgibt. Alles darin skaliert mit. -->
  <div
    class="decorative-card-back border-gold-light/35 size-full border bg-linear-to-br"
    :class="colorClasses[color]"
  >
    <div
      class="ornamental-frame border-gold-light text-gold-light flex size-full items-center justify-center border"
    >
      <CbIcon name="playing_cards" class="emblem" />
    </div>
  </div>
</template>

<script lang="ts">
export type DecorativeCardBackColor = 'blue' | 'wine' | 'petrol' | 'violet'
</script>

<script setup lang="ts">
import CbIcon from './CbIcon.vue'

defineProps<{ color: DecorativeCardBackColor }>()

const colorClasses: Record<DecorativeCardBackColor, string> = {
  blue: 'from-decorative-card-blue-start to-decorative-card-blue-end',
  wine: 'from-decorative-card-wine-start to-decorative-card-wine-end',
  petrol: 'from-decorative-card-petrol-start to-decorative-card-petrol-end',
  violet: 'from-decorative-card-violet-start to-decorative-card-violet-end',
}
</script>

<style scoped>
/* Anteile der Kartenbreite statt fester Maße, damit kleine und große
   Rückseiten gleich aussehen. */
.decorative-card-back {
  padding: 6%;
  border-radius: 6% / 4.3%;
}

.ornamental-frame {
  border-radius: 4% / 2.9%;
}

.emblem {
  width: 34%;
  height: auto;
}
</style>
