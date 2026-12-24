import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { restoreSession } from './composables/useCurrentUser'
import { ripple } from './directives/ripple'
import './arkEmitsFix'
// Setzen das gewählte Design und ob sich etwas bewegt, bevor etwas zu sehen ist.
import './theme/theme'
import './animation/reducedMotion'

// Wait for the stored session so the header never flashes the signed-out state.
restoreSession().then(() => {
  createApp(App).use(router).directive('ripple', ripple).mount('#app')
})
