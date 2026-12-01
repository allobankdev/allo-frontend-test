import { create } from 'zustand'

const useRocketStore = create((set) => ({
    apiRockets: [],
    localRockets: [],
    loading: true,
    error: '',

    addRocket: (newRocket) => {
        set(state => ({
            localRockets: [...state.localRockets, newRocket],
        }))
    },

    fetchRockets: async () => {
        try {
            set({
                loading: true,
                error: ''
            })
            const url = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20'

            const response = await fetch(url)

            if (!response.ok) {
                throw new Error('Gagal Mengambil Data')
            }
            const data = await response.json()

            if (!Array.isArray(data?.results)) {
                throw new Error('Invalid API Response')
            }

            set({ apiRockets: data.results })

        } catch (error) {
            set({ error: error.message })
        } finally {
            set({ loading: false })
        }
    }
}))

export default useRocketStore