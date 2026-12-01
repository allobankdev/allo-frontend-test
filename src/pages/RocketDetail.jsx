import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Loading from '../components/Loading'
import useRocketStore from '../stores/useRocketStore'
import formatCurrency from '../utils/formatCurrency'
import ErrorState from '../components/ErrorState'
import DetailInfo from '../components/DetaiInfo'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import {
    Rocket,
    ArrowLeft,
    DollarSign,
    Globe,
    Calendar,
    Hash,
    Camera,
    Info,
    Layers
} from 'lucide-react'


const RocketDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const localRockets = useRocketStore(state => state.localRockets)
    const localRocket = localRockets.find(rocket => rocket.id === id)

    const [requestResult, setRequestResult] = useState(null)
    const [retryCount, setRetryCount] = useState(0)

    const isCurrentRequest =
        requestResult?.id === id &&
        requestResult?.retryCount === retryCount

    const rocketDetail =
        localRocket ?? (isCurrentRequest ? requestResult.data : null)

    const loading = !localRocket && !isCurrentRequest

    const error =
        !localRocket && isCurrentRequest
            ? requestResult.error
            : ''

    useEffect(() => {
        if (localRocket) return

        const controller = new AbortController()

        const fetchDetail = async () => {
            try {
                const url = `https://lldev.thespacedevs.com/2.2.0/config/launcher/${id}/`

                const response = await fetch(url, {
                    signal: controller.signal
                })

                if (!response.ok) {
                    throw new Error('Failed to fetch rocket data')
                }

                const data = await response.json()

                if (
                    data === null ||
                    typeof data !== 'object' ||
                    Array.isArray(data) ||
                    data.id == null
                ) {
                    throw new Error('Invalid API Response')
                }

                if (!controller.signal.aborted) {
                    setRequestResult({
                        id,
                        retryCount,
                        data,
                        error: ''
                    })
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setRequestResult({
                        id,
                        retryCount,
                        data: null,
                        error: error.message
                    })
                }
            }
        }

        fetchDetail()

        return () => {
            controller.abort()
        }
    }, [id, localRocket, retryCount])

    if (loading) {
        return <Loading />
    }

    if (error) {
        return (
            <ErrorState
                error={error}
                onRetry={() => setRetryCount(prev => prev + 1)}
                onBack={() => navigate('/')}
            />
        )
    }

    return (
        <div className='min-h-screen bg-slate-950 text-slate-100'>

            <Navbar label='Rocket Details' />
            <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>

                <button
                    type='button'
                    onClick={() => navigate('/')}
                    className='group inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors'
                >
                    <ArrowLeft
                        size={18}
                        className='group-hover:-translate-x-1 transition-transform'
                    />

                    Back to Rockets
                </button>

                {rocketDetail && (
                    <>
                        <section className='relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-linear-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 sm:p-10'>

                            <div
                                aria-hidden='true'
                                className='absolute -top-24 -right-24 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none'
                            />

                            <div className='relative'>

                                <div className='inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 mb-5'>
                                    <Rocket size={14} />
                                    Launch Vehicle Overview
                                </div>

                                <h2 className='text-3xl sm:text-5xl font-bold tracking-tight wrap-break-word'>
                                    {rocketDetail.full_name || 'Unknown Rocket'}
                                </h2>

                                <div className='flex flex-wrap items-center gap-3 mt-5'>

                                    <div className='inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-300'>
                                        <Globe size={16} className='text-indigo-400' />

                                        {rocketDetail.manufacturer?.country_code || 'N/A'}
                                    </div>

                                    <div className='inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-300'>
                                        <Layers size={16} className='text-indigo-400' />

                                        {localRocket ? 'Custom Rocket' : 'SpaceX Collection'}
                                    </div>

                                </div>
                            </div>
                        </section>

                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 items-start'>

                            <section className='group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900'>

                                <div className='relative overflow-hidden'>
                                    <img
                                        className='w-full h-[350px] md:h-[500px] lg:h-[600px] object-cover object-center'
                                        src={rocketDetail.image_url || '/rocket-placeholder.png'}
                                        alt={rocketDetail.full_name || 'Unknown Rocket'}
                                        onError={(e) => {
                                            if (
                                                e.currentTarget.getAttribute('src') !==
                                                '/rocket-placeholder.png'
                                            ) {
                                                e.currentTarget.src = '/rocket-placeholder.png'
                                            }
                                        }}
                                    />
                                </div>

                                <div className='flex items-center justify-between gap-3 border-t border-slate-800 px-5 py-4'>

                                    <div className='flex items-center gap-2 text-sm text-slate-400'>
                                        <Camera size={18} className='text-indigo-400' />

                                        Launch vehicle imagery
                                    </div>

                                    <span className='text-xs text-slate-500'>
                                        Rocket Gallery
                                    </span>

                                </div>
                            </section>

                            <section className='min-w-0 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-6'>

                                <div>

                                    <div className='flex items-center gap-3 mb-4'>

                                        <div className='p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400'>
                                            <Info size={22} />
                                        </div>

                                        <h3 className='text-xl font-bold'>
                                            Mission Overview
                                        </h3>

                                    </div>

                                    <p className='text-sm sm:text-base text-slate-400 leading-relaxed wrap-break-word'>
                                        {rocketDetail.description || 'No Description Available'}
                                    </p>

                                </div>

                                <div className='border-t border-slate-800' />

                                <div>

                                    <div className='flex items-center gap-3 mb-5'>

                                        <div className='p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400'>
                                            <Layers size={22} />
                                        </div>

                                        <div>
                                            <h3 className='text-xl font-bold'>
                                                Specifications
                                            </h3>

                                            <p className='text-sm text-slate-500 mt-1'>
                                                Technical information
                                            </p>
                                        </div>

                                    </div>

                                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4'>

                                        <DetailInfo
                                            icon={DollarSign}
                                            label='Launch Cost'
                                            value={formatCurrency(rocketDetail.launch_cost)}
                                        />

                                        <DetailInfo
                                            icon={Globe}
                                            label='Country'
                                            value={rocketDetail.manufacturer?.country_code || 'N/A'}
                                        />

                                        <DetailInfo
                                            icon={Calendar}
                                            label='First Flight'
                                            value={rocketDetail.maiden_flight || 'N/A'}
                                        />

                                        <DetailInfo
                                            icon={Hash}
                                            label='Rocket ID'
                                            value={id}
                                        />

                                    </div>

                                </div>

                                <div className='flex items-start gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4'>

                                    <Info
                                        size={18}
                                        className='shrink-0 text-indigo-400 mt-0.5'
                                    />

                                    <div>
                                        <p className='text-sm font-medium text-indigo-300'>
                                            Data Source
                                        </p>

                                        <p className='text-xs text-slate-400 mt-1 leading-relaxed'>
                                            {localRocket
                                                ? 'This rocket was manually added to your collection.'
                                                : 'Rocket specifications are provided by The Space Devs API.'
                                            }
                                        </p>
                                    </div>

                                </div>

                            </section>

                        </div>
                    </>
                )}
                <Footer />
            </main>
        </div>
    )

}

export default RocketDetail