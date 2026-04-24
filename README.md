# TaskFlow

TaskFlow is a portfolio-oriented pet project built with Vue 3 and TypeScript.  
It demonstrates a production-style SPA setup with modular routing, Pinia state management, local
storage persistence, filtering, search, and test baseline.

## Stack

- Vue 3 (`<script setup>`)
- TypeScript
- Pinia
- Vue Router
- Vitest + Vue Test Utils
- Vite

## Features

- Task CRUD flow: create, complete, and delete tasks
- Inline task editing (title, description, priority, due date)
- Task metadata: priority and optional due date
- Filter by status: all, active, completed
- Search by title and description
- Drag-and-drop task reordering
- Persist tasks in `localStorage`
- Optimistic UI updates with rollback on simulated API failure
- Route-level layout and custom 404 page

## Project structure (Middle+)

```text
src/
  app/
    layouts/            # global application layouts
    router/             # route config and route names
  pages/
    home/ui/            # Home page composition layer
    about/ui/           # About page
    not-found/ui/       # 404 page
  entities/
    task/
      api/              # task API contracts/adapters
      model/            # task store + domain types
  shared/
    api/                # compatibility re-exports for gradual migration
    config/             # shared constants (route names re-export)
  views/, layouts/, stores/, router/
                        # compatibility wrappers for old imports
```

## Resume-ready highlights

- Built a production-ready SPA using Vue 3, TypeScript, Pinia, and Vue Router.
- Designed modular architecture with layout-driven routing and lazy-loaded views.
- Implemented centralized state management with data persistence in local storage.
- Added filtering/search workflows and reusable UI patterns for task operations.
- Set up quality checks with type checking and unit tests.

## Getting Started

```sh
npm install
npm run dev
```

## Scripts

```sh
npm run dev        # local development
npm run build      # type-check + production build
npm run test:unit  # run unit tests
npm run lint       # run oxlint + eslint
```
