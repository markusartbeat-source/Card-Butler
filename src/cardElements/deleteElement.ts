import { ApiError } from '../api/postOffice/apiError'
import { postOffice } from '../api/postOffice/postOffice'
import { queueCardChange } from '../cardSets/cardChangeQueue'
import type { Card, CardSet, CardSetElement } from '../cardSets/cardSets'
import { reloadCardSet } from '../cardSets/loadCardSets'

/** Löscht ein Element im Backend – aus dem Set ist es da schon raus. Das Backend
 *  löscht dabei auch die Werte der Karten zu diesem Element. Liefert, ob das
 *  geklappt hat – Fehler meldet schon die Poststelle per Toast. */
export function deleteElement(cardSet: CardSet, element: CardSetElement) {
  const hasValue = (card: Card) => element.id in card.values
  const cardIdsWithValue = cardSet.cards.filter(hasValue).map((card) => card.id)

  // Laufende Speicherungen dieser Karten erst abwarten, spätere warten hierauf.
  return queueCardChange(cardIdsWithValue, async () => {
    try {
      await postOffice.elements.deleteElement(element.id, element.version)
      // Die Karten erst jetzt suchen: Wurde das Set inzwischen neu geladen, sind
      // es neue Objekte.
      for (const card of cardSet.cards.filter(hasValue)) delete card.values[element.id]
      return true
    } catch (error) {
      // Jemand anderes hat das Element inzwischen geändert oder gelöscht.
      if (error instanceof ApiError && [404, 412].includes(error.status)) await reloadCardSet(cardSet)
      return false
    }
  })
}
