// Alles, was das Backend über Kartenwerte weiß und mit ihnen macht. Ein Wert ist
// der Inhalt eines Elements auf genau einer Karte – `cardId` ist die Karte.
import type { Resource } from '../postOffice/resource'
import { postOffice } from '../postOffice/transport'

// Was ein Wert speichert: bei Textfeldern den Text, bei Bildern das Bild.
export type ValueData = {
  text: string | null
  imageId: string | null
}

export type ValueResource = Resource<ValueData> & { cardId: string; elementId: string }

/** Setzt den Wert eines Elements auf einer Karte. `cardETag` ist das ETag der
 *  Karte aus loadCardETag – ist es veraltet, antwortet das Backend mit 412. */
function setValue(cardId: string, elementId: string, value: ValueData, cardETag: string) {
  return postOffice.request<ValueResource>(
    `/api/cards/${encodeURIComponent(cardId)}/values/${encodeURIComponent(elementId)}`,
    { method: 'PUT', body: value, eTag: cardETag },
  )
}

/** Fach `values` der Poststelle, Aufruf als `postOffice.values.…()`. */
export const valuesApi = { setValue }
