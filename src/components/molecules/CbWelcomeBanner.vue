<template>
  <!-- Die Höhe folgt dem Text. Ab Tablet steht die Deko rechts neben dem Text. -->
  <div
    class="from-surface to-banner-end border-banner-edge relative overflow-hidden rounded-3xl border bg-linear-to-r p-6 tablet:px-10 tablet:py-8"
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
