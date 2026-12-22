import { postOffice } from '../api/postOffice/postOffice'
import type { Card, CardSet } from './cardSets'
import { reloadCardVersionsAndPositions } from './reloadCardVersionsAndPositions'
import { writeCard } from './writeCard'

/** Löscht eine Karte im Backend – aus dem Set ist sie da schon raus. Die Karten
 *  dahinter rücken im Backend nach, darum werden danach die Plätze nachgeladen.
 *  Läuft hinter allen Änderungen an Karten des Sets. Liefert, ob das geklappt hat. */
export function deleteCard(cardSet: CardSet, card: Card) {
  return writeCard(
    cardSet,
    card.id,
    async (eTag) => {
      await postOffice.cards.deleteCard(card.id, eTag)
      // Die Karte ist weg; scheitert nur das Nachladen, meldet das die Poststelle.
      await reloadCardVersionsAndPositions(cardSet).catch(() => {})
    },
    [card.id, ...cardSet.cards.map(({ id }) => id)],
  )
}
