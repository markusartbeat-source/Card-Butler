<template>
  <!-- Liegt über Header und Seite und fängt Klicks ab, solange beide ausgeblendet
       sind. -->
  <div ref="layer" class="fixed inset-0 isolate z-20 overflow-hidden" aria-hidden="true">
    <div
      v-for="(card, index) in flight.cardSet.cards"
      :key="card.id"
      ref="cardBoxes"
      class="absolute -translate-1/2"
      :style="{
        left: `${flight.startPoses[index].centerX}px`,
        top: `${flight.startPoses[index].centerY}px`,
        rotate: `${flight.startPoses[index].rotation}deg`,
        zIndex: -index,
      }"
    >
      <CbPreviewCard
        :card="card"
        :card-set="flight.cardSet"
        :zoom="flight.zoom"
        :path="fanPaths[index]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { animationDuration } from '../animation/reducedMotion'
import { millimetersToPixels } from '../card/millimeters'
import { cardSets } from '../cardSets/cardSets'
import CbPreviewCard from '../components/molecules/CbPreviewCard.vue'
import { currentProject } from '../project/currentProject'
import { endCardFlight, fanPaths, type CardFlight } from './cardFlight'

const props = defineProps<{ flight: CardFlight }>()

const layer = useTemplateRef<HTMLElement>('layer')
const cardBoxes = useTemplateRef<HTMLElement[]>('cardBoxes')

const frontScale = 1.2
const areCardsInFront = ref(false)

// Die Karten rücken nach vorn: Der Fächer wächst um seine vordere Karte, die
// äußeren werden dabei hell. Unten schnitt die Kachel sie ab, das geht im selben
// Zug auf statt mit einem Sprung.
onMounted(() => {
  const { startPoses, previewBottom, cardSet, zoom } = props.flight
  const timing: KeyframeAnimationOptions = {
    duration: animationDuration(600),
    easing: 'ease-out',
    fill: 'forwards',
  }

  cardBoxes.value?.forEach((box, index) => {
    const moveX = (startPoses[index].centerX - startPoses[0].centerX) * (frontScale - 1)
    const moveY = (startPoses[index].centerY - startPoses[0].centerY) * (frontScale - 1)
    box.animate(
      [
        { translate: '-50% -50%', scale: 1, filter: `brightness(${index === 0 ? 1 : 0.7})` },
        {
          translate: `calc(-50% + ${moveX}px) calc(-50% + ${moveY}px)`,
          scale: frontScale,
          filter: 'brightness(1)',
        },
      ],
      timing,
    )
  })

  const hiddenBelow = window.innerHeight - previewBottom
  const cardHeight = millimetersToPixels(cardSet.data.height) * zoom
  const reveal = layer.value!.animate(
    [
      { clipPath: `inset(0 0 ${hiddenBelow}px 0)` },
      { clipPath: `inset(0 0 ${hiddenBelow - cardHeight}px 0)` },
    ],
    { ...timing, fill: 'none' },
  )
  reveal.onfinish = () => (areCardsInFront.value = true)
})

// Ist das Projekt geladen, blendet die Ebene aus und die Projektseite ein.
const isProjectLoaded = computed(
  () => currentProject.value?.id === props.flight.projectId && cardSets.value !== null,
)
watch([areCardsInFront, isProjectLoaded], () => {
  if (areCardsInFront.value && isProjectLoaded.value) endCardFlight()
})

// Klappt das Laden nicht oder geht jemand zurück, ist die Adresse eine andere.
const route = useRoute()
watch(
  () => route.path,
  (path) => {
    if (path !== `/project/${props.flight.projectId}`) endCardFlight()
  },
)
</script>
