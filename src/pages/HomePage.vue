<template>
  <!-- Auf dem Handy volle Breite, ab Tablet 70 % in der Mitte. Die Höhe folgt dem
       Inhalt. -->
  <div class="flex flex-col gap-2.5 px-4 py-8 tablet:mx-auto tablet:w-7/10 tablet:px-0">
    <CbWelcomeBanner :name="welcomeName" :description="dictionary.home.description" />

    <!-- Gäste dürfen keine Projekte haben, daher nur für angemeldete Personen. -->
    <section
      v-if="isMember && projects"
      aria-labelledby="home-projects-title"
      class="mt-8 flex flex-col gap-5"
    >
      <h2 id="home-projects-title" class="cb-headline-02">
        {{ dictionary.home.projectsTitle }}
      </h2>
      <ul class="project-grid grid gap-6">
        <!-- So hoch wie ihre Nachbarn. Die Mindesthöhe zählt, wenn sie allein steht. -->
        <li>
          <CbAddTile
            icon="add_2"
            :label="dictionary.home.createCards"
            :description="dictionary.home.startEmpty"
            class="size-full min-h-56 rounded-2xl"
            @click="isNewProjectDialogOpen = true"
          />
        </li>
        <CbProjectTile
          v-for="project in projects"
          :key="project.id"
          :project="project"
          @rename="projectToRename = project"
        />
      </ul>
      <CbNameDialog
        v-model:open="isNewProjectDialogOpen"
        :title="dictionary.home.newProject"
        :save="createProject"
      />
      <!-- Der Dialog meldet nur das Schließen, daher immer zurück auf null. -->
      <CbNameDialog
        :open="projectToRename !== null"
        :title="dictionary.home.renameProject"
        :initial-name="projectToRename?.name"
        :save="(name) => renameProject(projectToRename!.id, name)"
        @update:open="projectToRename = null"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Project } from '../api/projects/projectsApi'
import CbAddTile from '../components/atoms/CbAddTile.vue'
import CbProjectTile from '../components/molecules/CbProjectTile.vue'
import CbWelcomeBanner from '../components/molecules/CbWelcomeBanner.vue'
import CbNameDialog from '../components/organisms/CbNameDialog.vue'
import { useHeader } from '../components/organisms/headerState'
import { useCurrentUser } from '../composables/useCurrentUser'
import { createProject, loadProjects, projects } from '../project/projects'
import { renameProject } from '../project/renameProject'

useHeader(() => ({ logo: true, menus: false, searchbar: false, goldLine: true }))

const { currentUser } = useCurrentUser()
const isMember = computed(() => currentUser.value?.guest === false)
const welcomeName = computed(() =>
  isMember.value ? currentUser.value!.firstName || currentUser.value!.name : null,
)
const isNewProjectDialogOpen = ref(false)
// Das Projekt im Umbenennen-Dialog – null, solange der Dialog zu ist.
const projectToRename = ref<Project | null>(null)

onMounted(() => {
  if (isMember.value) loadProjects()
})
</script>

<style scoped>
/* So viele Spalten, wie mit mindestens 18rem nebeneinander passen. Sie
   teilen sich den Rest der Breite. Auf schmalen Handys ist eine Kachel so breit
   wie der Platz. */
.project-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
}
</style>
