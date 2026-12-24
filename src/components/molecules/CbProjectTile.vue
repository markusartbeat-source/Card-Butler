<template>
  <!-- Die ganze Kachel ist anklickbar: Die Fläche des Links (after) reicht bis an
       ihren Rand. Das Menü liegt darüber und daneben, weil ein Button nicht in
       einem Link liegen darf. Sein Knopf zeigt sich, solange die Maus über der
       Kachel ist, er den Tastatur-Fokus hat oder seine Liste offen ist – auf
       Touch-Geräten ohne Hover immer. -->
  <li
    ref="tile"
    class="group cb-fading-edge cb-hover shadow-tile relative flex flex-col overflow-hidden rounded-2xl"
  >
    <!-- Leer, solange die Karten laden. Danach mindestens eine Rückseite, auch wenn
         das Laden nicht geklappt hat. -->
    <div
      ref="preview"
      class="from-banner-end to-surface relative aspect-9/4 overflow-hidden bg-linear-to-b"
    >
      <!-- Beim Öffnen übernimmt die Ebene über der App die Karten. -->
      <div
        v-if="overview !== undefined"
        class="animate-cb-rise absolute inset-0"
        :class="{ invisible: cardFlight?.projectId === project.id }"
      >
        <CbCardFan ref="cardFan" :card-set="overview?.previewCardSet ?? null" />
      </div>
    </div>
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
            @click="flyCards"
          >
            {{ project.name }}
          </router-link>
        </h3>
        <CbDropdown :items="menuItems" @select="runMenuAction">
          <CbButton
            variant="icon"
            size="small"
            class="relative z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100"
            :aria-label="dictionary.home.projectMenuLabel(project.name)"
          >
            <CbIcon name="more_horiz" />
          </CbButton>
        </CbDropdown>
      </div>
      <p class="cb-small-text-muted">
        {{ dictionary.home.lastEdited(relativeTime(project.modifiedAt)) }}
      </p>
      <!-- min-h hält die Höhe, auch wenn die Zahlen nicht geladen werden konnten. -->
      <div class="mt-3 flex min-h-7 flex-wrap items-center gap-2">
        <template v-if="overview">
          <CbInfoChip
            v-if="overview.cardSetCount > 1"
            icon="stacks"
            :label="dictionary.home.cardSetCount(overview.cardSetCount)"
          />
          <CbInfoChip icon="playing_cards" :label="dictionary.home.cardCount(overview.cardCount)" />
        </template>
        <!-- Platzhalter, solange die Zahlen laden. -->
        <div
          v-else-if="overview === undefined"
          class="bg-highlight/7 h-7 w-24 animate-pulse rounded-full"
        />
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import type { Project } from '../../api/projects/projectsApi'
import { cardFlight, startCardFlight } from '../../cardFlight/cardFlight'
import { useIsVisible } from '../../composables/useIsVisible'
import { relativeTime } from '../../dictionary/relativeTime'
import type { ProjectOverview } from '../../project/projectOverviews'
import CbButton from '../atoms/CbButton.vue'
import CbDropdown, { type DropdownItem } from '../atoms/CbDropdown.vue'
import CbIcon from '../atoms/CbIcon.vue'
import CbInfoChip from '../atoms/CbInfoChip.vue'
import CbCardFan from './CbCardFan.vue'

const props = defineProps<{
  project: Project
  /** Fehlt, solange sie lädt. null, wenn das nicht geklappt hat. */
  overview?: ProjectOverview | null
}>()
const emit = defineEmits<{
  rename: []
  delete: []
  /** Die Kachel ist zu sehen und braucht die Übersicht zum Stand des Projekts. */
  loadOverview: []
}>()

const isVisible = useIsVisible(useTemplateRef<HTMLElement>('tile'))
watch([isVisible, () => props.project.revision], () => {
  if (isVisible.value) emit('loadOverview')
})

const preview = useTemplateRef<HTMLElement>('preview')
const cardFan = useTemplateRef('cardFan')

// Der Link öffnet das Projekt selbst und meldet das mit defaultPrevented. Bei
// Strg-Klick usw. nicht: Dann öffnet der Browser einen neuen Tab, hier bleibt alles.
function flyCards(event: MouseEvent) {
  const cardSet = props.overview?.previewCardSet
  if (!event.defaultPrevented || !cardSet || !cardFan.value || !preview.value) return
  startCardFlight({
    projectId: props.project.id,
    cardSet,
    zoom: cardFan.value.zoom,
    startPoses: cardFan.value.measurePoses(),
    previewBottom: preview.value.getBoundingClientRect().bottom,
  })
}

const menuItems = computed<DropdownItem[]>(() => [
  { value: 'rename', label: dictionary.home.renameProject, icon: 'edit' },
  'separator',
  { value: 'delete', label: dictionary.home.deleteProject, icon: 'delete', danger: true },
])

function runMenuAction(value: string) {
  if (value === 'rename') emit('rename')
  if (value === 'delete') emit('delete')
}
</script>