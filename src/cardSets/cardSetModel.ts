import type {
  CardCollectionInput,
  CardCollectionResource,
  FullCardSet,
} from '../api/cardSets/cardSetsApi'
import type { CardResource } from '../api/cards/cardsApi'
import type { ElementResource } from '../api/elements/elementsApi'
import type { Card, CardSet, CardSetData, CardSetElement, CardSide } from './cardSets'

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

export function cardSetElementFromResource(
  source: ElementResource,
  side: CardSide,
): CardSetElement {
  const { id, projectId, cardCollectionId, version, audit, ...data } = source
  return { id, version, data, savedData: JSON.stringify(data), rotation: 0, side }
}

export function cardFromResource(source: CardResource): Card {
  const { id, position, printCount } = source
  return { id, position, printCount, values: {} }
}

export function cardSetFromSnapshot(snapshot: FullCardSet): CardSet {
  // Das Backend liefert die Karten schon nach position sortiert.
  const cards = snapshot.cards.map(cardFromResource)
  for (const { cardId, elementId, text, imageId } of snapshot.cardElementValues) {
    const card = cards.find((card) => card.id === cardId)
    if (card) card.values[elementId] = { text, imageId }
  }
  // Beide Seiten in einer Liste, jedes Element kennt seine Seite.
  const { front, back } = snapshot.cardCollection.template
  const elements = [
    ...front.elements.map((source) => ({ source, side: 'front' as const })),
    ...back.elements.map((source) => ({ source, side: 'back' as const })),
  ]
    .sort(
      (first, second) =>
        Date.parse(first.source.audit.createdAt) - Date.parse(second.source.audit.createdAt),
    )
    .map(({ source, side }) => cardSetElementFromResource(source, side))
  return { ...cardSetFromResource(snapshot.cardCollection), cards, elements }
}
