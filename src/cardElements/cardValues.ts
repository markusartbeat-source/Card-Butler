import { postOffice } from '../api/postOffice/postOffice'
import type { ValueData } from '../api/values/valuesApi'
import { findCardSetOfCard, type Card } from '../cardSets/cardSets'
import { writeCard } from '../cardSets/writeCard'

// Was eine Karte in die Elemente ihres Sets einträgt, je Element-id – wie im
// Backend: bei Textfeldern den Text, bei Bild-Elementen das Bild. Gespeichert
// wird immer nur der eine geänderte Wert.
export type CardElementValues = Record<string, ValueData>

// So lange nach dem letzten Tastendruck wird gewartet, bevor gespeichert wird.
const typingPauseInMilliseconds = 1000

// Speicherungen, die noch auf die Tipp-Pause warten – je Karte und Feld eine.
const waitingSaves = new Map<string, { timer: ReturnType<typeof setTimeout>; save: () => void }>()

/** Setzt den Text eines Textfelds nur auf dieser Karte. Gespeichert wird nach
 *  einer Tipp-Pause, jeder weitere Aufruf für dasselbe Feld schiebt das hinaus. */
export function changeCardText(card: Card, elementId: string, text: string) {
  card.values[elementId] = { text, imageId: null }

  const key = `${card.id}/${elementId}`
  clearTimeout(waitingSaves.get(key)?.timer)
  const save = () => {
    waitingSaves.delete(key)
    saveCardValue(card.id, elementId)
  }
  waitingSaves.set(key, { timer: setTimeout(save, typingPauseInMilliseconds), save })
}

/** Speichert alle Texte, die noch auf die Tipp-Pause warten, sofort. */
export function saveWaitingCardTexts() {
  for (const { timer, save } of waitingSaves.values()) {
    clearTimeout(timer)
    save()
  }
}

/** Zeigt im Bild-Element nur auf dieser Karte dieses Bild und speichert das.
 *  Ist es schon gewählt, passiert nichts. */
export function chooseCardPicture(card: Card, elementId: string, imageId: string) {
  if (card.values[elementId]?.imageId === imageId) return

  card.values[elementId] = { text: null, imageId }
  saveCardValue(card.id, elementId)
}

/** Schickt den neuesten Wert eines Elements auf einer Karte ins Backend. Die
 *  Karte wird erst gesucht, wenn sie an der Reihe ist: Wurde ihr Set inzwischen
 *  neu geladen, ist sie ein neues Objekt. */
function saveCardValue(cardId: string, elementId: string) {
  const cardSet = findCardSetOfCard(cardId)
  if (!cardSet) return

  return writeCard(cardSet, cardId, async (eTag) => {
    const value = cardSet.cards.find((card) => card.id === cardId)?.values[elementId]
    if (value) await postOffice.values.setValue(cardId, elementId, value, eTag)
  })
}
