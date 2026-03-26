/** Central route list for `NUXT_ROUTING_MODE=explicit` (file-based routing uses `pages/` only). */
export const explicitRoutes = [
  { name: 'home', path: '/', file: 'views/Home.vue' },
  { name: 'about', path: '/about', file: 'views/About.vue' },
] as const
