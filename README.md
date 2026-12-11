# SpaceX Rockets Explorer

A web application for browsing, searching, filtering, inspecting, and adding SpaceX rockets. Built with Pinia for centralized state management and Vue Router for client-side navigation.

**Created by:** Marvin Scifo Yehezkiel Hutahaean

---

## Features

- **Rocket Catalog & Uniform Cards:** Browse rockets in a clean, uniform-height card layout with automatic image fallbacks (including Google Drive share link conversion) and responsive mobile stacking.
- **Multi-Criteria Filtering (`AND` / `OR` Logic):**
  - Search by rocket name or description.
  - Filter by minimum and maximum launch cost.
  - Toggle between `AND` (match all criteria) and `OR` (match any criterion) filtering modes, plus one-click filter reset.
- **Pagination:** Automatically paginates filtered results into pages of 10 rockets with smooth scroll-to-top navigation.
- **Rocket Detail View (`/details/:id`):** Dedicated details page displaying full rocket specifications (name, description, launch cost, manufacturer country code, maiden flight, and imagery), resilient to direct page reloads.
- **Add Rocket Modal:** Interactive modal form with validation for adding custom rockets locally to the catalog (with numeric launch cost enforcement, native date picker for maiden flight, and Google Drive URL normalization).
- **Space-Themed UI:** Black cosmic starfield background paired with crisp white rocket cards.

---

## Tech Stack

- **Framework:** [Vue 3](https://vuejs.org/) (`<script setup>` Composition API)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **State Management:** [Pinia](https://pinia.vuejs.org/)
- **Routing:** [Vue Router](https://router.vuejs.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)

---

## Project Structure

```text
src/
├── assets/                 # Logos and fallback images (spacex-full-logo.png, Image-not-found.png)
├── components/
│   ├── AddRocketForm.vue   # Modal form for creating new rockets locally
│   ├── FilterCard.vue      # Search bar, min/max launch cost range, AND/OR toggle, and reset
│   ├── RocketListCard.vue  # Uniform-height rocket summary card for the main list
│   └── RocketDetailCard.vue# Full specification card for the detail route
├── services/
│   └── RocketList.ts       # API service layer (getAllRockets)
├── stores/
│   └── useStores.ts        # Pinia store (rockets, filters, pagination, actions)
├── types/
│   ├── Rocket.ts           # Rocket entity TypeScript interface
│   └── RocketForm.ts       # Form payload TypeScript interface
├── views/                  # Route-level pages (Home / Rocket List & Detail View)
├── App.vue                 # Root layout & space background
└── main.ts                 # App entry point (Pinia & Router registration)
```

## Getting Started
### Prerequisites
Node.js (v18+ recommended)

npm (or yarn / pnpm)

Installation
Clone the repository:

```text
git clone <your-repository-url>
cd <your-project-folder>
Install dependencies:
```

```text
npm install
Run the development server:
```

```text
npm run dev
Build for production:
```

```text
npm run build
```
