<template>
  <!-- Die ganze Kachel ist anklickbar: Die Fläche des Links (after) reicht bis an
       ihren Rand. Der Stift liegt darüber und daneben, weil ein Button nicht in
       einem Link liegen darf. -->
  <li
    class="cb-fading-edge cb-hover shadow-tile relative flex flex-col overflow-hidden rounded-2xl"
  >
    <!-- Platz für die Vorschaukarten. -->
    <div class="preview aspect-9/4" />
    <div
      class="via-gold-light/70 light:via-accent/70 h-px bg-linear-to-r from-transparent to-transparent"
    />

    <div class="flex flex-col gap-0.5 px-5 pt-4 pb-5">
      <div class="flex items-center gap-2">
        <h3 class="cb-regular-text min-w-0 flex-1">
          <!-- Der Fokusrahmen liegt innen, außen würde ihn die Kachel abschneiden. -->
          <router-link
            :to="`/project/${project.id}`"
            class="block truncate outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-foreground"
          >
            {{ project.name }}
          </router-link>
        </h3>
        <CbButton
          variant="icon"
          size="small"
          class="relative z-10"
          :aria-label="dictionary.home.renameProjectLabel(project.name)"
          @click="$emit('rename')"
        >
          <CbIcon name="edit" />
        </CbButton>
      </div>
      <p class="cb-small-text-muted">
        {{ dictionary.home.lastEdited(relativeTime(project.modifiedAt)) }}
      </p>
    </div>
  </li>
</template>

<script setup lang="ts">
import type { Project } from '../../api/projects/projectsApi'
import { relativeTime } from '../../dictionary/relativeTime'
import CbButton from '../atoms/CbButton.vue'
import CbIcon from '../atoms/CbIcon.vue'

defineProps<{ project: Project }>()
defineEmits<{ rename: [] }>()
</script>

<style scoped>
/* Goldener Schein hinter den Karten, darunter ein Verlauf in die Kachelfläche. */
.preview {
  background:
    radial-gradient(ellipse 49% 64% at 50% 56%, var(--color-preview-glow), transparent),
    linear-gradient(var(--color-banner-end), var(--color-surface));
}
</style>
