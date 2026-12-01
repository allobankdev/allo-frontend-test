
import { Rocket, LoaderCircle } from 'lucide-react'

const Loading = () => {
    return (
        <div
            role='status'
            aria-live='polite'
            className='min-h-screen flex flex-col items-center justify-center bg-slate-950 px-6 text-center'
        >
            <div className='relative flex items-center justify-center w-28 h-28 mb-8'>

                <div className='absolute inset-0 bg-indigo-500/10 rounded-full blur-2xl' />

                <LoaderCircle
                    size={112}
                    strokeWidth={1}
                    className='absolute text-indigo-500 motion-safe:animate-spin'
                    aria-hidden='true'
                />

                <div className='w-20 h-20 flex items-center justify-center rounded-full bg-indigo-500/10 border border-indigo-500/20'>
                    <Rocket
                        size={36}
                        className='text-indigo-400 motion-safe:animate-pulse'
                        aria-hidden='true'
                    />
                </div>
            </div>

            <h2 className='text-2xl font-bold tracking-tight text-slate-100'>
                Preparing for liftoff
            </h2>

            <p className='mt-3 text-sm text-slate-400'>
                Fetching rocket data from the universe...
            </p>

            <div className='flex items-center gap-2 mt-6' aria-hidden='true'>
                <span className='w-2 h-2 rounded-full bg-indigo-400 motion-safe:animate-bounce' />
                <span className='w-2 h-2 rounded-full bg-indigo-400 motion-safe:animate-bounce [animation-delay:150ms]' />
                <span className='w-2 h-2 rounded-full bg-indigo-400 motion-safe:animate-bounce [animation-delay:300ms]' />
            </div>
        </div>
    )
}

export default Loading
