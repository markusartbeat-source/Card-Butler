// Alles, was das Backend über Kartensets weiß und mit ihnen macht. Im Backend
// heißen sie Kartensammlungen (CardCollection).
import type { CornerRadii } from '../../card/cornerRadii'
import type { CardResource } from '../cards/cardsApi'
import type { ElementResource } from '../elements/elementsApi'
import type { ImageResource } from '../images/imagesApi'
import type { Resource } from '../postOffice/resource'
import { postOffice } from '../postOffice/transport'
import type { ValueResource } from '../values/valuesApi'

// Die gemeinsamen Einstellungen eines Kartensets. Maße in mm.
export type CardSetData = {
  name: string
  width: number
  height: number
  /** Hintergrundfarbe der Karten als `#RRGGBB` oder `#RRGGBBAA`. */
  color: string
  bleedWidth: number
  bleedHeight: number
}

export type CardSetResource = Resource<CardSetData>

// Größe, Anschnitt und Ecken der Karten eines Sets, in mm.
export type CardCollectionFormat = {
  width: number
  height: number
  bleedWidth: number
  bleedHeight: number
  cornerRadii: CornerRadii
}

// Eine Seite der Karten eines Sets.
export type CardCollectionSide = {
  /** Hintergrundfarbe als `#RRGGBB` oder `#RRGGBBAA`. */
  backgroundColor: string
  elements: ElementResource[]
}

// Ein Kartenset, wie das Backend es liefert: Name und die Vorlage, die für alle
// seine Karten gilt.
export type CardCollectionResource = Resource<{
  name: string
  template: { format: CardCollectionFormat; front: CardCollectionSide; back: CardCollectionSide }
}>

// Ein Kartenset mit allem, was dazugehört, auf einem Stand (im Backend
// „Snapshot“). Das Backend liefert noch mehr (revision, comments) – hier steht
// nur, was die App schon nutzt.
export type FullCardSet = {
  cardCollection: CardCollectionResource
  cards: CardResource[]
  /** Die Werte aller Karten des Sets. */
  cardElementValues: ValueResource[]
  /** Die Bilder, die Elemente oder Karten des Sets zeigen. */
  images: ImageResource[]
}

/** Lädt alle Kartensets eines Projekts – in keiner festen Reihenfolge. */
function loadCardSets(projectId: string) {
  return postOffice.request<CardCollectionResource[]>(
    `/api/projects/${encodeURIComponent(projectId)}/card-collections`,
  )
}

/** Legt im Projekt ein Kartenset an. */
function createCardSet(projectId: string, cardSetData: CardSetData) {
  return postOffice.request<CardCollectionResource>(
    `/api/projects/${encodeURIComponent(projectId)}/sets`,
    { method: 'POST', body: cardSetData },
  )
}

/** Lädt ein Kartenset samt Karten (nach position sortiert) und Elementen (in
 *  keiner festen Reihenfolge). */
function loadFullCardSet(cardSetId: string) {
  return postOffice.request<FullCardSet>(
    `/api/card-collections/${encodeURIComponent(cardSetId)}/snapshot`,
  )
}

/** Lädt ein Kartenset ohne Karten und Elemente, z.B. um seine aktuelle Version
 *  zu erfahren. */
function loadCardSet(cardSetId: string) {
  return postOffice.request<CardSetResource>(`/api/sets/${encodeURIComponent(cardSetId)}`)
}

/** Ersetzt die Einstellungen eines Kartensets komplett. `version` ist der Stand,
 *  den der Aufrufer kennt – ist er veraltet, antwortet das Backend mit 412. Jede
 *  Änderung an Karten, Elementen und Werten des Sets erhöht ihn. */
function updateCardSet(cardSetId: string, cardSetData: CardSetData, version: number) {
  return postOffice.request<CardSetResource>(`/api/sets/${encodeURIComponent(cardSetId)}`, {
    method: 'PUT',
    body: cardSetData,
    version,
  })
}

/** Löscht ein Kartenset samt Karten und Elementen. `version` wie bei
 *  updateCardSet. */
function deleteCardSet(cardSetId: string, version: number) {
  return postOffice.request<void>(`/api/sets/${encodeURIComponent(cardSetId)}`, {
    method: 'DELETE',
    version,
  })
}

/** Fach `cardSets` der Poststelle, Aufruf als `postOffice.cardSets.…()`. */
export const cardSetsApi = {
  loadCardSets,
  createCardSet,
  loadFullCardSet,
  loadCardSet,
  updateCardSet,
  deleteCardSet,
}
