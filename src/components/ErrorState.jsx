
import { WifiOff, RefreshCw, ArrowLeft } from 'lucide-react'

const ErrorState = ({ error, onRetry, onBack }) => {
    return (
        <div className='min-h-screen flex items-center justify-center bg-slate-950 p-6'>

            <div className='relative w-full max-w-md overflow-hidden bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl'>

                <div
                    aria-hidden='true'
                    className='absolute -top-20 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-red-500/10 blur-3xl pointer-events-none'
                />

                <div className='relative flex flex-col items-center'>

                    <div className='w-20 h-20 flex items-center justify-center rounded-full bg-red-500/10 border border-red-500/20 mb-6'>
                        <WifiOff
                            size={36}
                            className='text-red-400'
                            aria-hidden='true'
                        />
                    </div>

                    <h2 className='text-2xl font-bold tracking-tight text-slate-100'>
                        Mission interrupted
                    </h2>

                    <p className='text-sm text-slate-400 leading-relaxed mt-3'>
                        We couldn't load the rocket data.
                        Please try again.
                    </p>

                    <div
                        role='alert'
                        className='w-full mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4 text-left'
                    >
                        <p className='text-xs font-semibold tracking-wider text-slate-500'>
                            ERROR DETAILS
                        </p>

                        <p className='mt-2 text-sm text-red-400 break-words'>
                            {error || 'An unexpected error occurred.'}
                        </p>
                    </div>

                    <div className='w-full space-y-3 mt-6'>

                        <button
                            type='button'
                            onClick={onRetry}
                            className='w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 px-4 transition-colors'
                        >
                            <RefreshCw size={18} />
                            Try Again
                        </button>

                        {onBack && (
                            <button
                                type='button'
                                onClick={onBack}
                                className='w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-slate-300 py-3 px-4 transition-colors'
                            >
                                <ArrowLeft size={18} />
                                Back to Rockets
                            </button>
                        )}

                    </div>

                </div>
            </div>
        </div>
    )
}

export default ErrorState
