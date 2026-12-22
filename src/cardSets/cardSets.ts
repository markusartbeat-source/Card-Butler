import { ref } from 'vue'
import type { FullCardSet } from '../api/cardSets/cardSetsApi'
import type { ElementData } from '../api/elements/elementsApi'
import type { CornerRadii } from '../card/cornerRadii'
import type { CardElementValues } from '../cardElements/cardValues'
import { rememberImages } from '../images/knownImages'
import { inRememberedLayerOrder } from '../layers/layerOrder'
import { cardSetFromSnapshot } from './cardSetModel'
export { cardSetFromResource, cardSetElementFromResource, cardFromResource } from './cardSetModel'

// Eine Seite der Karte.
export type CardSide = 'front' | 'back'

export type Card = {
  id: string
  /** Platz der Karte in ihrem Set laut Backend, 0 = vorn. */
  position: number
  // What this card fills into the deck's elements.
  values: CardElementValues
  // How many copies of this card get printed. 1 is the normal card.
  printCount: number
}

// Ein Element des Sets mit seinen vollständigen Backend-Daten – der einzigen
// Quelle der Wahrheit, gezeichnet wird direkt daraus. Die Version geht beim
// Ändern als If-Match mit. savedData ist der zuletzt gespeicherte Stand als
// JSON, so speichert saveElement nur Änderungen. Die Drehung (Grad) kennt das
// Backend nicht – sie lebt nur hier und geht beim Neuladen verloren. side ist
// die Seite des Elements – das Backend führt sie nicht in data, sondern über die
// Liste der Seite, in der es steht.
export type CardSetElement = {
  id: string
  version: number
  data: ElementData
  savedData: string
  rotation: number
  side: CardSide
}

// Die gemeinsamen Einstellungen eines Kartensets, flach für die Oberfläche –
// das Backend verschachtelt sie (cardSetModel.ts übersetzt). Maße in mm.
export type CardSetData = {
  name: string
  width: number
  height: number
  /** Hintergrundfarbe der Vorderseite als `#RRGGBB` oder `#RRGGBBAA`. */
  color: string
  /** Hintergrundfarbe der Rückseite, Format wie color. */
  backColor: string
  bleedWidth: number
  bleedHeight: number
  cornerRadii: CornerRadii
}

/** Das Feld in CardSetData mit der Hintergrundfarbe einer Seite. */
export function colorFieldOf(side: CardSide): 'color' | 'backColor' {
  return side === 'back' ? 'backColor' : 'color'
}

// A project has many card sets, each with its own cards. Header, project page
// and the sets panel all read from this one list.
// data sind die Einstellungen des Sets aus dem Backend (Name, Maße, Farben,
// Anschnitt, Ecken), die Version geht beim Ändern als If-Match mit.
export type CardSet = {
  id: string
  version: number
  data: CardSetData
  cards: Card[]
  elements: CardSetElement[]
}

// Die Kartensets des geöffneten Projekts. null, solange sie nicht geladen sind.
export const cardSets = ref<CardSet[] | null>(null)

/** Das Set, in dem die Karte steht. */
export function findCardSetOfCard(cardId: string) {
  return cardSets.value?.find((cardSet) => cardSet.cards.some((card) => card.id === cardId))
}

/** Das Set, dem das Element gehört. */
export function findCardSetOfElement(elementId: string) {
  return cardSets.value?.find((cardSet) =>
    cardSet.elements.some((element) => element.id === elementId),
  )
}

/** Macht aus einem vollständigen Kartenset des Backends eins der App, samt
    Karten, Elementen, Texten und Bildern der Karten. Die Karten stehen in der
    Reihenfolge, die das Backend speichert (position). Die Elemente stehen so, wie
    ihre Ebenen zuletzt sortiert waren, sonst das neueste hinten, also obenauf.
    Name und Adresse der Bilder merkt sich die App projektweit. */
export function cardSetFromFullCardSet(fullCardSet: FullCardSet): CardSet {
  const cardSet = cardSetFromSnapshot(fullCardSet)
  rememberImages(fullCardSet.images)
  cardSet.elements = inRememberedLayerOrder(fullCardSet.cardCollection.id, cardSet.elements)
  return cardSet
}

/** The set the project page should scroll to as soon as it shows it. The header
    sets it, the page clears it once it has scrolled there. */
export const cardSetIdToShow = ref<string | null>(null)
