import type { ElementData } from '../api/elements/elementsApi'
import { postOffice } from '../api/postOffice/postOffice'
import { cardSetElementFromResource, type CardSet, type CardSide } from '../cardSets/cardSets'

/** Legt im Set ein Element auf einer Seite an und hängt es hinten an, also
 *  obenauf. Liefert die Antwort des Backends oder null – Fehler meldet schon die
 *  Poststelle per Toast. */
export async function createElement(cardSet: CardSet, side: CardSide, data: ElementData) {
  try {
    const elementResource = await postOffice.elements.createElement(cardSet.id, side, data)
    cardSet.elements.push(cardSetElementFromResource(elementResource, side))
    return elementResource
  } catch {
    return null
  }
}
