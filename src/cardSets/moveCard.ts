import { postOffice } from '../api/postOffice/postOffice'
import type { Card, CardSet } from './cardSets'
import { reloadCardVersionsAndPositions } from './reloadCardVersionsAndPositions'
import { writeCard } from './writeCard'

/** Der Platz im Backend direkt hinter dem neuen Vorgänger – ohne Vorgänger ganz
 *  vorn. So stimmt er auch, wenn das Backend noch Karten kennt, die hier schon
 *  fehlen (gelöscht, Rückgängig noch möglich). Rückt die Karte nach hinten,
 *  rückt der Vorgänger beim Herausnehmen um eins vor. */
function positionBehind(previousCard: Card | undefined, card: Card) {
  if (!previousCard) return 0
  return previousCard.position < card.position ? previousCard.position + 1 : previousCard.position
}

/** Speichert den neuen Platz einer gezogenen Karte – im Set steht sie da schon.
 *  Die anderen rücken im Backend nach, darum werden danach alle Plätze
 *  nachgeladen. Läuft hinter allen Änderungen an Karten des Sets; die Karte
 *  wird erst dann gesucht. */
export function moveCard(cardSet: CardSet, cardId: string) {
  return writeCard(
    cardSet,
    cardId,
    async (eTag) => {
      const index = cardSet.cards.findIndex((card) => card.id === cardId)
      const card = cardSet.cards[index]
      if (!card) return

      const position = positionBehind(cardSet.cards[index - 1], card)
      if (position === card.position) return

      await postOffice.cards.updateCard(cardId, { position }, eTag)
      await reloadCardVersionsAndPositions(cardSet)
    },
    cardSet.cards.map((card) => card.id),
  )
}
