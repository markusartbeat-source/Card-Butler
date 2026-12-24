<template>
  <!-- Die Höhe folgt dem Text. Ab Tablet steht die Deko rechts neben dem Text. -->
  <div
    class="welcome-banner cb-fading-edge relative overflow-hidden rounded-3xl p-6 tablet:px-10 tablet:py-8"
  >
    <CbWelcomeDecoration />
    <!-- relative hält den Text über der Deko. -->
    <div class="relative flex flex-col gap-3 tablet:w-3/5 laptop:w-1/2">
      <h1 class="cb-welcome-title flex flex-col items-start">
        <template v-if="name">
          <span>{{ dictionary.home.welcomeBack }}</span>
          <!-- Lange Namen brechen um, statt über den Rand zu laufen. -->
          <span class="cb-welcome-title-gold max-w-full wrap-break-word">
            {{ dictionary.home.welcomeName(name) }}
          </span>
        </template>
        <span v-else>{{ dictionary.home.welcome }}</span>
      </h1>
      <p class="cb-welcome-text">{{ description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CbWelcomeDecoration from './CbWelcomeDecoration.vue'

// Ohne Namen (Gäste, nicht angemeldet) steht dort nur „Willkommen!“.
defineProps<{ name: string | null; description: string }>()
</script>

<style scoped>
/* Blauer Schein hinter dem Text, darunter die Fläche. */
.welcome-banner {
  --panel-background:
    radial-gradient(
        ellipse 32% 95% at 16% 13%,
        var(--color-banner-blue-glow) 35%,
        transparent
      )
      padding-box,
    linear-gradient(to right, var(--color-surface), var(--color-banner-end)) padding-box;
}
</style>
