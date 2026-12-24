<template>
  <!-- Lässt seinen Inhalt dauerhaft sanft schweben. Es gibt drei Wege mit eigenem
       Tempo und eigener Neigung, damit sich Nachbarn unterschiedlich bewegen.
       Abschalten lässt sich das in den Einstellungen (animation/reducedMotion.ts). -->
  <div class="floating" :class="path">
    <slot />
  </div>
</template>

<script setup lang="ts">
export type FloatingPath = 'front' | 'left' | 'right'

defineProps<{ path: FloatingPath }>()
</script>

<style scoped>
.floating {
  animation: float var(--float-duration) ease-in-out infinite;
}

.front {
  --float-x: 2%;
  --float-y: -7%;
  --float-tilt: 2deg;
  --float-duration: 4.5s;
}

.left {
  --float-x: -4%;
  --float-y: -6%;
  --float-tilt: -3.5deg;
  --float-duration: 5.6s;
}

.right {
  --float-x: 4.5%;
  --float-y: -7%;
  --float-tilt: 3deg;
  --float-duration: 5s;
}

/* Nur transform – translate und rotate bleiben frei für den Platz, den der
   Aufrufer vorgibt. */
@keyframes float {
  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }
  35% {
    transform: translate(var(--float-x), var(--float-y)) rotate(var(--float-tilt));
  }
  70% {
    transform: translate(calc(var(--float-x) * -1), calc(var(--float-y) * 0.4))
      rotate(calc(var(--float-tilt) * -0.7));
  }
}
</style>
