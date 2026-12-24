<template>
  <!-- The window itself never scrolls: the page ends at the bottom edge of the
       screen, only the page area scrolls on its own. -->
  <div class="bg-background relative flex h-screen overflow-hidden">
    <!-- Der Header liegt über der Seite, die verschwommen dahinter weiterläuft.
         Ein Seitenwechsel bewegt nur die Seite. Jede Seite sagt, was der Header
         zeigt. Während des Kartenflugs ist beides ausgeblendet. -->
    <div
      class="relative z-10 flex flex-1 flex-col overflow-hidden transition-opacity duration-500"
      :class="{ 'opacity-0': isAppHidden, 'during-card-flight': cardFlight }"
    >
      <CbHeader
        :logo="headerSettings.logo"
        :menus="headerSettings.menus"
        :gold-line="headerSettings.goldLine"
        :title="headerSettings.title"
        :searchbar="headerSettings.searchbar"
        :buttons="headerSettings.buttons"
        @action="headerSettings.onAction?.($event)"
      />

      <!-- The grid gives every page the same single cell, so the old and the new
           page overlap during the transition without changing their layout.
           Each page scrolls in its own wrapper (the page area), not in main:
           so a new page always starts at the top while the old one keeps its
           scroll position as it fades out. -->
      <!-- Die Seite beginnt unter dem Header (pt-header). scroll-pt-header
           hält Tastaturfokus und Sprungziele unter ihm, statt dahinter. -->
      <main class="relative grid flex-1 grid-cols-1 grid-rows-1 overflow-hidden">
        <router-view v-slot="{ Component, route }">
          <Transition name="page" @after-leave="focusPageHeading">
            <div
              :key="route.path"
              class="cb-page-area col-start-1 row-start-1 h-full scroll-pt-header overflow-y-auto pt-header"
            >
              <component :is="Component" />
            </div>
          </Transition>
        </router-view>
      </main>
    </div>
    <!-- Die Karten einer Projektkachel, während sich das Projekt öffnet. -->
    <Transition leave-active-class="transition-opacity duration-500" leave-to-class="opacity-0">
      <CbCardFlight v-if="cardFlight" :flight="cardFlight" />
    </Transition>
    <!-- Stands here and not on the page, because the page area moves during a
         page change and a fixed bar inside it would move with it. -->
    <CbDropBar />
    <CbToaster />
    <!-- Außerhalb der Seite: Ein Seitenwechsel bewegt den Dialog nicht mit. -->
    <CbHeaderDialog />
  </div>
</template>

<script setup lang="ts">
import { cardFlight, isAppHidden } from './cardFlight/cardFlight'
import CbCardFlight from './cardFlight/CbCardFlight.vue'
import CbHeader from './components/organisms/CbHeader.vue'
import CbHeaderDialog from './components/organisms/CbHeaderDialog.vue'
import { headerSettings } from './components/organisms/headerState'
import CbToaster from './components/atoms/CbToaster.vue'
import CbDropBar from './dragAndDrop/CbDropBar.vue'
import { focusPageHeading } from './keyboard/focusPageHeading'
</script>

<style scoped>
/* The space for the scrollbar is always reserved, so a long page does not
   push the content sideways when its scrollbar appears. */
.cb-page-area {
  scrollbar-gutter: stable;
}

/* Die Scrollleiste beginnt erst unter dem Header, sonst läge ihr Anfang
   verdeckt dahinter (Firefox kennt das nicht). */
.cb-page-area::-webkit-scrollbar-track {
  margin-top: var(--spacing-header);
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity 500ms ease,
    transform 500ms ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(2rem);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-2rem);
}

/* Beim Kartenflug steht die neue Seite still, sonst flögen die Karten an falsche
   Plätze. Die alte bleibt stehen, bis die App ausgeblendet ist, die neue zeigt
   sich so lange nicht. */
.during-card-flight .page-enter-from,
.during-card-flight .page-leave-to {
  transform: none;
}

.during-card-flight .page-leave-to {
  opacity: 1;
}

.during-card-flight .page-enter-active {
  opacity: 0;
}
</style>
