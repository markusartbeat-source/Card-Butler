import type {
  CardCollectionInput,
  CardCollectionResource,
  FullCardSet,
} from '../api/cardSets/cardSetsApi'
import type { CardResource } from '../api/cards/cardsApi'
import type { ElementResource } from '../api/elements/elementsApi'
import type { Card, CardSet, CardSetData, CardSetElement } from './cardSets'

// Nur der Bearbeitungszustand der UI wird aufgebaut. Die API-Objekte behalten
// ihre aktuelle Fachstruktur; es gibt keine Rueckabbildung ins alte API-Format.

/** Die Einstellungen eines Sets aus dem Backend, flach für die Oberfläche. Das
 *  Frontend kennt je Set eine Farbe – die der Vorderseite. */
export function cardSetDataFromResource({ name, template }: CardCollectionResource): CardSetData {
  const { width, height, bleedWidth, bleedHeight, cornerRadii } = template.format
  const color = template.front.backgroundColor
  return { name, width, height, color, bleedWidth, bleedHeight, cornerRadii }
}

/** Die flachen Einstellungen eines Sets so, wie das Backend sie zum Anlegen und
 *  Ändern erwartet. Die Rückseite hat eine eigene Farbe, ohne Angabe die der
 *  Vorderseite. */
export function cardCollectionInputFromData(
  data: CardSetData,
  backColor = data.color,
): CardCollectionInput {
  const { name, width, height, color, bleedWidth, bleedHeight, cornerRadii } = data
  return {
    name,
    template: {
      format: { width, height, bleedWidth, bleedHeight, cornerRadii },
      front: { backgroundColor: color },
      back: { backgroundColor: backColor },
    },
  }
}

export function cardSetFromResource(source: CardCollectionResource): CardSet {
  const { id, version } = source
  return { id, version, data: cardSetDataFromResource(source), cards: [], elements: [] }
}

export function cardSetElementFromResource(source: ElementResource): CardSetElement {
  const { id, projectId, cardCollectionId, version, audit, ...data } = source
  return { id, version, data, savedData: JSON.stringify(data), rotation: 0 }
}

export function cardFromResource(source: CardResource): Card {
  const { id, version, position, printCount } = source
  return { id, version, position, printCount, values: {} }
}

export function cardSetFromSnapshot(snapshot: FullCardSet): CardSet {
  // Das Backend liefert die Karten schon nach position sortiert.
  const cards = snapshot.cards.map(cardFromResource)
  for (const { cardId, elementId, text, imageId } of snapshot.cardElementValues) {
    const card = cards.find((card) => card.id === cardId)
    if (card) card.values[elementId] = { text, imageId }
  }
  // Nur die Vorderseite – die Rückseite kennt das Frontend noch nicht.
  const elements = [...snapshot.cardCollection.template.front.elements]
    .sort((a, b) => Date.parse(a.audit.createdAt) - Date.parse(b.audit.createdAt))
    .map(cardSetElementFromResource)
  return { ...cardSetFromResource(snapshot.cardCollection), cards, elements }
}
