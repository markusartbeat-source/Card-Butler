import { shallowReactive } from 'vue'
import { postOffice } from '../api/postOffice/postOffice'
import { olderFirst } from '../api/postOffice/resource'
import type { Project } from '../api/projects/projectsApi'
import { cardSetFromFullCardSet, type CardSet } from '../cardSets/cardSets'

// Was eine Projektkachel über den Inhalt ihres Projekts zeigt.
export type ProjectOverview = {
  /** Stand des Projekts (revision), zu dem die Zahlen gehören. */
  revision: number
  cardSetCount: number
  cardCount: number
  /** Das erste Set mit Karten, darin nur seine ersten drei. null ohne Karten. */
  previewCardSet: CardSet | null
}

/** Die geladenen Übersichten je Projekt-ID. Fehlt eine, ist sie noch nicht da,
 *  null heißt: Laden hat nicht geklappt. */
export const projectOverviews = shallowReactive<Record<string, ProjectOverview | null>>({})

// Projekte, die gerade laden, samt Stand.
const loadingKeys = new Set<string>()

/** Lädt die Übersicht eines Projekts, wenn sie fehlt oder veraltet ist. Eine alte
 *  bleibt so lange stehen. Das Backend hat dafür keinen eigenen Aufruf, darum
 *  werden alle Kartensets geladen. Fehler bleiben still, sonst käme bei einem
 *  Ausfall ein Toast je Kachel. */
export async function loadProjectOverview({ id, revision }: Project) {
  const loadingKey = `${id}/${revision}`
  if (projectOverviews[id]?.revision === revision || loadingKeys.has(loadingKey)) return

  loadingKeys.add(loadingKey)
  try {
    const cardSets = await inTurn(() => postOffice.cardSets.loadCardSets(id, { silent: true }))
    // Dieselbe Reihenfolge wie auf der Projektseite.
    const fullCardSets = await Promise.all(
      cardSets.sort(olderFirst).map((cardSet) =>
        inTurn(() => postOffice.cardSets.loadFullCardSet(cardSet.id, { silent: true })),
      ),
    )
    // Inzwischen kann schon ein neuerer Stand da sein.
    if ((projectOverviews[id]?.revision ?? -1) > revision) return
    const firstFilledCardSet = fullCardSets.find(({ cards }) => cards.length > 0)
    projectOverviews[id] = {
      revision,
      previewCardSet: firstFilledCardSet
        ? cardSetFromFullCardSet({
            ...firstFilledCardSet,
            cards: firstFilledCardSet.cards.slice(0, 3),
          })
        : null,
      cardSetCount: cardSets.length,
      cardCount: fullCardSets.reduce((count, { cards }) => count + cards.length, 0),
    }
  } catch {
    projectOverviews[id] ??= null
  } finally {
    loadingKeys.delete(loadingKey)
  }
}

// Bei vielen Projekten kämen sonst Dutzende Aufrufe auf einmal.
const maximumParallelRequests = 4
let runningRequests = 0
const waitingRequests: (() => void)[] = []

/** Führt den Aufruf aus, sobald ein Platz frei ist. */
async function inTurn<Response>(request: () => Promise<Response>) {
  if (runningRequests < maximumParallelRequests) runningRequests++
  else await new Promise<void>((start) => waitingRequests.push(start))

  try {
    return await request()
  } finally {
    // Der Platz geht direkt an den nächsten Wartenden.
    const startNext = waitingRequests.shift()
    if (startNext) startNext()
    else runningRequests--
  }
}
