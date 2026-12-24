<template>
  <!-- Ark UI brings the behaviour only, the whole look comes from here.
       The slot element becomes the trigger itself, so a dropdown can be put
       around an existing button without changing how that button looks.
       The list looks like the one of CbSelect. -->
  <Menu.Root
    :positioning="{ placement: 'bottom-end' }"
    @select="({ value }) => $emit('select', value)"
  >
    <Menu.Trigger as-child>
      <slot />
    </Menu.Trigger>

    <!-- Die Liste hängt am body wie bei CbSelect: Eine Kachel, die ihren Inhalt
         abschneidet, schnitte sonst auch die offene Liste ab. -->
    <Teleport to="body">
      <Menu.Positioner>
        <!-- cb-collapse rolls the list open and shut. The outer box is the one
             that gets cut off; the list inside keeps its full height, so the
             entries never squash together. -->
        <Menu.Content
          class="cb-regular-text cb-collapse z-50 overflow-hidden rounded-lg bg-surface shadow-lg ring ring-surface-edge"
        >
          <div>
            <!-- min-w keeps a short list from looking pinched, longer entries
                 push the list wider instead of wrapping. -->
            <div class="flex min-w-44 flex-col p-1">
              <template
                v-for="(item, index) in items"
                :key="item === 'separator' ? `separator-${index}` : item.value"
              >
                <!-- The same line as CbDivider; it cannot be CbDivider itself,
                     because Ark's separator drops its slot content. The menu
                     tells the keyboard to skip the line. -->
                <Menu.Separator
                  v-if="item === 'separator'"
                  class="my-1 border-0 border-t border-surface-light"
                />

                <Menu.Item
                  v-else
                  as-child
                  :value="item.value"
                  :class="{
                    'cb-regular-text-gold': item.value === activeItem,
                    'cb-regular-text-danger': item.danger,
                  }"
                >
                  <CbListItem :icon="item.icon">{{ item.label }}</CbListItem>
                </Menu.Item>
              </template>
            </div>
          </div>
        </Menu.Content>
      </Menu.Positioner>
    </Teleport>
  </Menu.Root>
</template>

<script setup lang="ts">
import { Menu } from '@ark-ui/vue'
import CbListItem from './CbListItem.vue'
import type { IconName } from './icons'

// An entry of the list, or the word 'separator' for a thin line between two
// entries. danger färbt den Eintrag rot, z.B. für Löschen.
export type DropdownItem =
  | { value: string; label: string; icon?: IconName; danger?: boolean }
  | 'separator'

// activeItem is the value of the entry the user is on right now. It is drawn in
// gold, so the list also tells where one is.
defineProps<{
  items: DropdownItem[]
  activeItem?: string
}>()

// The value of the clicked entry.
defineEmits<{ select: [value: string] }>()
</script>
