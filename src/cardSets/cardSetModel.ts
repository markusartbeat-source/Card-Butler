import type { CardCollectionResource, FullCardSet } from '../api/cardSets/cardSetsApi'
import type { CardResource } from '../api/cards/cardsApi'
import type { ElementResource } from '../api/elements/elementsApi'
import type { Card, CardSet, CardSetElement } from './cardSets'

// Nur der Bearbeitungszustand der UI wird aufgebaut. Die API-Objekte behalten
// ihre aktuelle Fachstruktur; es gibt keine Rueckabbildung ins alte API-Format.
export function cardSetFromResource(source: CardCollectionResource): CardSet {
  const { id, version, name, template } = source
  const { width, height, bleedWidth, bleedHeight } = template.format
  // Das Frontend kennt je Set eine Farbe – die der Vorderseite.
  const color = template.front.backgroundColor
  return {
    id, version, data: { name, width, height, color, bleedWidth, bleedHeight },
    cards: [], elements: [],
  }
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
