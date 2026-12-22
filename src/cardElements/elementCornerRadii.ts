import type { ElementData } from '../api/elements/elementsApi'
import { uniformCornerRadii, type CornerRadii } from '../card/cornerRadii'
import { changeElement } from './cardElements'

/** Die Rundung jeder Ecke eines Vierecks oder Bilds in mm, ohne Angabe überall 0. */
export function cornerRadiiOfElement(data: ElementData | undefined) {
  return data?.cornerRadii ?? uniformCornerRadii(0)
}

/** Stellt die Rundung der Ecken ein und speichert sie. */
export function changeElementCornerRadii(id: string, radii: CornerRadii) {
  changeElement(id, (data) => (data.cornerRadii = radii))
}
