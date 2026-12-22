import { postOffice } from '../api/postOffice/postOffice'
import { cardFormat } from '../card/cardFormat'
import { uniformCornerRadii } from '../card/cornerRadii'
import { cardCollectionInputFromData } from './cardSetModel'
import { cardSetFromResource, cardSets } from './cardSets'
import { createCard } from './createCard'

// Anschnitt neuer Sets in mm, auf jeder Seite.
const defaultBleed = 3

/** Hintergrundfarbe neuer Sets aus colors.css, als `#rrggbb` – nur so nimmt
 *  sie das Backend. Der Browser rechnet sie um, denn der fertige Build kann
 *  z.B. `#ffffff` zu `#fff` kürzen. */
function defaultCardSetColor() {
  const context = document.createElement('canvas').getContext('2d')!
  context.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-card-default')
    .trim()
  return String(context.fillStyle)
}

/** Legt im Projekt ein Kartenset mit einer Karte an und nimmt es in die Liste
 *  auf. Sein Name zählt von den vorhandenen Sets weiter, beide Seiten haben
 *  dieselbe Farbe. Liefert das neue Set oder null –
 *  Fehler meldet schon die Poststelle per Toast. */
export async function createCardSet(projectId: string) {
  const color = defaultCardSetColor()
  try {
    const cardSetResource = await postOffice.cardSets.createCardSet(
      projectId,
      cardCollectionInputFromData({
        name: dictionary.cardSets.cardSetName((cardSets.value?.length ?? 0) + 1),
        width: cardFormat.value.width,
        height: cardFormat.value.height,
        color,
        backColor: color,
        bleedWidth: defaultBleed,
        bleedHeight: defaultBleed,
        cornerRadii: uniformCornerRadii(cardFormat.value.cornerRadius),
      }),
    )

    // Die Karte kommt dazu, bevor das Set erscheint – so steht es gleich
    // vollständig da. Klappt das nicht, zeigt es das Set trotzdem: Es gibt es ja.
    const cardSet = cardSetFromResource(cardSetResource)
    await createCard(cardSet)
    cardSets.value?.push(cardSet)
    return cardSet
  } catch {
    return null
  }
}
