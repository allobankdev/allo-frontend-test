import { defineStore } from 'pinia'
import { getRocketById, getRockets } from '@/services/rocketService'
import { mapRawLauncherToRocket } from '@/utils/rocketMapper'
import type {
  CreateRocketInput,
  ReusableFilter,
  Rocket,
  RequestStatus,
  StatusFilter,
} from '@/types/rocket'

const ALL = 'ALL'
const CUSTOM_PREFIX = 'custom-'
const PAGE_SIZE = 10

/** Dedup request list yang masih berjalan (double-click Retry, lifecycle ganda). */
let activeListRequest: Promise<void> | null = null
/** Token agar respons detail yang datang terlambat tidak menimpa id terbaru. */
let detailRequestToken = 0

interface RocketState {
  rockets: Rocket[]
  selectedRocket: Rocket | null
  listStatus: RequestStatus
  detailStatus: RequestStatus
  listError: string | null
  detailError: string | null
  searchQuery: string
  manufacturerFilter: string
  reusableFilter: ReusableFilter
  statusFilter: StatusFilter
  familyFilter: string
  page: number
  pageSize: number
  lastFetchedAt: number | null
  refreshError: string | null
}

function errorMessage (error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export const useRocketStore = defineStore('rocket', {
  state: (): RocketState => ({
    rockets: [],
    selectedRocket: null,
    listStatus: 'idle',
    detailStatus: 'idle',
    listError: null,
    detailError: null,
    searchQuery: '',
    manufacturerFilter: ALL,
    reusableFilter: 'all',
    statusFilter: 'all',
    familyFilter: ALL,
    page: 1,
    pageSize: PAGE_SIZE,
    lastFetchedAt: null,
    refreshError: null,
  }),

  getters: {
    filteredRockets (state): Rocket[] {
      const query = state.searchQuery.trim().toLowerCase()

      return state.rockets.filter((rocket) => {
        const matchesQuery = !query
          || rocket.fullName.toLowerCase().includes(query)
          || rocket.description.toLowerCase().includes(query)
          || rocket.family.toLowerCase().includes(query)
          || rocket.manufacturerName.toLowerCase().includes(query)
        const matchesManufacturer = state.manufacturerFilter === ALL
          || rocket.manufacturerName === state.manufacturerFilter
        const matchesFamily = state.familyFilter === ALL
          || rocket.family === state.familyFilter
        const matchesReusable = state.reusableFilter === 'all'
          || (rocket.reusable !== null
            && (state.reusableFilter === 'reusable' ? rocket.reusable : !rocket.reusable))
        const matchesStatus = state.statusFilter === 'all'
          || rocket.statusLabel.toLowerCase() === state.statusFilter

        return matchesQuery
          && matchesManufacturer
          && matchesFamily
          && matchesReusable
          && matchesStatus
      })
    },

    availableManufacturers (state): string[] {
      return [...new Set(state.rockets.map(rocket => rocket.manufacturerName))]
        .sort((left, right) => left.localeCompare(right))
    },

    availableFamilies (state): string[] {
      return [...new Set(state.rockets.map(rocket => rocket.family))]
        .sort((left, right) => left.localeCompare(right))
    },

    totalPages (state): number {
      return Math.max(1, Math.ceil(this.filteredRockets.length / state.pageSize))
    },

    pagedRockets (state): Rocket[] {
      const start = (state.page - 1) * state.pageSize
      return this.filteredRockets.slice(start, start + state.pageSize)
    },

    pageStart (state): number {
      return this.filteredRockets.length === 0 ? 0 : (state.page - 1) * state.pageSize + 1
    },

    pageEnd (state): number {
      return Math.min(state.page * state.pageSize, this.filteredRockets.length)
    },

    totalCount (state): number {
      return state.rockets.length
    },

    customCount (state): number {
      return state.rockets.filter(rocket => rocket.isCustom).length
    },
  },

  actions: {
    async fetchRockets (forceRefresh = false): Promise<void> {
      if (!forceRefresh && this.rockets.length > 0) return
      if (activeListRequest) return activeListRequest

      const isRefresh = forceRefresh && this.rockets.length > 0
      this.listStatus = 'loading'
      this.listError = null
      this.refreshError = null

      activeListRequest = (async () => {
        try {
          const rawLaunchers = await getRockets()
          const customRockets = this.rockets.filter(rocket => rocket.isCustom)
          this.rockets = [...customRockets, ...rawLaunchers.map(mapRawLauncherToRocket)]
          this.listStatus = 'success'
          this.lastFetchedAt = Date.now()
          this.page = Math.min(this.page, this.totalPages)
        }
        catch (error) {
          const message = errorMessage(error, 'Unable to load rockets. Please click Retry.')

          if (isRefresh) {
            // Non-destructive refresh: daftar lama tetap bisa dipakai.
            this.listStatus = 'success'
            this.refreshError = message
          }
          else {
            this.listStatus = 'error'
            this.listError = message
          }
        }
        finally {
          activeListRequest = null
        }
      })()

      return activeListRequest
    },

    async resolveRocketById (id: string): Promise<void> {
      const existing = this.rockets.find(rocket => rocket.id === id)
      if (existing) {
        this.selectedRocket = existing
        this.detailStatus = 'success'
        this.detailError = null
        return
      }

      if (id.startsWith(CUSTOM_PREFIX)) {
        this.selectedRocket = null
        this.detailStatus = 'error'
        this.detailError = 'Custom session rocket is no longer in memory.'
        return
      }

      const token = ++detailRequestToken
      this.detailStatus = 'loading'
      this.detailError = null
      this.selectedRocket = null

      try {
        const rawLauncher = await getRocketById(id)
        if (token !== detailRequestToken) return

        this.selectedRocket = mapRawLauncherToRocket(rawLauncher)
        this.detailStatus = 'success'
      }
      catch (error) {
        if (token !== detailRequestToken) return

        this.detailStatus = 'error'
        this.detailError = errorMessage(error, 'Unable to load rocket detail. Please click Retry.')
      }
    },

    addCustomRocket (input: CreateRocketInput): Rocket {
      const createdAt = Date.now()
      const rocket: Rocket = {
        ...mapRawLauncherToRocket({
          id: createdAt,
          full_name: input.fullName,
          description: input.description,
          image_url: input.imageUrl,
          launch_cost: input.launchCost,
          maiden_flight: input.maidenFlight,
          reusable: null,
          family: 'Custom',
          active: null,
          manufacturer: {
            id: 0,
            name: 'Custom',
            country_code: input.countryCode || null,
          },
        }),
        id: `${CUSTOM_PREFIX}${createdAt}`,
        isCustom: true,
      }

      this.rockets.unshift(rocket)
      this.page = 1
      return rocket
    },

    setPage (page: number): void {
      this.page = Math.min(Math.max(1, page), this.totalPages)
    },

    resetFilters (): void {
      this.searchQuery = ''
      this.manufacturerFilter = ALL
      this.reusableFilter = 'all'
      this.statusFilter = 'all'
      this.familyFilter = ALL
      this.page = 1
    },

    clearRefreshError (): void {
      this.refreshError = null
    },
  },
})
