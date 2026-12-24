import { postOffice } from '../api/postOffice/postOffice'
import type { Project } from '../api/projects/projectsApi'
import { showDeletionToast } from '../deletion/showDeletionToast'
import { closeProject, currentProject } from './currentProject'
import { hiddenProjectIds, loadProjects, projects } from './projects'

/** Blendet ein Projekt sofort aus. Im Backend gelöscht wird es erst, wenn der
 *  Toast ohne „Rückgängig“ verschwunden ist. Anders als deleteWithUndo bleibt es
 *  so lange in der Liste: Die lädt bei jedem Besuch der Startseite neu, das
 *  Projekt käme sonst zurück oder „Rückgängig“ liefe ins Leere. */
export function deleteProjectWithUndo(project: Project) {
  hiddenProjectIds.value.add(project.id)
  showDeletionToast(
    dictionary.home.projectDeleted,
    () => hiddenProjectIds.value.delete(project.id),
    () => deleteInBackend(project.id),
  )
}

/** Klappt es nicht, meldet das schon die Poststelle per Toast (z.B. darf nur
 *  löschen, wem das Projekt gehört). Das Projekt ist dann wieder zu sehen. */
async function deleteInBackend(projectId: string) {
  try {
    // Jede Änderung im Projekt erhöht seine Version, darum gilt der Stand von jetzt.
    const { version } = await postOffice.projects.loadProject(projectId)
    await postOffice.projects.deleteProject(projectId, version)
    projects.value = projects.value?.filter((project) => project.id !== projectId) ?? null
    if (currentProject.value?.id === projectId) closeProject()
  } catch {
    await loadProjects()
  }
  hiddenProjectIds.value.delete(projectId)
}
