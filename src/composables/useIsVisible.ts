import { onMounted, onUnmounted, ref, type Ref } from 'vue'

/** Ob ein Element gerade im sichtbaren Bereich liegt, z.B. um Inhalte erst dann
 *  zu laden. */
export function useIsVisible(element: Readonly<Ref<HTMLElement | null>>) {
  const isVisible = ref(false)
  const observer = new IntersectionObserver((entries) => {
    // Bei schnellem Scrollen kommen mehrere auf einmal, der letzte gilt.
    isVisible.value = entries.at(-1)!.isIntersecting
  })

  onMounted(() => element.value && observer.observe(element.value))
  onUnmounted(() => observer.disconnect())
  return isVisible
}
