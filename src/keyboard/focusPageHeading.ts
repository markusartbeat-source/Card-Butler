/** Setzt den Fokus nach einem Seitenwechsel auf die Überschrift der neuen Seite,
 *  wenn er mit der alten verloren ging. So geht es per Tastatur oben weiter und
 *  Screenreader lesen vor, wo man ist. */
export function focusPageHeading() {
  if (document.activeElement !== document.body) return
  const heading = document.querySelector('h1')
  if (!heading) return
  // Per Skript erreichbar, aber kein eigener Halt für die Tab-Taste.
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}
