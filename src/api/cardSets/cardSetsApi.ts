// Alles, was das Backend über Kartensets weiß und mit ihnen macht. Im Backend
// heißen sie Kartensammlungen (CardCollection).
import type { CornerRadii } from '../../card/cornerRadii'
import type { CardResource } from '../cards/cardsApi'
import type { ElementResource } from '../elements/elementsApi'
import type { ImageResource } from '../images/imagesApi'
import type { Resource } from '../postOffice/resource'
import { postOffice } from '../postOffice/transport'
import type { ValueResource } from '../values/valuesApi'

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

// Was beim Anlegen und Ändern eines Kartensets mitgeht. Je Seite nur die Farbe:
// Elemente schreibt man einzeln, alles Weitere lehnt das Backend ab.
export type CardCollectionInput = {
  name: string
  template: {
    format: CardCollectionFormat
    front: { backgroundColor: string }
    back: { backgroundColor: string }
  }
}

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

/** Lädt alle Kartensets eines Projekts – in keiner festen Reihenfolge. Mit
 *  `silent` zeigen Fehler keinen Toast. */
function loadCardSets(projectId: string, options?: { silent: boolean }) {
  return postOffice.request<CardCollectionResource[]>(
    `/api/projects/${encodeURIComponent(projectId)}/card-collections`,
    options,
  )
}

/** Legt im Projekt ein Kartenset an. */
function createCardSet(projectId: string, input: CardCollectionInput) {
  return postOffice.request<CardCollectionResource>(
    `/api/projects/${encodeURIComponent(projectId)}/card-collections`,
    { method: 'POST', body: input },
  )
}

/** Lädt ein Kartenset samt Karten (nach position sortiert) und Elementen (in
 *  keiner festen Reihenfolge). `silent` wie bei loadCardSets. */
function loadFullCardSet(cardSetId: string, options?: { silent: boolean }) {
  return postOffice.request<FullCardSet>(
    `/api/card-collections/${encodeURIComponent(cardSetId)}/snapshot`,
    options,
  )
}

/** Lädt ein Kartenset ohne Karten, z.B. um seine aktuelle Version zu erfahren. */
function loadCardSet(cardSetId: string) {
  return postOffice.request<CardCollectionResource>(
    `/api/card-collections/${encodeURIComponent(cardSetId)}`,
  )
}

/** Ersetzt die Einstellungen eines Kartensets komplett. `version` ist der Stand,
 *  den der Aufrufer kennt – ist er veraltet, antwortet das Backend mit 412. Jede
 *  Änderung an Karten, Elementen und Werten des Sets erhöht ihn. */
function updateCardSet(cardSetId: string, input: CardCollectionInput, version: number) {
  return postOffice.request<CardCollectionResource>(
    `/api/card-collections/${encodeURIComponent(cardSetId)}`,
    { method: 'PUT', body: input, version },
  )
}

/** Löscht ein Kartenset samt Karten und Elementen. `version` wie bei
 *  updateCardSet. */
function deleteCardSet(cardSetId: string, version: number) {
  return postOffice.request<void>(`/api/card-collections/${encodeURIComponent(cardSetId)}`, {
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
