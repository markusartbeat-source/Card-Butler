<template>
  <!-- Nur Deko, rechts im Banner. Lage und Größe sind Anteile dieser Fläche, so
       wächst alles mit dem Banner. Auf dem Handy bleibt nur der Lichtschein. -->
  <div
    class="pointer-events-none absolute inset-y-0 right-0 w-1/2 tablet:w-2/5 laptop:w-1/2"
    aria-hidden="true"
  >
    <div class="glow absolute inset-0" />
    <div class="rays absolute inset-0 hidden tablet:block" />

    <div class="hidden tablet:block">
      <svg
        v-for="(sparkle, index) in sparkles"
        :key="index"
        viewBox="0 0 24 24"
        class="absolute -translate-1/2"
        :class="[
          sparkle.large ? 'size-4' : 'size-2.5',
          sparkle.gold ? 'fill-accent' : 'fill-foreground light:fill-accent',
        ]"
        :style="{ left: sparkle.left, top: sparkle.top }"
      >
        <path d="M12 0Q12.5 11.5 24 12Q12.5 12.5 12 24Q11.5 12.5 0 12Q11.5 11.5 12 0Z" />
      </svg>

      <div
        v-for="(card, index) in cards"
        :key="index"
        class="absolute aspect-5/7 -translate-1/2"
        :class="{ 'hidden laptop:block': card.fromLaptop }"
        :style="{ left: card.left, top: card.top, height: card.height, rotate: card.rotate }"
      >
        <img
          v-if="card.image"
          :src="card.image"
          alt=""
          class="border-banner-edge size-full rounded-md border object-cover shadow-xl"
        />
        <CbDecorativeCardBack
          v-else-if="card.backColor"
          :color="card.backColor"
          class="shadow-xl"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import bowlCard from '../../assets/visuals/019.png'
import monkCard from '../../assets/visuals/04.png'
import dragonCard from '../../assets/visuals/11.png'
import riverCard from '../../assets/visuals/148.png'
import CbDecorativeCardBack, {
  type DecorativeCardBackColor,
} from '../atoms/CbDecorativeCardBack.vue'

// left und top meinen die Mitte. Jede Karte zeigt ein Bild oder eine Rückseite.
type DecorationCard = {
  image?: string
  backColor?: DecorativeCardBackColor
  left: string
  top: string
  height: string
  rotate: string
  /** Erst ab Laptop, auf dem Tablet ist dafür kein Platz. */
  fromLaptop?: boolean
}

// Hinten zuerst: Spätere Karten liegen über früheren.
const cards: DecorationCard[] = [
  { backColor: 'violet', left: '95%', top: '44%', height: '19%', rotate: '40deg' },
  { backColor: 'petrol', left: '66%', top: '3%', height: '23%', rotate: '-38deg', fromLaptop: true },
  { backColor: 'wine', left: '37%', top: '8%', height: '28%', rotate: '30deg', fromLaptop: true },
  { backColor: 'blue', left: '29%', top: '93%', height: '33%', rotate: '24deg', fromLaptop: true },
  { image: riverCard, left: '61%', top: '96%', height: '32%', rotate: '-12deg' },
  { image: monkCard, left: '10%', top: '25%', height: '40%', rotate: '-18deg', fromLaptop: true },
  { image: dragonCard, left: '88%', top: '81%', height: '37%', rotate: '-22deg' },
  { image: bowlCard, left: '80%', top: '22%', height: '46%', rotate: '14deg' },
]

const sparkles = [
  { left: '10%', top: '4%', gold: true, large: false },
  { left: '30%', top: '24%', gold: true, large: true },
  { left: '57%', top: '18%', gold: false, large: false },
  { left: '7%', top: '70%', gold: true, large: false },
  { left: '43%', top: '90%', gold: false, large: true },
  { left: '71%', top: '80%', gold: false, large: false },
  { left: '83%', top: '62%', gold: true, large: true },
  { left: '94%', top: '11%', gold: true, large: false },
]
</script>

<style scoped>
/* Lichtschein und Strahlen haben dieselbe Mitte. Beide laufen zum Text hin aus,
   damit er lesbar bleibt. Tailwind kennt keinen wiederholten Strahlenverlauf. */
.glow {
  background-image: radial-gradient(
    ellipse 47% 120% at 47% 51%,
    var(--color-banner-glow),
    transparent
  );
}

/* Ab Tablet liegt ein zweiter, kräftigerer Schein über den Strahlen. Neben dem
   Text stört er nicht, auf dem Handy läge er dahinter. */
.rays {
  background-image:
    radial-gradient(
      ellipse 47% 120% at 47% 51%,
      var(--color-banner-glow-strong),
      transparent
    ),
    repeating-conic-gradient(
      at 47% 51%,
      var(--color-banner-ray) 0deg 8deg,
      transparent 10deg 16deg,
      var(--color-banner-ray) 18deg
    );
  mask-image: radial-gradient(ellipse 47% 200% at 47% 51%, black 30%, transparent);
}
</style>
