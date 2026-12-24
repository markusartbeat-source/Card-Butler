<template>
  <component
    :is="icons[name]"
    class="shrink-0"
    :class="sizeClasses[size]"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { icons, type IconName } from './icons'

withDefaults(defineProps<{ name: IconName; size?: 'default' | 'small' | 'medium' | 'large' }>(), {
  size: 'default',
})

// 12, 18, 24 und 32 px – die Icon-Größen im Design.
const sizeClasses = {
  small: 'h-3 w-3',
  medium: 'h-4.5 w-4.5',
  default: 'h-6 w-6',
  large: 'h-8 w-8',
}
</script>
