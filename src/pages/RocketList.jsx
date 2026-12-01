import { useState, useEffect } from 'react'
import Loading from '../components/Loading'
import useRocketStore from '../stores/useRocketStore'
import RocketCard from '../components/RocketCard'
import SearchBar from '../components/SearchBar'
import RocketForm from '../components/RocketForm'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import {
    Rocket, Plus, X, Globe, Layers, CheckCircle2
} from 'lucide-react'

const initialFormData = {
    full_name: '',
    description: '',
    image_url: '',
    launch_cost: '',
    country_code: '',
    maiden_flight: ''
}

const RocketList = () => {
    const apiRockets = useRocketStore(state => state.apiRockets)
    const localRockets = useRocketStore(state => state.localRockets)
    const rockets = [...apiRockets, ...localRockets]
    const loading = useRocketStore(state => state.loading)
    const error = useRocketStore(state => state.error)
    const fetchRockets = useRocketStore(state => state.fetchRockets)
    const addRocket = useRocketStore(state => state.addRocket)
    const [search, setSearch] = useState('')
    const [formData, setFormData] = useState(initialFormData)
    const [success, setSuccess] = useState('')
    const filteredRockets = rockets.filter((rocket) => (rocket.full_name ?? '').toLowerCase().includes(search.toLowerCase()))
    const [isModalOpen, setIsModalOpen] = useState(false)
    const handleChange = (e) => {
        const { value, name } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        setSuccess('')
    }
    const handleAddRockets = (e) => {
        e.preventDefault()
        setSuccess('')
        if (formData.full_name.trim() === '' || formData.description.trim() === '') {
            alert('Nama atau Description kosong')
            return
        }
        const launchCost = formData.launch_cost !== ''
            ? Number(formData.launch_cost)
            : null
        if (launchCost !== null && (!Number.isFinite(launchCost) || launchCost < 0)) {
            alert('Launch Cost Tidak Valid')
            return
        }
        const newRocket = {
            id: crypto.randomUUID(),
            full_name: formData.full_name,
            description: formData.description,
            image_url: formData.image_url,
            launch_cost: launchCost,
            manufacturer: {
                country_code: formData.country_code !== '' ? formData.country_code : null
            },
            maiden_flight: formData.maiden_flight

        }
        addRocket(newRocket)
        setFormData(initialFormData)
        setSuccess('Berhasil Menambahkan Data')
        setIsModalOpen(false)
    }

    useEffect(() => {
        fetchRockets()
    }, [fetchRockets])

    if (loading) {
        return (
            <Loading />
        )
    }
    if (error) {
        return (
            <ErrorState
                error={error}
                onRetry={fetchRockets}
            />
        )
    }


    return (
        <div className='min-h-screen bg-slate-950 text-slate-100'>

            <Navbar label="SpaceX" />

            <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>

                <section className='relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-linear-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 sm:p-10'>

                    <div
                        aria-hidden='true'
                        className='absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none'
                    />

                    <div
                        aria-hidden='true'
                        className='absolute bottom-0 left-1/2 w-64 h-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none'
                    />

                    <div className='relative z-10 max-w-2xl'>

                        <div className='inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 mb-5'>
                            <Rocket size={14} />
                            Space Exploration Platform
                        </div>

                        <h2 className='text-3xl sm:text-5xl font-bold tracking-tight leading-tight'>
                            Explore Beyond
                            <span className='block text-indigo-400'>
                                Earth.
                            </span>
                        </h2>

                        <p className='mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl'>
                            Discover extraordinary launch vehicles, explore
                            their specifications, and build your own rocket
                            collection.
                        </p>

                        <button
                            type='button'
                            onClick={() => setIsModalOpen(true)}
                            aria-haspopup='dialog'
                            className='mt-7 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-medium px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-200'
                        >
                            <Plus size={20} />
                            Add New Rocket
                        </button>

                    </div>
                </section>

                <section
                    aria-label='Rocket statistics'
                    className='grid grid-cols-1 sm:grid-cols-3 gap-4'
                >

                    <div className='flex items-center gap-4 bg-slate-900/70 border border-slate-800 rounded-xl p-5 hover:border-indigo-500/30 transition-colors'>

                        <div className='p-3 rounded-xl bg-indigo-500/10 text-indigo-400'>
                            <Rocket size={24} />
                        </div>

                        <div>
                            <p className='text-sm text-slate-400'>
                                Total Rockets
                            </p>

                            <p className='text-2xl font-bold mt-1'>
                                {rockets.length}
                            </p>
                        </div>

                    </div>

                    <div className='flex items-center gap-4 bg-slate-900/70 border border-slate-800 rounded-xl p-5 hover:border-sky-500/30 transition-colors'>

                        <div className='p-3 rounded-xl bg-sky-500/10 text-sky-400'>
                            <Globe size={24} />
                        </div>

                        <div>
                            <p className='text-sm text-slate-400'>
                                SpaceX Rockets
                            </p>

                            <p className='text-2xl font-bold mt-1'>
                                {apiRockets.length}
                            </p>
                        </div>

                    </div>

                    <div className='flex items-center gap-4 bg-slate-900/70 border border-slate-800 rounded-xl p-5 hover:border-violet-500/30 transition-colors'>

                        <div className='p-3 rounded-xl bg-violet-500/10 text-violet-400'>
                            <Layers size={24} />
                        </div>

                        <div>
                            <p className='text-sm text-slate-400'>
                                Custom Rockets
                            </p>

                            <p className='text-2xl font-bold mt-1'>
                                {localRockets.length}
                            </p>
                        </div>

                    </div>

                </section>

                {success && (
                    <div
                        role='status'
                        className='flex items-center gap-3 border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 rounded-xl p-4'
                    >
                        <CheckCircle2 size={22} className='shrink-0' />

                        <p className='text-sm font-medium flex-1'>
                            {success}
                        </p>

                        <button
                            type='button'
                            aria-label='Dismiss notification'
                            onClick={() => setSuccess('')}
                            className='p-1 hover:bg-emerald-500/10 rounded-md transition-colors'
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                <section className='space-y-5'>

                    <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>

                        <div>
                            <h2 className='text-2xl font-bold tracking-tight'>
                                Rocket Collection
                            </h2>

                            <p className='text-sm text-slate-400 mt-1'>
                                Explore and discover available launch vehicles.
                            </p>
                        </div>

                        <div className='w-full lg:max-w-sm'>
                            <SearchBar
                                search={search}
                                setSearch={setSearch}
                            />
                        </div>

                    </div>

                    <div className='flex items-center justify-between border-b border-slate-800 pb-4'>

                        <p className='text-sm text-slate-400'>
                            Showing{' '}
                            <span className='font-semibold text-slate-100'>
                                {filteredRockets.length}
                            </span>
                            {' '}of {rockets.length} rockets
                        </p>

                        <span className='text-xs bg-slate-900 border border-slate-800 text-slate-400 rounded-lg px-3 py-1.5'>
                            Collection
                        </span>

                    </div>

                    {filteredRockets.length > 0 && (
                        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                            {filteredRockets.map((item) => (
                                <RocketCard
                                    key={item.id}
                                    rocket={item}
                                />
                            ))}
                        </div>
                    )}

                    {rockets.length === 0 && (
                        <EmptyState
                            type="empty"
                            message="No rockets available"
                            description="Your rocket collection is currently empty. Add a new rocket to begin your journey."
                        />
                    )}

                    {rockets.length > 0 && filteredRockets.length === 0 && (
                        <EmptyState
                            type="search"
                            message="No matching rockets"
                            description="We couldn't find any rockets matching your search. Try using a different keyword."
                        />
                    )}

                </section>

                <Footer />

            </main>

            {isModalOpen && (
                <div
                    className='fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4'
                    onClick={() => setIsModalOpen(false)}
                >

                    <div
                        role='dialog'
                        aria-modal='true'
                        aria-label='Add new rocket'
                        className='relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/50'
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            type='button'
                            aria-label='Close modal'
                            onClick={() => setIsModalOpen(false)}
                            className='absolute z-10 top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors'
                        >
                            <X size={20} />
                        </button>

                        <RocketForm
                            formData={formData}
                            handleChange={handleChange}
                            handleAddRockets={handleAddRockets}
                        />

                    </div>

                </div>
            )}

        </div>
    )

}

export default RocketList