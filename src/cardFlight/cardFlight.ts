import { ref, shallowRef } from 'vue'
import { isMotionReduced } from '../animation/reducedMotion'
import type { CardSet } from '../cardSets/cardSets'
import type { FloatingPath } from '../components/atoms/CbFloating.vue'

// Beim Öffnen eines Projekts bleiben nur die Karten seiner Kachel stehen und
// kommen nach vorn, bis es geladen ist. Dann fliegen sie an ihre Plätze auf der
// Projektseite. Gezeichnet werden sie in einer eigenen Ebene über der App
// (CbCardFlight), darum überstehen sie den Seitenwechsel.

/** Wie die Vorschaukarten schweben: die erste vorn, dann links und rechts. */
export const fanPaths: FloatingPath[] = ['front', 'left', 'right']

/** Wie eine Karte auf dem Bildschirm liegt: ihre Mitte in px, Drehung in Grad. */
export type CardPose = { centerX: number; centerY: number; rotation: number }

export type CardFlight = {
  projectId: string
  /** Das Set mit den Karten, die fliegen. */
  cardSet: CardSet
  zoom: number
  /** Start jeder Karte, in der Reihenfolge der Karten. */
  startPoses: CardPose[]
  /** Unterkante der Kachel-Vorschau in px, sie schneidet die Karten ab. */
  previewBottom: number
}

/** Der laufende Flug, sonst null. */
export const cardFlight = shallowRef<CardFlight | null>(null)

/** Ob Header und Seite ausgeblendet sind – vom Klick bis zur Landung. */
export const isAppHidden = ref(false)

/** Startet den Flug. Sind Animationen aus, öffnet sich das Projekt ohne ihn. */
export function startCardFlight(flight: CardFlight) {
  if (isMotionReduced.value || cardFlight.value || !flight.startPoses.length) return
  cardFlight.value = flight
  isAppHidden.value = true
}

export function endCardFlight() {
  isAppHidden.value = false
  cardFlight.value = null
}
