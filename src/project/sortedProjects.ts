import { computed, ref } from 'vue'
import type { Project } from '../api/projects/projectsApi'
import { currentLanguage } from '../dictionary/dictionary'
import { hiddenProjectIds, projects } from './projects'

export type ProjectOrder = 'lastEdited' | 'name' | 'created'

/** Wonach die Startseite ordnet. Gilt bis zum Neuladen der App. */
export const projectOrder = ref<ProjectOrder>('lastEdited')

const newerFirst = (first: string, second: string) => Date.parse(second) - Date.parse(first)

const comparisons: Record<ProjectOrder, (first: Project, second: Project) => number> = {
  lastEdited: (first, second) => newerFirst(first.modifiedAt, second.modifiedAt),
  // numeric: „Spiel 2“ steht vor „Spiel 10“.
  name: (first, second) =>
    first.name.localeCompare(second.name, currentLanguage.value, { numeric: true }),
  created: (first, second) => newerFirst(first.createdAt, second.createdAt),
}

/** Die Projekte in der gewählten Reihenfolge, ohne gerade gelöschte. null, solange
 *  sie nicht geladen sind. projects selbst bleibt unverändert. */
export const sortedProjects = computed(
  () =>
    projects.value
      ?.filter((project) => !hiddenProjectIds.value.has(project.id))
      .sort(comparisons[projectOrder.value]) ?? null,
)
