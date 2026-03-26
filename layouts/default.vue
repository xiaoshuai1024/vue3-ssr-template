<template>
  <div class="layout">
    <header class="header">
      <nav class="nav">
        <NuxtLink to="/">{{ $t('nav.home') }}</NuxtLink>
        <NuxtLink to="/about">{{ $t('nav.about') }}</NuxtLink>
        <span class="lang">
          <NuxtLink :to="switchLocalePath('en')">EN</NuxtLink>
          |
          <NuxtLink :to="switchLocalePath('zh')">ZH</NuxtLink>
        </span>
      </nav>
    </header>
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const switchLocalePath = useSwitchLocalePath()
</script>

<style scoped>
.layout {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1rem;
}
.nav {
  display: flex;
  gap: 1rem;
  align-items: center;
}
.lang {
  margin-left: auto;
  font-size: 0.875rem;
}
.main {
  margin-top: 1.5rem;
}
</style>
