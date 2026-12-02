# SpaceX Rockets — Neo Brutalism App

Aplikasi web Vue 3 + TypeScript untuk menjelajahi daftar dan detail roket SpaceX menggunakan Launch Library 2 API (v2.2.0), dibangun dengan gaya desain **Neo Brutalism** serta dukungan **Light / Dark Mode**.

## Fitur Utama

- **Daftar Roket (`RocketListPage`)**: Menampilkan daftar roket SpaceX dalam CSS Grid responsif (`repeat(auto-fill, minmax(300px, 1fr))`) dengan filter pencarian real-time berdasarkan nama roket (`full_name`, case-insensitive).
- **Detail Roket (`RocketDetailPage`)**: Menampilkan informasi lengkap roket (gambar, nama, deskripsi, biaya peluncuran, negara, dan penerbangan pertama) dengan penanganan data kosong/null (`"N/A"` dan placeholder gambar).
- **Tambah Roket Lokal (`AddRocketForm`)**: Form inline untuk menambahkan roket baru ke urutan paling atas di state lokal Pinia (`local-${Date.now()}`).
- **UI States & Skeleton Loading**: Menampilkan 6 `RocketCardSkeleton` dengan animasi pulse saat memuat data, pesan error dengan tombol **Retry** saat gagal, dan tampilan kosong saat hasil pencarian tidak ditemukan.
- **Dark / Light Mode**: Toggle tema di header dengan persistensi `localStorage` dan CSS variables pada `:root` serta `[data-theme="dark"]`.
- **Aksesibilitas & Neo Brutalism**: Border tebal (`3px solid`), hard shadow tanpa blur, efek `:active` translate, serta `:focus-visible` outline tebal untuk navigasi keyboard.

## Tech Stack

- **Vue 3** (`<script setup lang="ts">`)
- **TypeScript**
- **Pinia** (Setup Stores: `useRocketStore`, `useThemeStore`)
- **Vue Router** (Lazy-loaded routes)
- **Vite**

## Struktur Proyek

```text
src/
├── api/
│   └── rockets.ts                 # fetchRockets() & fetchRocketById(id)
├── components/
│   ├── base/
│   │   ├── NeoButton.vue          # Tombol Neo Brutalism
│   │   └── NeoCard.vue            # Card Neo Brutalism
│   └── features/
│       ├── AddRocketForm.vue      # Form tambah roket lokal
│       ├── RocketCard.vue         # Kartu ringkasan roket
│       └── RocketCardSkeleton.vue # Skeleton loading kartu roket
├── pages/
│   ├── RocketListPage.vue         # Halaman daftar & filter roket
│   └── RocketDetailPage.vue       # Halaman detail roket
├── plugins/
│   └── index.ts                   # Registrasi Pinia, Vuetify, dan Router
├── router/
│   └── index.ts                   # Konfigurasi rute / dan /rockets/:id
├── stores/
│   ├── useRocketStore.ts          # State management data & filter roket
│   └── useThemeStore.ts           # State management tema Light/Dark
├── styles/
│   └── neo-brutalism.css          # CSS variables & tema global
└── types/
    └── rocket.ts                  # Interface Rocket & RocketListResponse
```

## Konfigurasi Environment

Salin `.env.example` menjadi `.env` dan isi base URL API:

```env
VITE_ROCKET_API_BASE_URL=https://lldev.thespacedevs.com/2.2.0/config/launcher/
```

## Menjalankan Proyek

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev

# Build untuk production
npm run build
```
