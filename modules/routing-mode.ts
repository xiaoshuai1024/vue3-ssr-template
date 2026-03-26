import { defineNuxtModule } from '@nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'routing-mode' },
  setup() {
    const mode = process.env.NUXT_ROUTING_MODE === 'explicit' ? 'explicit' : 'pages'
    console.info(`[routing-mode] NUXT_ROUTING_MODE=${mode}`)
  },
})
