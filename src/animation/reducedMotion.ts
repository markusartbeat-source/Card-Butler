import { watchEffect } from 'vue'
import { switchFollowingDevice } from '../browserStorage/deviceSetting'

/** Ob Animationen aus sind. Folgt dem Gerät, bis man in den Einstellungen selbst
 *  wählt. Vorerst merkt sich das der Browser. */
export const isMotionReduced = switchFollowingDevice(
  'reducedMotion',
  '(prefers-reduced-motion: reduce)',
)

/** Für Animationen aus dem Skript: ihre Dauer, 0 wenn Animationen aus sind. */
export function animationDuration(milliseconds: number) {
  return isMotionReduced.value ? 0 : milliseconds
}

// Alle Animationen im CSS schaltet style.css über dieses Attribut ab.
watchEffect(() => {
  document.documentElement.toggleAttribute('data-reduced-motion', isMotionReduced.value)
})
