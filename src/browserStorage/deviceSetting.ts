import { computed, ref } from 'vue'
import { refStoredInBrowser } from './refStoredInBrowser'

/** Eine Einstellung des Geräts. Stellt man sie dort um, zieht die App sofort mit. */
export function deviceSetting(mediaQuery: string) {
  const query = window.matchMedia(mediaQuery)
  const matches = ref(query.matches)
  query.addEventListener('change', (event) => (matches.value = event.matches))
  return matches
}

/** Für einen Schalter, der dem Gerät folgt, bis man ihn umlegt: zeigt, was gilt.
 *  Wer ihn wieder auf den Wert des Geräts stellt, folgt danach wieder dem Gerät. */
export function switchFollowingDevice(storageKey: string, mediaQuery: string) {
  // null: wie das Gerät.
  const choice = refStoredInBrowser<boolean | null>(storageKey, null)
  const deviceValue = deviceSetting(mediaQuery)
  return computed({
    get: () => choice.value ?? deviceValue.value,
    set: (value: boolean) => (choice.value = value === deviceValue.value ? null : value),
  })
}
