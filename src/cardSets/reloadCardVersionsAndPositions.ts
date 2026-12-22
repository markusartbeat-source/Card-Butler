import { postOffice } from '../api/postOffice/postOffice'
import type { CardSet } from './cardSets'

/** Übernimmt Version und Platz aller Karten des Sets aus dem Backend – nötig,
 *  wenn Karten nachgerückt sind. Eine reine Kartenliste hat das Backend nicht,
 *  darum kommen sie aus dem vollständigen Set. Die Reihenfolge im Set bleibt,
 *  wie sie ist, sonst spränge eine Karte zurück, deren Verschieben noch wartet.
 *  Wirft bei Fehlern, die Poststelle meldet sie schon per Toast. */
export async function reloadCardVersionsAndPositions(cardSet: CardSet) {
  const { cards: cardResources } = await postOffice.cardSets.loadFullCardSet(cardSet.id)
  for (const card of cardSet.cards) {
    const cardResource = cardResources.find((resource) => resource.id === card.id)
    if (!cardResource) continue
    card.version = cardResource.version
    card.position = cardResource.position
  }
}
