import { animationDuration } from '../animation/reducedMotion'
import type { CardPose } from './cardFlight'

const flightDurationInMilliseconds = 900
// So viel später startet jede Karte nach der vorigen.
const pauseBetweenCardsInMilliseconds = 130
// Genug Punkte, damit der Bogen rund wirkt.
const arcSteps = 24

function centerOf(rect: DOMRect) {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

/** Der Platz einer Karte auf der Projektseite (Vorderseite im Raster). */
function findPlace(cardId: string) {
  return document.querySelector<HTMLElement>(`.cb-card [data-card-id="${CSS.escape(cardId)}"]`)
}

/** Lässt eine Karte der Flug-Ebene im Bogen an ihren Platz auf der Projektseite
 *  fliegen und wird dabei so groß und gerade wie dort. box ist ihre Kiste, die
 *  bei startPose liegt und um scale vergrößert ist, darin schwebt die Karte.
 *  Fertig, sobald sie gelandet ist. Fehlt ihr Platz, blendet sie aus. */
export async function flyToPlace(
  box: HTMLElement,
  cardId: string,
  order: number,
  startPose: CardPose,
  scale: number,
) {
  const timing: KeyframeAnimationOptions = {
    duration: animationDuration(flightDurationInMilliseconds),
    delay: animationDuration(order * pauseBetweenCardsInMilliseconds),
    easing: 'ease-in-out',
    fill: 'both',
  }
  const place = findPlace(cardId)
  if (!place) {
    await box.animate({ opacity: [1, 0] }, timing).finished
    return
  }

  const placeRect = place.getBoundingClientRect()
  const from = centerOf(box.getBoundingClientRect())
  const to = centerOf(placeRect)
  // Nicht offsetWidth: Das rundet auf ganze px.
  const placeScale = placeRect.width / parseFloat(getComputedStyle(box).width)
  // Zu diesem Punkt über der Mitte des Wegs biegt sich der Bogen.
  const bend = {
    x: (from.x + to.x) / 2,
    y: (from.y + to.y) / 2 - Math.hypot(to.x - from.x, to.y - from.y) * 0.3,
  }

  const keyframes = Array.from({ length: arcSteps + 1 }, (_, step) => {
    const progress = step / arcSteps
    const remaining = 1 - progress
    const onArc = (axis: 'x' | 'y') =>
      remaining ** 2 * from[axis] + 2 * remaining * progress * bend[axis] + progress ** 2 * to[axis]
    return {
      translate: `calc(-50% + ${onArc('x') - startPose.centerX}px) calc(-50% + ${onArc('y') - startPose.centerY}px)`,
      rotate: `${startPose.rotation * remaining}deg`,
      scale: remaining * scale + progress * placeScale,
    }
  })

  // Das Schweben läuft im selben Zug aus, sonst landete die Karte daneben.
  const floatingCard = box.firstElementChild!
  floatingCard.animate(
    { transform: [getComputedStyle(floatingCard).transform, 'none'] },
    timing,
  )
  await box.animate(keyframes, timing).finished
}
