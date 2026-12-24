import { watchEffect } from 'vue'
import { deviceSetting, switchFollowingDevice } from '../browserStorage/deviceSetting'
import { refStoredInBrowser } from '../browserStorage/refStoredInBrowser'

// Das Design der App: hell oder dunkel, dazu wahlweise hoher Kontrast (WCAG AAA).
// Beides folgt dem Gerät (Browser bzw. Betriebssystem), bis man selbst wählt.
// Die Farben je Modus stehen in colors.css, hier wird nur umgeschaltet. Vorerst
// merkt sich das der Browser, später der Benutzer im Backend.

/** „device“ folgt der Einstellung des Geräts. */
export type ThemeChoice = 'device' | 'dark' | 'light'

export const theme = refStoredInBrowser<ThemeChoice>('theme', 'device')
const devicePrefersDark = deviceSetting('(prefers-color-scheme: dark)')

export const isHighContrast = switchFollowingDevice('highContrast', '(prefers-contrast: more)')

// Läuft sofort beim ersten Import (main.ts), also noch vor dem ersten Zeichnen.
watchEffect(() => {
  const deviceTheme = devicePrefersDark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme.value === 'device' ? deviceTheme : theme.value
  document.documentElement.toggleAttribute('data-high-contrast', isHighContrast.value)
})
