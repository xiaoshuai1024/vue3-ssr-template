<template>
  <section>
    <h1>{{ $t('home.title') }}</h1>
    <p>{{ $t('home.lead') }}</p>
    <p class="meta">
      Routing: <strong>explicit</strong> (<code>config/explicit-routes.ts</code> +
      <code>views/</code>).
    </p>
    <section class="demo">
      <h2>API degradation demo</h2>
      <p>
        <NuxtLink to="/api/demo-proxy?upstream=/get">Proxy (ok)</NuxtLink>
        ·
        <NuxtLink to="/api/demo-proxy?upstream=/status/500&fail=1">Proxy (fail → stale)</NuxtLink>
      </p>
      <pre v-if="proxy">{{ proxy }}</pre>
    </section>
  </section>
</template>

<script setup lang="ts">
defineOptions({ name: 'HomePageView' })

const { data: proxy } = await useFetch('/api/demo-proxy', {
  query: { upstream: '/get' },
  key: 'demo-proxy-home-explicit',
})
</script>

<style scoped>
.meta {
  font-size: 0.875rem;
  opacity: 0.85;
}
.demo {
  margin-top: 1.5rem;
}
pre {
  background: #111;
  color: #eee;
  padding: 1rem;
  overflow: auto;
  font-size: 0.75rem;
}
</style>
