<template>
  <section class="about">
    <h1>About TaskFlow</h1>
    <p>
      TaskFlow is a portfolio-ready pet project that demonstrates production-style frontend
      architecture with Vue 3 and TypeScript.
    </p>
    <ul>
      <li>Composable app layout with nested routes and lazy-loaded pages</li>
      <li>Pinia-based task management with localStorage persistence</li>
      <li>Filtering, searching, and drag-and-drop reorder workflows</li>
      <li>Optimistic updates with rollback and sync feedback on API errors</li>
      <li>Unit test baseline with Vitest and Vue Test Utils</li>
    </ul>
  </section>
</template>

<style scoped>
.about {
  display: grid;
  gap: 0.75rem;
  max-width: 70ch;
}

h1,
p {
  margin: 0;
}

h1 {
  color: var(--color-heading);
}

ul {
  margin: 0;
  padding-inline-start: 1.2rem;
  display: grid;
  gap: 0.35rem;
}
</style>
