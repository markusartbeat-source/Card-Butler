<template>
  <CbPanel :title="dictionary.cardEditor.cardSettings">
    <CbTabs v-model="activeTab" class="mt-6" :items="tabs">
      <template #settings>
        <!-- The key rebuilds the whole block whenever another set of groups is
             shown, so the groups rise in again instead of only once. -->
        <div v-if="isVisible" :key="activeTab" class="mt-6">
          <div class="animate-cb-rise flex flex-col gap-3" :style="riseDelay(0)">
            <div class="flex items-center gap-1.5">
              <CbSettingsHeading>{{ dictionary.cardEditor.printGroup }}</CbSettingsHeading>
              <CbTooltip :text="dictionary.cardEditor.printInfo">
                <CbButton
                  variant="icon"
                  size="small"
                  :aria-label="dictionary.cardEditor.printInfo"
                >
                  <CbIcon name="info" size="small" />
                </CbButton>
              </CbTooltip>
            </div>
            <CbNumberInput
              :value="card.printCount"
              :label="dictionary.cardEditor.printCount"
              @commit="(printCount) => changePrintCount(card, printCount)"
            />
          </div>

          <CbDivider class="animate-cb-rise my-6" :style="riseDelay(1)" />

          <div class="animate-cb-rise flex flex-col gap-3" :style="riseDelay(1)">
            <CbSettingsHeading>{{ dictionary.cardEditor.sizesGroup }}</CbSettingsHeading>
            <CbSizeFields
              :width="cardSet.data.width"
              :height="cardSet.data.height"
              :width-label="dictionary.cardEditor.width"
              :height-label="dictionary.cardEditor.height"
              :link-label="dictionary.cardEditor.linkSizes"
              @change="
                (side, millimeters, keepsAspectRatio) =>
                  changeCardSetSize(cardSet, side, millimeters, keepsAspectRatio)
              "
            />
            <CbSelect
              v-model="unit"
              variant="field"
              :label="dictionary.cardEditor.unit"
              :items="units"
              :class="notStoredClass"
            />
          </div>

          <!-- A divider rises in together with the group below it. -->
          <CbDivider class="animate-cb-rise my-6" :style="riseDelay(2)" />

          <div class="animate-cb-rise flex flex-col gap-3" :style="riseDelay(2)">
            <CbSettingsHeading>{{ dictionary.cardEditor.cornersGroup }}</CbSettingsHeading>
            <CbCornerRadiusFields
              :radii="cardCornerRadiiOf(cardSet.id)"
              @change="(radii) => changeCardCornerRadii(cardSet.id, radii)"
            />
          </div>

          <CbDivider class="animate-cb-rise my-6" :style="riseDelay(3)" />

          <div class="animate-cb-rise flex flex-col gap-3" :style="riseDelay(3)">
            <CbSettingsHeading>{{ dictionary.cardEditor.colorGroup }}</CbSettingsHeading>
            <!-- Die Farbe der gezeigten Seite. Beim Ziehen nur zeigen, gespeichert
                 wird bei change. -->
            <CbColorPicker
              :model-value="cardSet.data[colorFieldOf(side)]"
              :label="dictionary.cardEditor.pickColor"
              @update:model-value="(color) => previewCardSetColor(cardSet, side, color)"
              @change="(color) => changeCardSetColor(cardSet, side, color)"
            />
          </div>

          <CbDivider class="animate-cb-rise my-6" :style="riseDelay(4)" />

          <div class="animate-cb-rise flex flex-col gap-3" :style="riseDelay(4)">
            <div class="flex items-center gap-1.5">
              <CbSettingsHeading>{{ dictionary.cardEditor.bleedGroup }}</CbSettingsHeading>
              <CbTooltip :text="dictionary.cardEditor.bleedInfo">
                <CbButton
                  variant="icon"
                  size="small"
                  :aria-label="dictionary.cardEditor.bleedInfo"
                >
                  <CbIcon name="info" size="small" />
                </CbButton>
              </CbTooltip>
            </div>
            <CbSizeFields
              :width="cardSet.data.bleedWidth"
              :height="cardSet.data.bleedHeight"
              :width-label="dictionary.cardEditor.width"
              :height-label="dictionary.cardEditor.height"
              :link-label="dictionary.cardEditor.linkSizes"
              allows-zero
              @change="
                (side, millimeters, keepsAspectRatio) =>
                  changeCardSetBleed(cardSet, side, millimeters, keepsAspectRatio)
              "
            />
          </div>
        </div>
      </template>
      <template #layers>
        <CbLayerList
          v-if="isVisible"
          :key="activeTab"
          class="animate-cb-rise mt-6"
          :card-set="cardSet"
          :card="card"
          :side="side"
        />
      </template>
    </CbTabs>
  </CbPanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CbButton from '../components/atoms/CbButton.vue'
import CbColorPicker from '../components/atoms/CbColorPicker.vue'
import CbDivider from '../components/atoms/CbDivider.vue'
import CbIcon from '../components/atoms/CbIcon.vue'
import CbPanel from '../components/atoms/CbPanel.vue'
import CbSelect from '../components/atoms/CbSelect.vue'
import CbSettingsHeading from '../components/atoms/CbSettingsHeading.vue'
import CbTabs from '../components/atoms/CbTabs.vue'
import CbTooltip from '../components/atoms/CbTooltip.vue'
import CbCornerRadiusFields from '../components/molecules/CbCornerRadiusFields.vue'
import CbNumberInput from '../components/molecules/CbNumberInput.vue'
import CbSizeFields from '../components/molecules/CbSizeFields.vue'
import { cardCornerRadiiOf, changeCardCornerRadii } from '../card/cardFormat'
import { colorFieldOf, type Card, type CardSet, type CardSide } from '../cardSets/cardSets'
import {
  changeCardSetBleed,
  changeCardSetColor,
  changeCardSetSize,
  previewCardSetColor,
} from '../cardSets/changeCardSet'
import CbLayerList from '../layers/CbLayerList.vue'
import { notStoredClass } from '../notStored/notStoredMark'
import { changePrintCount } from '../printCount/changePrintCount'

// The panel is already on the page while the card is still flying in. The
// groups are only built once it is really on screen, otherwise their entrance
// would already be over by the time anyone can see it.
// card ist die offene Karte, cardSet ihr Set – seine Elemente sind die Ebenen,
// die Liste stellt sie beim Sortieren um. side ist die Seite, die der Editor zeigt.
defineProps<{ isVisible: boolean; card: Card; cardSet: CardSet; side: CardSide }>()

const activeTab = ref('settings')

// Every group waits a moment longer than the one above it, so the panel builds
// itself up from top to bottom instead of appearing at once.
function riseDelay(step: number) {
  return { animationDelay: `${step * 60}ms` }
}

// Die Druckanzahl gehört zur Karte, Größe, Ecken und Anschnitt gehören zum Set
// (beide Seiten), die Farbe zur Seite des Sets. Die Einheit lebt vorerst nur im
// Panel und ändert noch nichts.
const unit = ref('mm')

const units = computed(() => [
  { value: 'cm', label: dictionary.cardEditor.unitCentimeters },
  { value: 'mm', label: dictionary.cardEditor.unitMillimeters },
  { value: 'in', label: dictionary.cardEditor.unitInches },
])

const tabs = computed(() => [
  { value: 'settings', label: dictionary.cardEditor.settingsTab },
  { value: 'layers', label: dictionary.cardEditor.layersTab },
])
</script>
