<template>
  <!-- Nur Deko: Die erste Karte steht gerade und vorn, die zweite und dritte
       schauen links und rechts gekippt dahinter hervor. Füllt seinen Rahmen, der
       die Höhe vorgibt und unten abschneidet. isolate hält die z-Reihenfolge der
       Karten im Fächer. -->
  <div
    ref="fan"
    class="pointer-events-none isolate grid size-full translate-y-1/20 grid-cols-1 grid-rows-1 place-items-center"
    aria-hidden="true"
  >
    <template v-if="cardSet">
      <!-- Erst zeichnen, wenn die Größe gemessen ist. -->
      <CbPreviewCard
        v-for="(card, index) in zoom ? cardSet.cards : []"
        :key="card.id"
        :card="card"
        :card-set="cardSet"
        :zoom="zoom"
        :path="fanPaths[index]"
        class="col-start-1 row-start-1"
        :class="placeClasses[index]"
        :style="{ animationDelay: floatDelays[index] }"
      />
    </template>
    <CbFloating
      v-else
      path="front"
      class="aspect-5/7 h-5/6"
      :style="{ animationDelay: floatDelays[0] }"
    >
      <CbDecorativeCardBack color="blue" class="shadow-lg" />
    </CbFloating>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { millimetersToPixels } from '../../card/millimeters'
import { fanPaths, type CardPose } from '../../cardFlight/cardFlight'
import type { CardSet } from '../../cardSets/cardSets'
import CbDecorativeCardBack from '../atoms/CbDecorativeCardBack.vue'
import CbFloating from '../atoms/CbFloating.vue'
import CbPreviewCard from './CbPreviewCard.vue'

const props = defineProps<{
  /** Ein Set mit höchstens drei Karten. Ohne Set zeigt sich eine Rückseite. */
  cardSet: CardSet | null
}>()

const placeClasses = ['z-10', 'left brightness-70', 'right brightness-70']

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

// Wie die Karten gerade daliegen, mitten im Schweben. Die Mitte ihres Rahmens
// ist auch gedreht die Mitte der Karte.
function measurePoses(): CardPose[] {
  return [...(fan.value?.children ?? [])].map((element) => {
    const rect = element.getBoundingClientRect()
    const { rotate, transform } = getComputedStyle(element)
    const floating = new DOMMatrix(transform)
    const floatingTilt = (Math.atan2(floating.b, floating.a) * 180) / Math.PI
    return {
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      rotation: (parseFloat(rotate) || 0) + floatingTilt,
    }
  })
}

defineExpose({ zoom, measurePoses })
</script>

<style scoped>
/* Versatz in Anteilen der Karte, so passt er zu jedem Format. */
.left {
  translate: -91% 13%;
  rotate: -11deg;
}

.right {
  translate: 91% 14%;
  rotate: 11deg;
}
</style>
