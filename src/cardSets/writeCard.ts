import { ApiError } from '../api/postOffice/apiError'
import { postOffice } from '../api/postOffice/postOffice'
import { queueCardChange } from './cardChangeQueue'
import type { CardSet } from './cardSets'
import { reloadCardSet } from './loadCardSets'

/** Die eine Stelle, über die Änderungen an einer Karte ins Backend gehen. Läuft
 *  hinter den vorigen Änderungen der Karten aus queuedCardIds (ohne Angabe nur
 *  dieser). Holt dann das ETag der Karte frisch – jede Änderung an Karte,
 *  Elementen oder Set macht es ungültig – und gibt es write mit. Hat jemand
 *  anderes die Karte inzwischen geändert oder gelöscht, wird das Set neu
 *  geladen. Liefert, ob das geklappt hat – Fehler meldet schon die Poststelle
 *  per Toast. */
export function writeCard(
  cardSet: CardSet,
  cardId: string,
  write: (eTag: string) => Promise<unknown>,
  queuedCardIds = [cardId],
) {
  return queueCardChange(queuedCardIds, async () => {
    try {
      await write(await postOffice.cards.loadCardETag(cardId))
      return true
    } catch (error) {
      if (error instanceof ApiError && [404, 412].includes(error.status)) await reloadCardSet(cardSet)
      return false
    }
  })
}
