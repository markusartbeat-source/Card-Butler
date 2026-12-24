<template>
  <!-- While closing, clicks go through to the grid so the next card can be
       picked right away. -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center"
    :class="{ 'pointer-events-none': isClosing }"
  >
    <!-- Own layer, so fading it does not fade the card as well. -->
    <CbDimLayer ref="backdrop" class="absolute inset-0" @click="startClosing" />

    <!-- Padding matches the settings panel, so the card sits in the middle of
         the space left of it instead of the middle of the screen.
         A press that misses an element drops the selection again. -->
    <div
      class="relative flex flex-col items-center gap-6 pr-88"
      @pointerdown="clearSelectionOnMiss"
    >
      <CbToolbar
        :elements="cardToolbarElements"
        class="transition-opacity"
        :class="fadeInClasses"
        @select="addElementFromToolbar"
        @press="startDragFromToolbar"
      />

      <!-- The ring is placed next to the flying wrapper, so it stays put while
           the card moves. -->
      <div class="relative">
        <CbCardOrnament class="transition-opacity" :class="fadeInClasses" />

        <!-- Beim Zuschneiden zoomt das Mausrad das Bild statt der Anzahl.
             Der Anschnitt geht im Flug auf und beim Rückflug wieder zu. -->
        <div
          ref="cardWrapper"
          class="relative"
          @wheel="!croppedPictureId && changePrintCountByWheel(card, $event)"
        >
          <CbCard
            :id="card.id"
            :elements="cardSet.elements"
            :card-set="cardSet"
            :values="card.values"
            :side="side"
            :zoom="editorZoom"
            show-bleed
            show-cut-line
            :cover-bleed="isBleedCovered"
            :style="bleedTransition"
            :class="{ 'opacity-50': card.printCount === 0 }"
            mark-empty-elements
            editable-elements
            @change-element-value="(elementId, text) => changeCardText(card, elementId, text)"
          >
            <!-- The cursors of people standing on exactly this card. -->
            <slot />
          </CbCard>
          <!-- Shows while Alt + wheel changes the count. Die Ecken folgen der
               Karte, umgerechnet auf ihren Zoom. It appears at once and fades
               out when it goes. -->
          <Transition
            leave-active-class="transition-opacity duration-300"
            leave-to-class="opacity-0"
          >
            <CbPrintCountOverlay
              v-if="card.id === printCountOverlayCardId"
              :count="card.printCount"
              class="absolute inset-0"
              :style="{ borderRadius: cornerRadiiStyle(cardCornerRadiiOf(cardSet.id), editorZoom) }"
            />
          </Transition>
        </div>

        <!-- Next to the flying wrapper, not inside it: the wrapper is scaled
             while the card flies, which would squeeze the handles with it.
             Beim Zuschneiden bleibt der Rahmen fest, nur das Bild hat Anfasser. -->
        <CbPictureCropTransform
          v-if="croppedPictureId"
          :card="card"
          :card-node="cardWrapper"
          :element-id="croppedPictureId"
        />
        <CbElementTransform v-else :card="cardWrapper" />
      </div>

      <CbButton
        class="min-w-64 transition-opacity"
        :class="fadeInClasses"
        @click="startClosing"
      >
        {{ dictionary.general.save }}
      </CbButton>
    </div>

    <!-- Ist ein Element ausgewählt, zeigt das Panel statt der Karte dessen
         Einstellungen. -->
    <div class="absolute top-8 right-8 bottom-8 w-80 transition-opacity" :class="fadeInClasses">
      <CbElementSettingsPanel
        v-if="selectedElement"
        :key="selectedElement.id"
        :element-id="selectedElement.id"
        :card="card"
        class="h-full"
      />
      <CbCardSettingsPanel
        v-else
        class="h-full"
        :is-visible="areControlsVisible"
        :card="card"
        :card-set="cardSet"
        :side="side"
      />
    </div>

    <!-- Nur Größe und Name zählen, die Lage gibt der Zeiger vor. -->
    <CbNewElementPreview
      v-if="dragPosition && draggedElementData"
      :x="dragPosition.x"
      :y="dragPosition.y"
      :element="draggedElementData"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import CbButton from '../atoms/CbButton.vue'
import CbCard from '../atoms/CbCard.vue'
import CbCardOrnament from '../atoms/CbCardOrnament.vue'
import CbDimLayer from '../atoms/CbDimLayer.vue'
import CbToolbar from '../molecules/CbToolbar.vue'
import { cardToolbarElements, cardTools, type CardTool } from '../molecules/cardToolbarElements'
import { animationDuration } from '../../animation/reducedMotion'
import CbCardSettingsPanel from '../../cardSettings/CbCardSettingsPanel.vue'
import CbElementTransform from '../../elementTransform/CbElementTransform.vue'
import { cardCornerRadiiOf, editorZoom } from '../../card/cardFormat'
import { findCardSurface } from '../../card/cardSurface'
import { cornerRadiiStyle } from '../../card/cornerRadii'
import CbElementSettingsPanel from '../../cardElements/CbElementSettingsPanel.vue'
import { changeCardText, saveWaitingCardTexts } from '../../cardElements/cardValues'
import { createElement } from '../../cardElements/createElement'
import { stopShine } from '../../cardElements/elementShine'
import { deleteElement } from '../../cardElements/deleteElement'
import { newElementData } from '../../cardElements/newElementData'
import { deleteWithUndo } from '../../deletion/deleteWithUndo'
import { undoDeletionOnKey } from '../../deletion/undoDeletionOnKey'
import { isInInputField } from '../../keyboard/isInInputField'
import CbPictureCropTransform from '../../cardElements/picture/CbPictureCropTransform.vue'
import CbNewElementPreview from '../../cardElements/newElementDrag/CbNewElementPreview.vue'
import { useNewElementDrag } from '../../cardElements/newElementDrag/useNewElementDrag'
import {
  clearElementSelection,
  clearSelectionOnMiss,
  isEditingSelectedElement,
  selectedElementId,
  selectElement,
  stepBackElementSelection,
} from '../../elementTransform/elementSelection'
import CbPrintCountOverlay from '../../printCount/CbPrintCountOverlay.vue'
import { changePrintCountByWheel } from '../../printCount/changePrintCountByWheel'
import { printCountOverlayCardId } from '../../printCount/printCountOverlayState'
import type { Card, CardSet, CardSide } from '../../cardSets/cardSets'
import type { ElementType } from '../../api/elements/elementsApi'

const props = defineProps<{
  card: Card
  // Das Set der Karte – ihm gehören die Elemente.
  cardSet: CardSet
  // Die Karte in der Übersicht – dort startet und landet der Flug.
  gridCard: HTMLElement
  // Die Seite, die der Editor zeigt.
  side: CardSide
}>()

const emit = defineEmits<{ close: [] }>()

const flightDurationInMilliseconds = animationDuration(350)

// Der Anschnitt ist beim Abflug verdeckt und geht im Gleichschritt mit dem Flug
// auf und zu – gleich lang, gleich gebremst.
const isBleedCovered = ref(true)
const bleedTransition = {
  transitionDuration: `${flightDurationInMilliseconds}ms`,
  transitionTimingFunction: 'ease-out',
}

const cardWrapper = useTemplateRef<HTMLElement>('cardWrapper')
const backdrop = useTemplateRef<InstanceType<typeof CbDimLayer>>('backdrop')

// Button, tool bar and settings panel only show up once the card has landed.
const areControlsVisible = ref(false)
// They fade in gently, but disappear at once so they do not disturb the
// card flying back to the grid.
const fadeInClasses = computed(() =>
  areControlsVisible.value
    ? 'opacity-100 duration-300'
    : 'pointer-events-none opacity-0 duration-0',
)

const isClosing = ref(false)

// Das ausgewählte Element dieses Sets.
const selectedElement = computed(() =>
  props.cardSet.elements.find((element) => element.id === selectedElementId.value),
)

// Das Bild-Element, das gerade zugeschnitten wird (2. Stufe beim Bild), sonst null.
const croppedPictureId = computed(() =>
  isEditingSelectedElement.value && selectedElement.value?.data.type === 'PICTURE'
    ? selectedElement.value.id
    : null,
)

// Wer das Feld verlässt, wartet nicht auf die Pause. Nicht beim Verlust des
// Fokus: Ziehen an der Kante nimmt ihn, das Tippen geht aber weiter.
watch(isEditingSelectedElement, (isEditing) => {
  if (!isEditing) saveWaitingCardTexts()
})

// Legt das Element des Werkzeugs mit der Mitte auf diesem Punkt der gezeigten
// Seite (mm) an und wählt es gleich aus. Werkzeuge ohne Element haben noch keine
// Funktion.
async function addElementAt(tool: CardTool, centerX: number, centerY: number) {
  const data = newElementData(tool, centerX, centerY)
  if (!data) return
  const createdElement = await createElement(props.cardSet, props.side, data)
  if (createdElement) selectElement(createdElement.id)
}

// Ein Klick auf ein Werkzeug legt sein Element in der Kartenmitte an.
function addElementFromToolbar(index: number) {
  const { width, height } = props.cardSet.data
  addElementAt(cardTools[index], width / 2, height / 2)
}

// Das Werkzeug, das gerade aus der Toolbar gezogen wird.
const draggedTool = ref<CardTool | null>(null)
const draggedElementData = computed(
  () => draggedTool.value && newElementData(draggedTool.value, 0, 0),
)

// Ablegen legt das Element dort an – seine Mitte liegt unter dem Zeiger.
const { dragPosition, startDrag } = useNewElementDrag(cardWrapper, (centerX, centerY) => {
  if (draggedTool.value) addElementAt(draggedTool.value, centerX, centerY)
})

function startDragFromToolbar(index: number, event: PointerEvent) {
  const tool = cardTools[index]
  if (!newElementData(tool, 0, 0)) return
  draggedTool.value = tool
  startDrag(event)
}

// Keeps the closing flight, so an early unmount can drop its finish handler.
let closingFlight: Animation | null = null

// Fade the darkened, blurred layer in and out along with the card's flight.
function playBackdropFade(direction: 'in' | 'out') {
  const steps = [{ opacity: 0 }, { opacity: 1 }]

  backdrop.value?.$el.animate(direction === 'in' ? steps : [...steps].reverse(), {
    duration: flightDurationInMilliseconds,
    easing: 'ease-out',
    fill: 'forwards',
  })
}

// Fly the card between its place in the grid and the center of the screen.
// Gemessen wird die Kartenfläche ohne Anschnitt, so deckt sie sich mit der Karte
// in der Übersicht. Der Anschnitt ist ringsum gleich breit, ihre Mitte ist also
// die des Wrappers, um die er sich skaliert. Die Karte in der Übersicht wird
// jedes Mal neu gemessen: Ändert sich die Größe des Sets, steht sie danach
// woanders.
function playFlight(direction: 'in' | 'out') {
  const wrapper = cardWrapper.value
  const surface = findCardSurface(wrapper)
  if (!wrapper || !surface) return null

  const target = surface.getBoundingClientRect()
  const start = props.gridCard.getBoundingClientRect()
  const moveX = start.left + start.width / 2 - (target.left + target.width / 2)
  const moveY = start.top + start.height / 2 - (target.top + target.height / 2)
  const scaleX = start.width / target.width
  const scaleY = start.height / target.height

  const inGrid = { transform: `translate(${moveX}px, ${moveY}px) scale(${scaleX}, ${scaleY})` }
  const inCenter = { transform: 'translate(0px, 0px) scale(1, 1)' }

  return wrapper.animate(direction === 'in' ? [inGrid, inCenter] : [inCenter, inGrid], {
    duration: flightDurationInMilliseconds,
    easing: 'ease-out',
    fill: 'forwards',
  })
}

// Only tell the page to remove us once the card is back on its grid spot.
function startClosing() {
  if (isClosing.value) return
  isClosing.value = true
  areControlsVisible.value = false
  isBleedCovered.value = true
  // The handles vanish at once, like the other controls, instead of flying
  // back to the grid along with the card.
  clearElementSelection()

  playBackdropFade('out')

  closingFlight = playFlight('out')
  if (!closingFlight) return emit('close')
  closingFlight.onfinish = () => emit('close')
}

// Escape nimmt erst die Auswahl schrittweise zurück, zuletzt schließt es den
// Editor. Hat schon ein Dialog oder eine Liste von Ark das Escape genommen
// (defaultPrevented), war das die Stufe – sonst ginge es zwei zurück.
function stepBackOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  if (!stepBackElementSelection()) startClosing()
}

// Entf/Rücktaste löscht das ausgewählte Element – nicht beim Bearbeiten und nicht,
// wenn ein Eingabefeld die Taste braucht. Es verschwindet aus dem Set und damit
// von allen Karten, „Rückgängig“ setzt es an seine alte Stelle in der
// Stapelreihenfolge. Der Toast nennt, was gelöscht wurde.
function deleteSelectedElementOnKey(event: KeyboardEvent) {
  if (!['Delete', 'Backspace'].includes(event.key)) return
  const elementToDelete = selectedElement.value
  if (!elementToDelete || isEditingSelectedElement.value || isInInputField(event)) return

  event.preventDefault()
  clearElementSelection()
  const { cardSet } = props
  const deletedMessages: Record<ElementType, string> = {
    TEXT: dictionary.cardEditor.textElementDeleted,
    PICTURE: dictionary.cardEditor.pictureElementDeleted,
    SQUARE: dictionary.cardEditor.squareElementDeleted,
    CIRCLE: dictionary.cardEditor.circleElementDeleted,
    LINE: dictionary.cardEditor.lineElementDeleted,
  }
  const deletedMessage = deletedMessages[elementToDelete.data.type]
  deleteWithUndo(cardSet.elements, elementToDelete, deletedMessage, (element) =>
    deleteElement(cardSet, element),
  )
}

onMounted(() => {
  // A click in the grid also runs through an element, so we start clean.
  clearElementSelection()

  playBackdropFade('in')

  const animation = playFlight('in')
  if (animation) animation.onfinish = () => (areControlsVisible.value = true)
  else areControlsVisible.value = true
  // playFlight hat die Karte schon vermessen, der Browser kennt den verdeckten
  // Anschnitt also schon – darum gleitet er jetzt auf, statt zu springen.
  isBleedCovered.value = false

  window.addEventListener('keydown', stepBackOnEscape)
  window.addEventListener('keydown', deleteSelectedElementOnKey)
  window.addEventListener('keydown', undoDeletionOnKey)
})

onUnmounted(() => {
  // A card picked mid-close replaces us — that close must not fire any more.
  if (closingFlight) closingFlight.onfinish = null
  stopShine()
  window.removeEventListener('keydown', stepBackOnEscape)
  window.removeEventListener('keydown', deleteSelectedElementOnKey)
  window.removeEventListener('keydown', undoDeletionOnKey)
})
</script>
