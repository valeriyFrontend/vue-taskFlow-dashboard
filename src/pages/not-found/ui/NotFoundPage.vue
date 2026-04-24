<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found">
    <p class="code">404</p>
    <h1>Page not found</h1>
    <p>Check the URL or go back to the dashboard.</p>
    <RouterLink to="/">Go to dashboard</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  min-height: 60dvh;
  display: grid;
  place-content: center;
  justify-items: start;
  gap: 0.75rem;
}

.code {
  margin: 0;
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text);
}

h1,
p {
  margin: 0;
}

h1 {
  color: var(--color-heading);
  line-height: 1.2;
}

a {
  margin-top: 0.5rem;
}
</style>
