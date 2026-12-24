<template>
  <!-- Nur Deko: Die erste Karte steht gerade und vorn, die zweite und dritte
       schauen links und rechts gekippt dahinter hervor. Füllt seinen Rahmen, der
       die Höhe vorgibt und unten abschneidet. isolate hält die z-Reihenfolge der
       Karten im Fächer. Die Karten schweben, jede etwas anders. -->
  <div
    ref="fan"
    class="pointer-events-none isolate grid size-full translate-y-1/20 grid-cols-1 grid-rows-1 place-items-center"
    aria-hidden="true"
  >
    <template v-if="cardSet">
      <!-- Erst zeichnen, wenn die Größe gemessen ist. -->
      <div
        v-for="(card, index) in zoom ? cardSet.cards : []"
        :key="card.id"
        class="floating-card relative col-start-1 row-start-1"
        :class="placeClasses[index]"
        :style="{
          borderRadius: cornerRadiiStyle(cardSet.data.cornerRadii, zoom),
          animationDelay: floatDelays[index],
        }"
      >
        <CbCard
          :id="card.id"
          :elements="cardSet.elements"
          :card-set="cardSet"
          :values="card.values"
          :zoom="zoom"
        />
        <div class="edge border-tile-edge absolute inset-0 border" />
      </div>
    </template>
    <div v-else class="floating-card aspect-5/7 h-5/6" :style="{ animationDelay: floatDelays[0] }">
      <CbDecorativeCardBack color="blue" class="shadow-lg" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { cornerRadiiStyle } from '../../card/cornerRadii'
import { millimetersToPixels } from '../../card/millimeters'
import type { CardSet } from '../../cardSets/cardSets'
import CbCard from '../atoms/CbCard.vue'
import CbDecorativeCardBack from '../atoms/CbDecorativeCardBack.vue'

const props = defineProps<{
  /** Ein Set mit höchstens drei Karten. Ohne Set zeigt sich eine Rückseite. */
  cardSet: CardSet | null
}>()

const placeClasses = ['front z-10', 'left brightness-70', 'right brightness-70']

// Jede Karte beginnt irgendwo auf ihrem Weg, sonst schwebten alle Kacheln im
// Gleichtakt.
const floatDelays = placeClasses.map(() => `${-6 * Math.random()}s`)

// Größe des Fächers in px.
const fan = useTemplateRef<HTMLElement>('fan')
const fanSize = ref({ width: 0, height: 0 })
const resizeObserver = new ResizeObserver(() => {
  if (fan.value) fanSize.value = { width: fan.value.clientWidth, height: fan.value.clientHeight }
})
onMounted(() => fan.value && resizeObserver.observe(fan.value))
onUnmounted(() => resizeObserver.disconnect())

// Eine Karte wird so groß, wie es geht: höchstens 5/6 der Höhe und, bei breiten
// Formaten, ein gutes Viertel der Breite, damit drei nebeneinander passen.
const zoom = computed(() => {
  if (!props.cardSet) return 0
  const { width, height } = props.cardSet.data
  return Math.min(
    (fanSize.value.height * 5) / 6 / millimetersToPixels(height),
    (fanSize.value.width * 0.27) / millimetersToPixels(width),
  )
})
</script>

<style scoped>
/* Versatz in Anteilen der Karte, so passt er zu jedem Format. */
.left {
  translate: -91% 13%;
  rotate: -11deg;
  --float-x: -4%;
  --float-y: -6%;
  --float-tilt: -3.5deg;
  --float-duration: 5.6s;
}

.right {
  translate: 91% 14%;
  rotate: 11deg;
  --float-x: 4.5%;
  --float-y: -7%;
  --float-tilt: 3deg;
  --float-duration: 5s;
}

/* Die Werte der vorderen Karte stehen hier als Rückfall, die äußeren haben oben
   eigene. Abschalten lässt sich das Schweben in den Einstellungen
   (animation/reducedMotion.ts). */
.floating-card {
  animation: float var(--float-duration, 4.5s) ease-in-out infinite;
}

/* transform kommt zu translate und rotate dazu, der Platz im Fächer bleibt. */
@keyframes float {
  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }
  35% {
    transform: translate(var(--float-x, 2%), var(--float-y, -7%)) rotate(var(--float-tilt, 2deg));
  }
  70% {
    transform: translate(calc(var(--float-x, 2%) * -1), calc(var(--float-y, -7%) * 0.4))
      rotate(calc(var(--float-tilt, 2deg) * -0.7));
  }
}

.left,
.right {
  box-shadow: 0 6px 14px var(--color-preview-card-shadow);
}

.front {
  box-shadow: 0 10px 20px var(--color-preview-card-shadow);
}

/* Der feine Rand liegt über der Karte und folgt ihren Ecken. */
.edge {
  border-radius: inherit;
}
</style>
