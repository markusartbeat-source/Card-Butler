import { postOffice } from '../api/postOffice/postOffice'
import { findCardSetOfCard, type Card } from '../cardSets/cardSets'
import { writeCard } from '../cardSets/writeCard'

// 0 heißt: Die Karte wird nicht gedruckt. Mehr als 99-mal geht nicht.
export const minPrintCount = 0
export const maxPrintCount = 99

// So lange nach der letzten Änderung wird gewartet, bevor gespeichert wird – ein
// Dreh am Mausrad sind viele einzelne Schritte.
const pauseInMilliseconds = 1000

// Speicherungen, die noch auf die Pause warten – je Karte eine.
const waitingSaves = new Map<string, ReturnType<typeof setTimeout>>()

/** Setzt, wie oft die Karte gedruckt wird – gerundet und begrenzt auf die
 *  erlaubten Werte. Gespeichert wird nach einer Pause, jeder weitere Aufruf
 *  schiebt das hinaus. */
export function changePrintCount(card: Card, printCount: number) {
  card.printCount = Math.min(maxPrintCount, Math.max(minPrintCount, Math.round(printCount)))

  clearTimeout(waitingSaves.get(card.id))
  const save = () => {
    waitingSaves.delete(card.id)
    savePrintCount(card.id)
  }
  waitingSaves.set(card.id, setTimeout(save, pauseInMilliseconds))
}

/** Schickt die neueste Druckanzahl ins Backend; die anderen Karten rücken dabei
 *  nicht. Die Karte wird erst gesucht, wenn sie an der Reihe ist: Wurde ihr Set
 *  inzwischen neu geladen, ist sie ein neues Objekt. */
function savePrintCount(cardId: string) {
  const cardSet = findCardSetOfCard(cardId)
  if (!cardSet) return

  writeCard(cardSet, cardId, async (eTag) => {
    const card = cardSet.cards.find((card) => card.id === cardId)
    if (card) await postOffice.cards.updateCard(cardId, { printCount: card.printCount }, eTag)
  })
}
