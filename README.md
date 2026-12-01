
# 🚀 Rocket Explorer

A responsive rocket exploration web application developed for the Allo Bank Frontend Technical Assignment.

Rocket Explorer allows users to discover SpaceX launch vehicles, explore their technical specifications, search for rockets, and add custom rockets to their collection.

## Features

- Fetch SpaceX rockets from the Launch Library 2 API.
- Search and filter rockets by name in real time.
- View detailed rocket specifications.
- Add custom rockets through a modal form.
- Manage global application state using Zustand.
- Input validation and submission feedback.
- Loading, error, retry, success, and empty states.
- Graceful handling of missing rocket data.
- Image fallback for unavailable rocket images.
- Responsive layout for mobile, tablet, and desktop.
- Reusable React components.

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| JavaScript | Programming language |
| Vite | Development and build tool |
| Tailwind CSS | Styling and responsive design |
| Zustand | Global state management |
| React Router | Client-side routing |
| Lucide React | Icon library |
| Fetch API | HTTP requests |

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version
- npm
- Git

### Installation

Clone the submitted repository and navigate to the project directory.

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Application Routes

| Route | Description |
|---|---|
| `/` | Rocket collection and search |
| `/rockets/:id` | Rocket detail page |

## API Integration

This application uses the Launch Library 2 API version 2.2.0 provided by The Space Devs.

### Get Rocket List

```http
GET https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20
```

### Get Rocket Detail

```http
GET https://lldev.thespacedevs.com/2.2.0/config/launcher/:id/
```

API documentation:
https://thespacedevs.com/llapi

## State Management

Zustand is used to manage shared application state.

The store separates API rockets and locally added rockets to prevent newly added rockets from being overwritten when API data is fetched again.

- `apiRockets`: Rocket data retrieved from the API.
- `localRockets`: Custom rockets added by the user.
- `loading`: API loading status.
- `error`: API error message.
- `fetchRockets`: Fetch rocket data.
- `addRocket`: Add a custom rocket.

Local React state is used for search, form input, modal visibility, and submission feedback.

## Project Structure

```text
src/
├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── DetailInfo.jsx
│   ├── EmptyState.jsx
│   ├── ErrorState.jsx
│   ├── Loading.jsx
│   ├── RocketCard.jsx
│   ├── RocketForm.jsx
│   └── SearchBar.jsx
├── pages/
│   ├── RocketList.jsx
│   └── RocketDetail.jsx
├── stores/
│   └── useRocketStore.js
├── utils/
│   └── formatCurrency.js
├── App.jsx
├── index.css
└── main.jsx
```

## Architectural Decisions

- Component-based architecture for maintainability and reusability.
- Separation of UI components, application state, and utility functions.
- Zustand for lightweight shared state management.
- React Router for navigation between application pages.
- React hooks for state management and API request lifecycles.
- AbortController to cancel obsolete rocket detail requests.
- Tailwind CSS for consistent and responsive styling.
- Defensive handling of missing and invalid API data.

## Limitations

The Launch Library 2 API is read-only. Custom rockets are stored in the application's in-memory state and remain available during navigation.

Custom rocket data is reset when the application is refreshed.

No backend or database is required for this implementation.

## Assignment Reference

https://github.com/allobankdev/allo-frontend-test

## Author

**Reva Yulian Satria**

Developed as part of the Allo Bank Frontend Technical Assignment.
