<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="container header-content">
        <RouterLink class="brand" to="/">TaskFlow</RouterLink>
        <nav class="main-nav" aria-label="Main navigation">
          <RouterLink to="/">Dashboard</RouterLink>
          <RouterLink to="/about">About</RouterLink>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <div class="container">
        <RouterView />
      </div>
    </main>

    <footer class="app-footer">
      <div class="container">TaskFlow pet project built with Vue 3, TypeScript, and Pinia</div>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr auto;
}

.container {
  width: min(100% - 2rem, 1100px);
  margin-inline: auto;
}

.app-header {
  border-bottom: 1px solid var(--color-border);
  background: var(--color-background-soft);
}

.header-content {
  min-height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand {
  color: var(--color-heading);
  text-decoration: none;
  font-size: 1.125rem;
  font-weight: 600;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.main-nav a {
  color: var(--color-text);
  text-decoration: none;
  padding: 0.375rem 0.75rem;
  border-radius: 999px;
  transition: background-color 0.2s ease;
}

.main-nav a:hover {
  background-color: var(--color-background-mute);
}

.main-nav a.router-link-exact-active {
  color: var(--color-heading);
  background-color: var(--color-background-mute);
}

.app-main {
  padding-block: 2rem;
}

.app-footer {
  border-top: 1px solid var(--color-border);
  padding-block: 1rem;
  color: var(--color-text);
  background: var(--color-background-soft);
}
</style>
